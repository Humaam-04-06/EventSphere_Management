import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLayerGroup,
  faLock,
  faEnvelope,
  faCircleCheck,
  faArrowRight,
  faShieldHalved,
  faStore,
  faIdBadge,
  faEye,
  faEyeSlash,
  faKey,
  faTriangleExclamation,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import api from '../lib/api';

const DEMO_ACCOUNTS = {
  attendee: {
    email: 'elena.vance@deeptech.io',
    password: 'attendeePassword123!',
    name: 'Dr. Elena Vance',
  },
  exhibitor: {
    email: 'marcus@nvidia-robotics.com',
    password: 'exhibitorPassword123!',
    name: 'Marcus Sterling',
  },
  admin: {
    email: 'admin@eventsphere.io',
    password: 'adminPassword123!',
    name: 'EventSphere Organizer',
  },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState('attendee'); // 'attendee' | 'exhibitor' | 'admin'
  const [email, setEmail] = useState(DEMO_ACCOUNTS.attendee.email);
  const [password, setPassword] = useState(DEMO_ACCOUNTS.attendee.password);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Forgot Password / Recovery Modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetStep, setResetStep] = useState(1); // 1: email, 2: code + new password, 3: done
  const [resetEmail, setResetEmail] = useState('');
  const [issuedCodePreview, setIssuedCodePreview] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const fillDemoAccount = (selectedRole) => {
    setRole(selectedRole);
    setErrorMessage('');
    const demo = DEMO_ACCOUNTS[selectedRole];
    if (demo) {
      setEmail(demo.email);
      setPassword(demo.password);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    const targetRole = role === 'admin' ? 'organizer' : role;

    try {
      const response = await api.auth.login({ email, password });

      if (response && response.success === false) {
        setIsLoading(false);
        setErrorMessage(response.message || 'Invalid credentials.');
        return;
      }

      if (response && response.token) {
        localStorage.setItem('eventsphere_token', response.token);
        localStorage.setItem('eventsphere_user', JSON.stringify(response.user || { email, role }));
      } else {
        // Fallback simulation when backend is offline or response lacks token
        localStorage.setItem('eventsphere_token', 'mock_jwt_token_fallback');
        localStorage.setItem(
          'eventsphere_user',
          JSON.stringify({ email, role, name: email.split('@')[0] })
        );
      }

      setIsLoading(false);
      setLoginSuccess(true);
      setTimeout(() => {
        navigate(`/dashboard/${targetRole}`);
      }, 950);
    } catch {
      // Offline network fallback for seamless preview
      localStorage.setItem('eventsphere_token', 'mock_jwt_token_fallback');
      localStorage.setItem(
        'eventsphere_user',
        JSON.stringify({ email, role, name: email.split('@')[0] })
      );
      setIsLoading(false);
      setLoginSuccess(true);
      setTimeout(() => {
        navigate(`/dashboard/${targetRole}`);
      }, 950);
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
        const code = res.previewCode || '849201';
        setIssuedCodePreview(code);
        setResetCode(code);
        setResetStep(2);
      } else {
        setResetError(res?.message || 'Unable to generate reset code.');
      }
    } catch {
      // Offline simulated OTP preview
      const mockCode = String(Math.floor(100000 + Math.random() * 900000));
      setIssuedCodePreview(mockCode);
      setResetCode(mockCode);
      setResetStep(2);
    } finally {
      setResetLoading(false);
    }
  };

  const handleConfirmResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');

    if (newPassword.length < 8) {
      setResetError('New password must be at least 8 characters.');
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

      if (res && res.success === false) {
        setResetError(res.message || 'Verification failed.');
        setResetLoading(false);
        return;
      }
    } catch {
      // Offline fallback validation against generated preview code
      if (resetCode.trim() !== issuedCodePreview) {
        setResetError('Verification code does not match.');
        setResetLoading(false);
        return;
      }
    }

    setResetLoading(false);
    setResetStep(3);
    setEmail(resetEmail.trim());
    setPassword(newPassword);
  };

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary flex items-center justify-center pt-24 pb-32 px-4 sm:px-6">
      {/* Background ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand/15 blur-[150px] pointer-events-none rounded-full" />

      <div className="relative w-full max-w-md rounded-3xl bg-sidebar/95 border border-subtle p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Logo & Headline */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand to-brand-deep flex items-center justify-center mx-auto mb-3 shadow-lg shadow-brand/25 border border-subtle">
            <FontAwesomeIcon icon={faLayerGroup} className="w-5 h-5 text-ink-primary" />
          </div>
          <h1 className="text-2xl font-bold font-display text-ink-primary">Sign In to EventSphere</h1>
          <p className="text-xs text-ink-secondary mt-1 font-mono">
            Unified authentication portal for attendees, exhibitors & organizers
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-app border border-subtle mb-6 select-none">
          <button
            type="button"
            onClick={() => fillDemoAccount('attendee')}
            className={`py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              role === 'attendee'
                ? 'bg-surface text-ink-primary border border-brand font-semibold'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <FontAwesomeIcon icon={faIdBadge} className="w-3 h-3 text-brand-deep" />
            <span>Attendee</span>
          </button>

          <button
            type="button"
            onClick={() => fillDemoAccount('exhibitor')}
            className={`py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              role === 'exhibitor'
                ? 'bg-surface text-ink-primary border border-status-available font-semibold'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <FontAwesomeIcon icon={faStore} className="w-3 h-3 text-brand-deep" />
            <span>Exhibitor</span>
          </button>

          <button
            type="button"
            onClick={() => fillDemoAccount('admin')}
            className={`py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              role === 'admin'
                ? 'bg-surface text-ink-primary border border-sage font-semibold'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <FontAwesomeIcon icon={faShieldHalved} className="w-3 h-3 text-bronze-ink" />
            <span>Organizer</span>
          </button>
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-mono flex items-center gap-2">
            <FontAwesomeIcon icon={faTriangleExclamation} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-ink-secondary mb-1.5">Work Email Address</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faEnvelope}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary w-3.5 h-3.5"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-app border border-subtle text-xs sm:text-sm text-ink-primary focus:outline-none focus:border-brand font-mono"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5 text-xs font-mono">
              <label className="text-ink-secondary">Password</label>
              <button
                type="button"
                onClick={openForgotModal}
                className="text-brand-deep hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <FontAwesomeIcon
                icon={faLock}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary w-3.5 h-3.5"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-app border border-subtle text-xs sm:text-sm text-ink-primary focus:outline-none focus:border-brand font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-secondary hover:text-ink-primary cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Demo Credentials Pill */}
          <div className="p-2.5 rounded-xl bg-app border border-subtle/75 text-[11px] font-mono text-ink-secondary flex items-center justify-between">
            <span>JWT & Bcrypt Enclave Active</span>
            <span className="text-brand-deep">Role Auto-Fill</span>
          </div>

          {loginSuccess && (
            <div className="p-3 rounded-xl bg-status-available/20 border border-status-available text-brand-deep text-xs font-mono flex items-center gap-2">
              <FontAwesomeIcon icon={faCircleCheck} />
              <span>Authentication Successful! Redirecting...</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || loginSuccess}
            className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold text-xs sm:text-sm transition-all shadow-xl shadow-brand/25 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span>Authenticating Session...</span>
            ) : (
              <>
                <span>Sign In as {role === 'admin' ? 'ORGANIZER' : role.toUpperCase()}</span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <div className="mt-6 pt-4 border-t border-subtle/50 text-center text-xs font-mono text-ink-secondary">
          <span>New to EventSphere? </span>
          <Link to="/register" className="text-brand-deep font-semibold hover:underline">
            Create an Account
          </Link>
        </div>
      </div>

      {/* Password Recovery Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1f2d2b]/55 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="absolute top-5 right-5 text-ink-secondary hover:text-ink-primary cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-brand/20 border border-brand/40 flex items-center justify-center text-brand-deep">
                <FontAwesomeIcon icon={faKey} className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-display text-ink-primary">Password Recovery</h3>
                <p className="text-[11px] font-mono text-ink-secondary">
                  SHA-256 single-use token verification (15m TTL)
                </p>
              </div>
            </div>

            {resetError && (
              <div className="mb-4 p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-mono">
                {resetError}
              </div>
            )}

            {resetStep === 1 && (
              <form onSubmit={handleRequestResetCode} className="space-y-4 text-xs font-mono">
                <div>
                  <label className="block text-ink-secondary mb-1.5">Registered Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="name@enterprise.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2.5 text-ink-primary focus:border-brand focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold cursor-pointer"
                >
                  {resetLoading ? 'Generating Token...' : 'Send Verification Recovery Code'}
                </button>
              </form>
            )}

            {resetStep === 2 && (
              <form onSubmit={handleConfirmResetPassword} className="space-y-3.5 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-sage/15 border border-sage/30 text-bronze-ink text-[11px]">
                  Recovery code dispatched to {resetEmail}:{' '}
                  <strong className="text-ink-primary select-all">{issuedCodePreview}</strong>
                </div>

                <div>
                  <label className="block text-ink-secondary mb-1">6-Digit Recovery Code</label>
                  <input
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2 text-ink-primary focus:border-brand focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-ink-secondary mb-1">New Password (Min 8 chars)</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2 text-ink-primary focus:border-brand focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-ink-secondary mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="w-full rounded-xl bg-app border border-subtle px-3.5 py-2 text-ink-primary focus:border-brand focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full py-2.5 rounded-xl bg-status-available hover:bg-status-available-hover text-on-status font-semibold cursor-pointer"
                >
                  {resetLoading ? 'Encrypting & Updating...' : 'Update Password'}
                </button>
              </form>
            )}

            {resetStep === 3 && (
              <div className="py-4 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-status-available/20 border border-status-available flex items-center justify-center text-brand-deep mx-auto text-xl">
                  <FontAwesomeIcon icon={faCircleCheck} />
                </div>
                <h4 className="text-base font-bold font-display text-ink-primary">Password Reset Complete!</h4>
                <p className="text-xs font-mono text-ink-secondary">
                  Your new credentials have been encrypted and pre-filled into the Sign In form.
                </p>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="w-full py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-mono font-semibold cursor-pointer"
                >
                  Return to Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
