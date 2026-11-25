import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLayerGroup,
  faLock,
  faEnvelope,
  faUser,
  faBuilding,
  faPhone,
  faCircleCheck,
  faArrowRight,
  faIdBadge,
  faStore,
  faShieldHalved,
  faEye,
  faEyeSlash,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import api from '../lib/api';

const evaluatePasswordStrength = (pw) => {
  if (!pw) return { score: 0, label: 'Enter password', color: 'bg-subtle' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 25, label: 'Weak', color: 'bg-red-500' };
  if (score === 2) return { score: 50, label: 'Fair', color: 'bg-camel' };
  if (score === 3) return { score: 75, label: 'Strong', color: 'bg-sage' };
  return { score: 100, label: 'Enterprise Enclave Safe', color: 'bg-status-available' };
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState('attendee');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [gdprConsent, setGdprConsent] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [registered, setRegistered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const strength = evaluatePasswordStrength(password);

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (password.length < 8) {
      setErrorMessage('Security password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (!gdprConsent) {
      setErrorMessage('Please accept GDPR & Zero-Knowledge badge consent to continue.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.auth.register({
        name: fullName,
        email,
        password,
        role,
        company,
        phone,
      });

      if (response && response.success === false) {
        setIsLoading(false);
        setErrorMessage(response.message || 'Unable to register account.');
        return;
      }

      if (response && response.token) {
        localStorage.setItem('eventsphere_token', response.token);
        localStorage.setItem('eventsphere_user', JSON.stringify(response.user));
      } else {
        localStorage.setItem('eventsphere_token', 'mock_token_registered');
        localStorage.setItem(
          'eventsphere_user',
          JSON.stringify({ name: fullName, email, role, company, phone })
        );
      }
    } catch {
      // offline simulation
      localStorage.setItem('eventsphere_token', 'mock_token_registered');
      localStorage.setItem(
        'eventsphere_user',
        JSON.stringify({ name: fullName, email, role, company, phone })
      );
    }

    setIsLoading(false);
    setRegistered(true);
    setTimeout(() => {
      const targetRole = role === 'admin' ? 'organizer' : role;
      navigate(`/dashboard/${targetRole}`);
    }, 1200);
  };

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary flex items-center justify-center pt-24 pb-32 px-4 sm:px-6">
      {/* Background ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand/15 blur-[150px] pointer-events-none rounded-full" />

      <div className="relative w-full max-w-md rounded-3xl bg-sidebar/95 border border-subtle p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Logo & Headline */}
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand to-brand-deep flex items-center justify-center mx-auto mb-3 shadow-lg shadow-brand/25 border border-subtle">
            <FontAwesomeIcon icon={faLayerGroup} className="w-5 h-5 text-ink-primary" />
          </div>
          <h1 className="text-2xl font-bold font-display text-ink-primary">Create an Account</h1>
          <p className="text-xs text-ink-secondary mt-1 font-mono">
            Join 50,000+ trade show professionals on EventSphere OS
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-app border border-subtle mb-6 select-none">
          <button
            type="button"
            onClick={() => setRole('attendee')}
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
            onClick={() => setRole('exhibitor')}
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
            onClick={() => setRole('admin')}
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

        {/* Validation Error Alert */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-mono flex items-center gap-2">
            <FontAwesomeIcon icon={faTriangleExclamation} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleRegister} className="space-y-3.5">
          <div>
            <label className="block text-xs font-mono text-ink-secondary mb-1">Full Name</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faUser}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary w-3.5 h-3.5"
              />
              <input
                type="text"
                required
                placeholder="Dr. Elena Vance"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-app border border-subtle text-xs sm:text-sm text-ink-primary focus:outline-none focus:border-brand font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-ink-secondary mb-1">Organization</label>
              <div className="relative">
                <FontAwesomeIcon
                  icon={faBuilding}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary w-3.5 h-3.5"
                />
                <input
                  type="text"
                  required
                  placeholder="DeepTech Labs"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 rounded-xl bg-app border border-subtle text-xs text-ink-primary focus:outline-none focus:border-brand font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-ink-secondary mb-1">Phone (Optional)</label>
              <div className="relative">
                <FontAwesomeIcon
                  icon={faPhone}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary w-3.5 h-3.5"
                />
                <input
                  type="tel"
                  placeholder="+1 (415) 555-0192"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 rounded-xl bg-app border border-subtle text-xs text-ink-primary focus:outline-none focus:border-brand font-mono"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-ink-secondary mb-1">Work Email Address</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faEnvelope}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary w-3.5 h-3.5"
              />
              <input
                type="email"
                required
                placeholder="name@enterprise.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-app border border-subtle text-xs sm:text-sm text-ink-primary focus:outline-none focus:border-brand font-mono"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <label className="text-ink-secondary">Security Password</label>
              <span className="text-[10px] text-ink-secondary">{strength.label}</span>
            </div>
            <div className="relative">
              <FontAwesomeIcon
                icon={faLock}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary w-3.5 h-3.5"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2 rounded-xl bg-app border border-subtle text-xs sm:text-sm text-ink-primary focus:outline-none focus:border-brand font-mono"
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
            <div className="w-full h-1 bg-app rounded-full mt-1.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 rounded-full ${strength.color}`}
                style={{ width: `${strength.score}%` }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-ink-secondary mb-1">Confirm Password</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faLock}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary w-3.5 h-3.5"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                placeholder="Re-enter security password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-app border border-subtle text-xs sm:text-sm text-ink-primary focus:outline-none focus:border-brand font-mono"
              />
            </div>
          </div>

          {/* Informed GDPR Data Privacy Consent */}
          <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-app border border-subtle/70 text-[11px] font-mono text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={gdprConsent}
              onChange={(e) => setGdprConsent(e.target.checked)}
              className="mt-0.5 accent-brand"
            />
            <span>
              I consent to EventSphere encrypting my credentials (bcrypt + JWT) and generating my Zero-Knowledge badge pass per GDPR guidelines.
            </span>
          </label>

          {registered && (
            <div className="p-3 rounded-xl bg-status-available/20 border border-status-available text-brand-deep text-xs font-mono flex items-center gap-2">
              <FontAwesomeIcon icon={faCircleCheck} />
              <span>Account Provisioned! Launching Portal...</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || registered}
            className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-semibold text-xs sm:text-sm transition-all shadow-xl shadow-brand/25 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span>Encrypting & Registering...</span>
            ) : (
              <>
                <span>
                  Register as {role === 'admin' ? 'ORGANIZER' : role.toUpperCase()}
                </span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <div className="mt-6 pt-4 border-t border-subtle/50 text-center text-xs font-mono text-ink-secondary">
          <span>Already have an account? </span>
          <Link to="/login" className="text-brand-deep font-semibold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
