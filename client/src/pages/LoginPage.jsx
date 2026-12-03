import React, { useEffect, useReducer, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  IconAlertTriangle,
  IconCheck,
  IconEye,
  IconEyeOff,
  IconKey,
  IconUserPlus,
  IconX,
} from '@tabler/icons-react';
import api from '../lib/api';
import { getDashboardPathForRole, setAuthSession } from '../lib/auth';
import {
  validateEmail,
  validateSixDigitCode,
  validateStrongPassword,
} from '../lib/validators';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import AuthShell, {
  BottomGradient,
  LabelInputContainer,
} from '@/components/auth/AuthShell';
import PortalModal from '@/components/common/PortalModal';
import SocialAuthSection from '@/components/auth/SocialAuthSection';

const AUTH_FSM_INITIAL = Object.freeze({
  phase: 'idle', // 'idle' | 'submitting' | 'mfa_challenge' | 'verifying_mfa' | 'authenticated'
  mfaToken: '',
  error: '',
});

const authFsmReducer = (state, action) => {
  switch (action.type) {
    case 'RESET':
      return AUTH_FSM_INITIAL;
    case 'SUBMIT_CREDENTIALS':
      if (state.phase === 'submitting' || state.phase === 'authenticated') return state;
      return { phase: 'submitting', mfaToken: '', error: '' };
    case 'REQUIRE_MFA':
      return { phase: 'mfa_challenge', mfaToken: action.mfaToken, error: '' };
    case 'SUBMIT_MFA':
      if (state.phase !== 'mfa_challenge' && !state.mfaToken) return state;
      return { phase: 'verifying_mfa', mfaToken: state.mfaToken, error: '' };
    case 'FAIL':
      return {
        phase: state.mfaToken && (state.phase === 'verifying_mfa' || state.phase === 'mfa_challenge')
          ? 'mfa_challenge'
          : 'idle',
        mfaToken: state.phase === 'verifying_mfa' ? state.mfaToken : '',
        error: action.error || 'Authentication failed.',
      };
    case 'AUTHENTICATE':
      return { phase: 'authenticated', mfaToken: '', error: '' };
    default:
      return state;
  }
};

const RECOVERY_FSM_INITIAL = Object.freeze({
  phase: 'closed', // 'closed' | 'request_email' | 'sending_code' | 'verify_code' | 'updating_password' | 'completed'
  error: '',
});

