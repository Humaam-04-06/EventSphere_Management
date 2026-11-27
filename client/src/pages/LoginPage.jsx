import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  IconAlertTriangle,
  IconCheck,
  IconEye,
  IconEyeOff,
  IconKey,
  IconSparkles,
  IconUserPlus,
  IconX,
} from '@tabler/icons-react';
import api from '../lib/api';
import { getDashboardPathForRole, setAuthSession } from '../lib/auth';
import { usePageSkeleton } from '../lib/skeleton';
import { AuthPageSkeleton } from '../components/skeletons/PageSkeletons';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import AuthShell, {
  BottomGradient,
  LabelInputContainer,
  RoleSelectorTabs,
} from '@/components/auth/AuthShell';
import SocialAuthSection from '@/components/auth/SocialAuthSection';

const DEMO_ACCOUNTS = {
  attendee: {
    email: 'elena.vance@deeptech.io',
    name: 'Dr. Elena Vance',
  },
  exhibitor: {
    email: 'marcus@nvidia-robotics.com',
    name: 'Marcus Sterling',
  },
  admin: {
    email: 'admin@eventsphere.io',
    name: 'EventSphere Organizer',
  },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [role, setRole] = useState('attendee');
  const [email, setEmail] = useState(DEMO_ACCOUNTS.attendee.email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaToken, setMfaToken] = useState('');
  const [mfaCode, setMfaCode] = useState('');

  // Forgot Password / Recovery Modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [resetEmail, setResetEmail] = useState('');
  const [issuedCodePreview, setIssuedCodePreview] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const showSkeleton = usePageSkeleton(true, 320);

  const fillDemoAccount = (selectedRole) => {
    setRole(selectedRole);
    setErrorMessage('');
    setMfaRequired(false);
    setMfaToken('');
    setMfaCode('');
    const demo = DEMO_ACCOUNTS[selectedRole];
    if (demo) {
      setEmail(demo.email);
      setPassword('');
    }
  };

  const finishLogin = (signedInUser, targetRole) => {
    setAuthSession(signedInUser);

    const actualDashboard = getDashboardPathForRole(signedInUser.role || targetRole);
    const requestedFrom = location.state?.from;
    const destination =
      requestedFrom && !requestedFrom.startsWith('/dashboard')
        ? requestedFrom
        : actualDashboard;

    setIsLoading(false);
    setLoginSuccess(true);
    setTimeout(() => {
      navigate(destination, { replace: true });
    }, 750);
  };

  const performLogin = async ({ targetRole = role, loginEmail = email, loginPassword = password }) => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await api.auth.login({ email: loginEmail, password: loginPassword });

      if (response?.mfaRequired && response?.mfaToken) {
        setIsLoading(false);
        setMfaRequired(true);
        setMfaToken(response.mfaToken);
        setMfaCode('');
        return;
      }

      if (!response || response.success === false || !response.user) {
        setIsLoading(false);
        setErrorMessage(response?.message || 'Invalid credentials. Please try again.');
        return;
      }

      finishLogin(response.user, targetRole);
    } catch {
      setIsLoading(false);
      setErrorMessage('Unable to reach authentication server. Please verify the API is running.');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    await performLogin({ targetRole: role, loginEmail: email, loginPassword: password });
  };

  const handleVerifyMfa = async (e) => {
    e.preventDefault();
    if (!mfaToken) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await api.auth.mfaVerifyLogin({
        mfaToken,
        code: mfaCode.trim(),
      });
      if (!response || response.success === false || !response.user) {
        setIsLoading(false);
        setErrorMessage(response?.message || 'Invalid authenticator code.');
        return;
      }
      finishLogin(response.user, role);
    } catch {
      setIsLoading(false);
      setErrorMessage('Unable to verify authenticator code right now.');
    }
  };

  const handleQuickDemoSignIn = async () => {
    setIsLoading(true);
    setErrorMessage('');
    setMfaRequired(false);
    try {
      const response = await api.auth.demoLogin(role);
      if (!response || response.success === false || !response.user) {
        setIsLoading(false);
        setErrorMessage(response?.message || 'Demo access is unavailable.');
        return;
      }
      finishLogin(response.user, role);
    } catch {
      setIsLoading(false);
      setErrorMessage('Unable to reach authentication server. Please verify the API is running.');
    }
  };

  const openForgotModal = (e) => {
    e.preventDefault();
    setResetEmail(email || '');
    setResetStep(1);
    setResetCode('');
    setIssuedCodePreview('');
    setNewPassword('');
    setConfirmNewPassword('');
    setResetError('');
    setShowForgotModal(true);
  };

  const handleRequestResetCode = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetLoading(true);
    setResetError('');

    try {
      const res = await api.auth.forgotPassword(resetEmail.trim());
      if (res && res.success) {
        const code = res.previewCode || '';
        setIssuedCodePreview(code);
        if (code) setResetCode(code);
        setResetStep(2);
      } else {
        setResetError(res?.message || 'Unable to generate reset code.');
      }
    } catch {
      setResetError('Unable to reach password recovery service. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleConfirmResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');

    if (
      newPassword.length < 8 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9!@#$%^&*]/.test(newPassword)
    ) {
      setResetError(
        'Password must be at least 8 characters and include uppercase, lowercase, and a number or symbol.'
      );
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setResetError('Passwords do not match.');
      return;
    }

    setResetLoading(true);
    try {
      const res = await api.auth.resetPassword({
        email: resetEmail.trim(),
        resetCode: resetCode.trim(),
        newPassword,
      });

      if (!res || res.success === false) {
        setResetError(res?.message || 'Verification failed.');
        setResetLoading(false);
        return;
      }
    } catch {
      setResetError('Unable to verify reset code with server. Please try again.');
      setResetLoading(false);
      return;
    }

    setResetLoading(false);
    setResetStep(3);
    setEmail(resetEmail.trim());
    setPassword(newPassword);
  };

  if (showSkeleton) {
    return <AuthPageSkeleton />;
  }

  const roleLabel = role === 'admin' ? 'Organizer' : role.charAt(0).toUpperCase() + role.slice(1);

  const forgotPasswordModal = showForgotModal ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-black border border-neutral-200 dark:border-zinc-800 p-6 sm:p-8 shadow-2xl font-sans">
        <button
          type="button"
          onClick={() => setShowForgotModal(false)}
          className="absolute top-5 right-5 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
          aria-label="Close password recovery"
        >
          <IconX className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-9 h-9 rounded-xl bg-neutral-100 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 flex items-center justify-center text-neutral-800 dark:text-neutral-200">
            <IconKey className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Reset Password</h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              15-minute verification code
            </p>
          </div>
        </div>

        {resetError && (
          <div className="mb-4 p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs">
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
              className="group/btn relative block h-10 w-full rounded-md bg-gradient-to-br from-black to-neutral-600 font-medium text-white shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:bg-zinc-800 dark:from-zinc-900 dark:to-zinc-900 dark:shadow-[0px_1px_0px_0px_#27272a_inset,0px_-1px_0px_0px_#27272a_inset] text-sm cursor-pointer"
            >
              {resetLoading ? 'Sending...' : 'Send Reset Code →'}
              <BottomGradient />
            </button>
          </form>
        )}

        {resetStep === 2 && (
          <form onSubmit={handleConfirmResetPassword} className="space-y-4">
            <div className="p-2.5 rounded-lg bg-neutral-100 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 text-neutral-700 dark:text-neutral-300 text-xs">
              Code sent to {resetEmail}:{' '}
              <strong className="font-mono text-neutral-900 dark:text-white select-all">
                {issuedCodePreview}
              </strong>
            </div>

            <LabelInputContainer>
              <Label htmlFor="reset-code">6-Digit Code</Label>
              <Input
                id="reset-code"
                type="text"
                required
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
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
              className="group/btn relative block h-10 w-full rounded-md bg-gradient-to-br from-black to-neutral-600 font-medium text-white shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:bg-zinc-800 dark:from-zinc-900 dark:to-zinc-900 dark:shadow-[0px_1px_0px_0px_#27272a_inset,0px_-1px_0px_0px_#27272a_inset] text-sm cursor-pointer"
            >
              {resetLoading ? 'Updating...' : 'Update Password →'}
              <BottomGradient />
            </button>
          </form>
        )}

        {resetStep === 3 && (
          <div className="py-4 text-center space-y-3">
            <div className="w-11 h-11 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto">
              <IconCheck className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
              Password Updated!
            </h4>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Your new credentials are filled in on the sign-in form.
            </p>
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="group/btn relative block h-10 w-full rounded-md bg-gradient-to-br from-black to-neutral-600 font-medium text-white shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:bg-zinc-800 dark:from-zinc-900 dark:to-zinc-900 dark:shadow-[0px_1px_0px_0px_#27272a_inset,0px_-1px_0px_0px_#27272a_inset] text-xs cursor-pointer"
            >
              Back to Sign In
              <BottomGradient />
            </button>
          </div>
        )}
      </div>
    </div>
  ) : null;

  return (
    <AuthShell
      revealTitle="EventSphere Access Portal"
      revealDescription="Hover across the card to unlock live command gateway."
      revealBase="Enter EventSphere"
      revealHidden="Unlock Expo Floor"
      modal={forgotPasswordModal}
    >
      <div className="shadow-input mx-auto w-full max-w-md rounded-2xl bg-white/95 p-6 md:p-8 dark:bg-black/95 border border-neutral-200/80 dark:border-zinc-800 backdrop-blur-xl">
        <h1 className="text-xl font-bold text-neutral-800 dark:text-neutral-200">
          {mfaRequired ? 'Two-Factor Verification' : 'Welcome to EventSphere'}
        </h1>
        <p className="mt-2 max-w-sm text-sm text-neutral-600 dark:text-neutral-300">
          {mfaRequired
            ? `Enter the 6-digit authenticator code for ${email}.`
            : 'Sign in to manage digital badges, exhibitor booths, and live schedules.'}
        </p>

        {mfaRequired ? (
          <form className="my-6 space-y-4" onSubmit={handleVerifyMfa}>
            {errorMessage && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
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
              <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
                <IconCheck className="w-4 h-4 shrink-0" />
                <span>Verified! Redirecting to {roleLabel} dashboard...</span>
              </div>
            )}

            <button
              className="group/btn relative block h-10 w-full rounded-md bg-gradient-to-br from-black to-neutral-600 font-medium text-white shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:bg-zinc-800 dark:from-zinc-900 dark:to-zinc-900 dark:shadow-[0px_1px_0px_0px_#27272a_inset,0px_-1px_0px_0px_#27272a_inset] cursor-pointer disabled:opacity-60"
              type="submit"
              disabled={isLoading || loginSuccess || mfaCode.trim().length !== 6}
            >
              {isLoading ? 'Verifying...' : 'Verify & Sign in →'}
              <BottomGradient />
            </button>

            <button
              type="button"
              onClick={() => {
                setMfaRequired(false);
                setMfaToken('');
                setMfaCode('');
                setErrorMessage('');
              }}
              className="w-full h-9 rounded-md border border-neutral-200 dark:border-zinc-800 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-zinc-900 cursor-pointer"
            >
              Back to password sign in
            </button>
          </form>
        ) : (
          <form className="my-6" onSubmit={handleLogin}>
            <RoleSelectorTabs role={role} onSelect={fillDemoAccount} />

            {errorMessage && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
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
                placeholder="elena.vance@deeptech.io"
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
                  className="text-xs font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:underline cursor-pointer"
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white cursor-pointer z-10"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                </button>
              </div>
            </LabelInputContainer>

            {loginSuccess && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
                <IconCheck className="w-4 h-4 shrink-0" />
                <span>Signed in! Redirecting to {roleLabel} dashboard...</span>
              </div>
            )}

            <button
              className="group/btn relative block h-10 w-full rounded-md bg-gradient-to-br from-black to-neutral-600 font-medium text-white shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:bg-zinc-800 dark:from-zinc-900 dark:to-zinc-900 dark:shadow-[0px_1px_0px_0px_#27272a_inset,0px_-1px_0px_0px_#27272a_inset] cursor-pointer disabled:opacity-60"
              type="submit"
              disabled={isLoading || loginSuccess}
            >
              {isLoading ? 'Signing in...' : `Sign in as ${roleLabel} →`}
              <BottomGradient />
            </button>

            <div className="my-6 h-[1px] w-full bg-gradient-to-r from-transparent via-neutral-300 to-transparent dark:via-neutral-700" />

            <div className="flex flex-col space-y-3">
              <SocialAuthSection
                role={role}
                prefillEmail={email}
                disabled={isLoading || loginSuccess}
              />

              <button
                className="group/btn shadow-input relative flex h-10 w-full items-center justify-start space-x-2 rounded-md bg-gray-50 px-4 font-medium text-black dark:bg-zinc-900 dark:shadow-[0px_0px_1px_1px_#262626] cursor-pointer disabled:opacity-60"
                type="button"
                disabled={isLoading || loginSuccess}
                onClick={handleQuickDemoSignIn}
              >
                <IconSparkles className="h-4 w-4 text-neutral-800 dark:text-neutral-300" />
                <span className="text-sm text-neutral-700 dark:text-neutral-300">
                  1-Tap {roleLabel} Demo Access
                </span>
                <BottomGradient />
              </button>

              <Link
                to="/register"
                className="group/btn shadow-input relative flex h-10 w-full items-center justify-start space-x-2 rounded-md bg-gray-50 px-4 font-medium text-black dark:bg-zinc-900 dark:shadow-[0px_0px_1px_1px_#262626]"
              >
                <IconUserPlus className="h-4 w-4 text-neutral-800 dark:text-neutral-300" />
                <span className="text-sm text-neutral-700 dark:text-neutral-300">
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