const recoveryFsmReducer = (state, action) => {
  switch (action.type) {
    case 'OPEN':
      return { phase: 'request_email', error: '' };
    case 'CLOSE':
      return RECOVERY_FSM_INITIAL;
    case 'SEND_CODE':
      return { phase: 'sending_code', error: '' };
    case 'CODE_SENT':
      return { phase: 'verify_code', error: '' };
    case 'UPDATE_PASSWORD':
      return { phase: 'updating_password', error: '' };
    case 'COMPLETED':
      return { phase: 'completed', error: '' };
    case 'FAIL':
      return {
        phase:
          state.phase === 'sending_code'
            ? 'request_email'
            : state.phase === 'updating_password'
            ? 'verify_code'
            : state.phase,
        error: action.error || 'Recovery request failed.',
      };
    case 'SET_ERROR':
      return { ...state, error: action.error || '' };
    default:
      return state;
  }
};

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const navTimerRef = useRef(null);
  const [resolvedRole, setResolvedRole] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [authFsm, dispatchAuth] = useReducer(authFsmReducer, AUTH_FSM_INITIAL);

  // Forgot Password / Recovery Modal state machine
  const [recoveryFsm, dispatchRecovery] = useReducer(recoveryFsmReducer, RECOVERY_FSM_INITIAL);
  const [resetEmail, setResetEmail] = useState('');
  const [issuedCodePreview, setIssuedCodePreview] = useState('');
  const [recoveryDelivery, setRecoveryDelivery] = useState({
    emailDispatched: false,
    smtpConfigured: false,
    message: '',
  });
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const oauthError = params.get('oauth_error');
    const oauthMfa = params.get('oauth_mfa');
    const mfaToken = params.get('mfaToken');

    if (oauthError) {
      dispatchAuth({ type: 'FAIL', error: oauthError });
      navigate(location.pathname, { replace: true });
    } else if (oauthMfa === '1' && mfaToken) {
      setMfaCode('');
      dispatchAuth({ type: 'REQUIRE_MFA', mfaToken });
      navigate(location.pathname, { replace: true });
    }
  }, [location.pathname, location.search, navigate]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  const isLoading = authFsm.phase === 'submitting' || authFsm.phase === 'verifying_mfa';
  const loginSuccess = authFsm.phase === 'authenticated';
  const mfaRequired = authFsm.phase === 'mfa_challenge' || authFsm.phase === 'verifying_mfa';
  const errorMessage = authFsm.error;

  const showForgotModal = recoveryFsm.phase !== 'closed';
  const resetStep =
    recoveryFsm.phase === 'completed'
      ? 3
      : recoveryFsm.phase === 'verify_code' || recoveryFsm.phase === 'updating_password'
      ? 2
      : 1;
  const resetLoading =
    recoveryFsm.phase === 'sending_code' || recoveryFsm.phase === 'updating_password';
  const resetError = recoveryFsm.error;

  const finishLogin = (signedInUser) => {
    setAuthSession(signedInUser);
    setResolvedRole(signedInUser?.role || 'attendee');

    const actualDashboard = getDashboardPathForRole(signedInUser.role);
    const requestedFrom = location.state?.from;
    const destination =
      requestedFrom && !requestedFrom.startsWith('/dashboard')
        ? requestedFrom
        : actualDashboard;

    dispatchAuth({ type: 'AUTHENTICATE' });
    navTimerRef.current = setTimeout(() => {
      navigate(destination, { replace: true });
    }, 750);
  };

  const performLogin = async ({ loginEmail = email, loginPassword = password }) => {
    dispatchAuth({ type: 'SUBMIT_CREDENTIALS' });

    try {
      const response = await api.auth.login({ email: loginEmail, password: loginPassword });

      if (response?.mfaRequired && response?.mfaToken) {
        setMfaCode('');
        dispatchAuth({ type: 'REQUIRE_MFA', mfaToken: response.mfaToken });
        return;
      }

      if (!response || response.success === false || !response.user) {
        dispatchAuth({
          type: 'FAIL',
          error: response?.message || 'Invalid credentials. Please try again.',
        });
        return;
      }

      finishLogin(response.user);
    } catch {
      dispatchAuth({
        type: 'FAIL',
        error: 'Unable to reach authentication server. Please verify the API is running.',
      });
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const emailError = validateEmail(email);
    if (emailError) {
      dispatchAuth({ type: 'FAIL', error: emailError });
      return;
    }
    const passwordError = validateStrongPassword(password);
    if (passwordError) {
      dispatchAuth({ type: 'FAIL', error: passwordError });
      return;
    }
    await performLogin({ loginEmail: email.trim(), loginPassword: password });
  };

  const handleVerifyMfa = async (e) => {
    e.preventDefault();
    if (!authFsm.mfaToken) return;
    const mfaError = validateSixDigitCode(mfaCode, 'Authenticator code');
    if (mfaError) {
      dispatchAuth({ type: 'FAIL', error: mfaError });
      return;
    }
    dispatchAuth({ type: 'SUBMIT_MFA' });
    try {
      const response = await api.auth.mfaVerifyLogin({
        mfaToken: authFsm.mfaToken,
        code: mfaCode.trim(),
      });
      if (!response || response.success === false || !response.user) {
        dispatchAuth({
          type: 'FAIL',
          error: response?.message || 'Invalid authenticator code.',
        });
        return;
      }
      finishLogin(response.user);
    } catch {
      dispatchAuth({
        type: 'FAIL',
        error: 'Unable to verify authenticator code right now.',
      });
    }
  };

  const openForgotModal = (e) => {
    e.preventDefault();
    setResetEmail(email || '');
    setResetCode('');
    setIssuedCodePreview('');
    setRecoveryDelivery({ emailDispatched: false, smtpConfigured: false, message: '' });
    setNewPassword('');
    setConfirmNewPassword('');
    dispatchRecovery({ type: 'OPEN' });
  };

  const handleRequestResetCode = async (e) => {
    e?.preventDefault();
    const emailError = validateEmail(resetEmail);
    if (emailError) {
      dispatchRecovery({ type: 'SET_ERROR', error: emailError });
      return;
    }
    dispatchRecovery({ type: 'SEND_CODE' });

    try {
      const res = await api.auth.forgotPassword(resetEmail.trim());
      if (res && res.success) {
        const code = res.previewCode || '';
        setIssuedCodePreview(code);
        setRecoveryDelivery({
          emailDispatched: Boolean(res.emailDispatched),
          smtpConfigured: Boolean(res.smtpConfigured),
          message: res.message || '',
        });
        if (code) setResetCode(code);
        dispatchRecovery({ type: 'CODE_SENT' });
      } else {
        dispatchRecovery({
          type: 'FAIL',
          error: res?.message || 'Unable to generate reset code.',
        });
      }
    } catch {
      dispatchRecovery({
        type: 'FAIL',
        error: 'Unable to reach password recovery service. Please try again.',
      });
    }
  };

  const handleConfirmResetPassword = async (e) => {
    e.preventDefault();

    const codeError = validateSixDigitCode(resetCode, 'Reset code');
    if (codeError) {
      dispatchRecovery({ type: 'SET_ERROR', error: codeError });
      return;
    }
    const passwordError = validateStrongPassword(newPassword);
    if (passwordError) {
      dispatchRecovery({ type: 'SET_ERROR', error: passwordError });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      dispatchRecovery({ type: 'SET_ERROR', error: 'Passwords do not match.' });
      return;
    }

    dispatchRecovery({ type: 'UPDATE_PASSWORD' });
    try {
      const res = await api.auth.resetPassword({
        email: resetEmail.trim(),
        resetCode: resetCode.trim(),
        newPassword,
      });

      if (!res || res.success === false) {
        dispatchRecovery({ type: 'FAIL', error: res?.message || 'Verification failed.' });
        return;
      }
    } catch {
      dispatchRecovery({
        type: 'FAIL',
        error: 'Unable to verify reset code with server. Please try again.',
      });
      return;
    }

    dispatchRecovery({ type: 'COMPLETED' });
    setEmail(resetEmail.trim());
    setPassword(newPassword);
  };

  const roleLabel =
    resolvedRole === 'admin'
      ? 'Organizer'
      : resolvedRole
      ? resolvedRole.charAt(0).toUpperCase() + resolvedRole.slice(1)
      : 'your';

  const forgotPasswordModal = (
    <PortalModal
      isOpen={showForgotModal}
      onClose={() => dispatchRecovery({ type: 'CLOSE' })}
      maxWidthClass="max-w-md"
    >
      <div className="font-sans">
        <button
          type="button"
          onClick={() => dispatchRecovery({ type: 'CLOSE' })}
          className="absolute top-5 right-5 p-1.5 rounded-xl text-ink-secondary hover:text-ink-primary hover:bg-surface transition-colors cursor-pointer"
          aria-label="Close password recovery"
        >
          <IconX className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-9 h-9 rounded-xl bg-surface border border-subtle flex items-center justify-center text-brand-deep">
            <IconKey className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold font-display text-ink-primary">Reset Password</h3>
            <p className="text-xs text-ink-secondary">
              15-minute verification code
            </p>
          </div>
        </div>

        {resetError && (
          <div className="mb-4 p-2.5 rounded-xl bg-status-danger/15 border border-status-danger/35 text-coral-ink text-xs">
            {resetError}
          </div>
        )}

        {resetStep === 1 && (
          <form onSubmit={handleRequestResetCode} className="space-y-4">
            <LabelInputContainer>
              <Label htmlFor="reset-email">Email Address</Label>
              <Input
                id="reset-email"
                type="email"
                required
                placeholder="name@company.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
            </LabelInputContainer>
            <button
              type="submit"
              disabled={resetLoading}
              className="relative block h-10 w-full rounded-xl bg-brand hover:bg-brand-hover font-semibold text-on-brand shadow-[0_6px_24px_rgba(210,255,0,0.2)] transition-colors text-sm cursor-pointer disabled:opacity-60"
            >
              {resetLoading ? 'Sending...' : 'Send Reset Code →'}
            </button>
          </form>
        )}

        {resetStep === 2 && (
          <form onSubmit={handleConfirmResetPassword} className="space-y-4">
            {recoveryDelivery.emailDispatched ? (
              <div className="p-3 rounded-xl bg-status-available/10 border border-status-available/30 text-ink-secondary text-xs leading-relaxed">
                We emailed a 6-digit recovery code to{' '}
                <strong className="text-brand-deep">{resetEmail}</strong>. Check your inbox or spam folder (expires in 15 min).
              </div>
            ) : issuedCodePreview ? (
              <div className="p-2.5 rounded-xl bg-app border border-subtle text-ink-secondary text-xs">
                Dev preview code for {resetEmail}:{' '}
                <strong className="font-mono text-brand-deep select-all">
                  {issuedCodePreview}
                </strong>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-status-danger/10 border border-status-danger/30 text-coral-ink text-xs leading-relaxed">
                {recoveryDelivery.message ||
                  'SMTP email delivery is not configured on this server yet (SMTP_HOST / SMTP_USER / SMTP_PASS).'}
              </div>
            )}

            <LabelInputContainer>
              <Label htmlFor="reset-code">6-Digit Code</Label>
              <Input
                id="reset-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                required
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </LabelInputContainer>

            <LabelInputContainer>
              <Label htmlFor="reset-new-password">New Password</Label>
              <Input
                id="reset-new-password"
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </LabelInputContainer>

            <LabelInputContainer>
              <Label htmlFor="reset-confirm-password">Confirm Password</Label>
              <Input
                id="reset-confirm-password"
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
              />
            </LabelInputContainer>

            <button
              type="submit"
              disabled={resetLoading}
              className="relative block h-10 w-full rounded-xl bg-brand hover:bg-brand-hover font-semibold text-on-brand shadow-[0_6px_24px_rgba(210,255,0,0.2)] transition-colors text-sm cursor-pointer disabled:opacity-60"
            >
              {resetLoading ? 'Updating...' : 'Update Password →'}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => dispatchRecovery({ type: 'OPEN' })}
                className="text-ink-secondary hover:text-ink-primary cursor-pointer"
              >
                ← Change email
              </button>
              <button
                type="button"
                disabled={resetLoading}
                onClick={handleRequestResetCode}
                className="text-brand-deep hover:underline font-medium cursor-pointer disabled:opacity-60"
              >
                Resend code
              </button>
            </div>
          </form>
        )}

        {resetStep === 3 && (
          <div className="py-4 text-center space-y-3">
            <div className="w-11 h-11 rounded-full bg-brand/15 border border-brand/40 flex items-center justify-center text-brand-deep mx-auto">
              <IconCheck className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold font-display text-ink-primary">
              Password Updated!
            </h4>
            <p className="text-xs text-ink-secondary">
              Your new credentials are filled in on the sign-in form.
            </p>
            <button
              type="button"
              onClick={() => dispatchRecovery({ type: 'CLOSE' })}
              className="relative block h-10 w-full rounded-xl bg-brand hover:bg-brand-hover font-semibold text-on-brand text-xs cursor-pointer transition-colors"
            >
              Back to Sign In
            </button>
          </div>
        )}
      </div>
    </PortalModal>
  );

  return (
    <AuthShell
      revealTitle="EventSphere Access Portal"
      revealDescription="Hover across the card to unlock live command gateway."
      revealBase="Enter EventSphere"
      revealHidden="Unlock Expo Floor"
      modal={forgotPasswordModal}
    >
      <div className="mx-auto w-full max-w-md rounded-2xl bg-sidebar/95 p-6 md:p-8 border border-subtle shadow-2xl backdrop-blur-xl font-sans">
        <h1 className="text-xl font-bold font-display text-ink-primary">
          {mfaRequired ? 'Two-Factor Verification' : 'Welcome to EventSphere'}
        </h1>
        <p className="mt-2 max-w-sm text-sm text-ink-secondary">
          {mfaRequired
            ? email
              ? `Enter the 6-digit authenticator code for ${email}.`
              : 'Enter the 6-digit code from your authenticator app to complete sign-in.'
            : 'Sign in to manage digital badges, exhibitor booths, and live schedules.'}
        </p>

        {mfaRequired ? (
          <form className="my-6 space-y-4" onSubmit={handleVerifyMfa}>
            {errorMessage && (
              <div className="p-3 rounded-xl bg-status-danger/15 border border-status-danger/35 text-coral-ink text-xs flex items-center gap-2">
                <IconAlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <LabelInputContainer>
              <Label htmlFor="login-mfa-code">6-Digit Authenticator Code</Label>
              <Input
                id="login-mfa-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                placeholder="123456"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </LabelInputContainer>

            {loginSuccess && (
              <div className="p-3 rounded-xl bg-brand/15 border border-brand/40 text-brand-deep text-xs flex items-center gap-2">
                <IconCheck className="w-4 h-4 shrink-0" />
                <span>Verified! Redirecting to {roleLabel} dashboard...</span>
              </div>
            )}

            <button
              className="relative block h-10 w-full rounded-xl bg-brand hover:bg-brand-hover font-semibold text-on-brand shadow-[0_6px_24px_rgba(210,255,0,0.2)] transition-colors cursor-pointer disabled:opacity-60"
              type="submit"
              disabled={isLoading || loginSuccess || mfaCode.trim().length !== 6}
            >
              {isLoading ? 'Verifying...' : 'Verify & Sign in →'}
            </button>

            <button
              type="button"
              onClick={() => {
                dispatchAuth({ type: 'RESET' });
                setMfaCode('');
              }}
              className="w-full h-9 rounded-xl border border-subtle bg-app text-xs font-medium text-ink-secondary hover:bg-surface hover:text-ink-primary cursor-pointer transition-colors"
            >
              Back to password sign in
            </button>
          </form>
        ) : (
          <form className="my-6" onSubmit={handleLogin}>
            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-status-danger/15 border border-status-danger/35 text-coral-ink text-xs flex items-center gap-2">
                <IconAlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <LabelInputContainer className="mb-4">
              <Label htmlFor="login-email">Email Address</Label>
              <Input
                id="login-email"
                type="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </LabelInputContainer>

            <LabelInputContainer className="mb-6">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
                <button
                  type="button"
                  onClick={openForgotModal}
                  className="text-xs font-medium text-brand-deep hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-brand-deep cursor-pointer z-10 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                </button>
              </div>
            </LabelInputContainer>

            {loginSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-brand/15 border border-brand/40 text-brand-deep text-xs flex items-center gap-2">
                <IconCheck className="w-4 h-4 shrink-0" />
                <span>Signed in! Redirecting to {roleLabel} dashboard...</span>
              </div>
            )}

            <button
              className="relative block h-10 w-full rounded-xl bg-brand hover:bg-brand-hover font-semibold text-on-brand shadow-[0_6px_24px_rgba(210,255,0,0.2)] transition-colors cursor-pointer disabled:opacity-60"
              type="submit"
              disabled={isLoading || loginSuccess}
            >
              {isLoading ? 'Signing in...' : 'Sign In →'}
            </button>

            <div className="my-6 h-[1px] w-full bg-gradient-to-r from-transparent via-subtle to-transparent" />

            <div className="flex flex-col space-y-3">
              <SocialAuthSection
                autoDetectRole
                prefillEmail={email}
                disabled={isLoading || loginSuccess}
              />

              <Link
                to="/register"
                className="group/btn relative flex h-10 w-full items-center justify-start space-x-2 rounded-xl bg-app hover:bg-surface border border-subtle hover:border-brand/50 px-4 font-medium text-ink-primary transition-colors"
              >
                <IconUserPlus className="h-4 w-4 text-brand-deep" />
                <span className="text-sm text-ink-secondary group-hover/btn:text-ink-primary">
                  Create New Account
                </span>
                <BottomGradient />
              </Link>
            </div>
          </form>
        )}
      </div>
    </AuthShell>
  );
}
