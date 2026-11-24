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
  if (!pw) return { score: 0, label: 'Enter password', color: 'bg-[#30343a]' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 25, label: 'Weak', color: 'bg-red-500' };
  if (score === 2) return { score: 50, label: 'Fair', color: 'bg-[#f59e0b]' };
  if (score === 3) return { score: 75, label: 'Strong', color: 'bg-[#0ea5e9]' };
  return { score: 100, label: 'Enterprise Enclave Safe', color: 'bg-[#16a34a]' };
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
    <div className="min-h-screen w-full bg-[#141517] text-[#f4f1eb] flex items-center justify-center pt-24 pb-32 px-4 sm:px-6">
      {/* Background ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#c86142]/15 blur-[150px] pointer-events-none rounded-full" />

      <div className="relative w-full max-w-md rounded-3xl bg-[#181a1e]/95 border border-[#30343a] p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Logo & Headline */}
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#c86142] to-[#8c3b24] flex items-center justify-center mx-auto mb-3 shadow-lg shadow-[#c86142]/25 border border-white/[0.1]">
            <FontAwesomeIcon icon={faLayerGroup} className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold font-display text-white">Create an Account</h1>
          <p className="text-xs text-[#a19d95] mt-1 font-mono">
            Join 50,000+ trade show professionals on EventSphere OS
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#141517] border border-[#30343a] mb-6 select-none">
          <button
            type="button"
            onClick={() => setRole('attendee')}
            className={`py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              role === 'attendee'
                ? 'bg-[#222428] text-white border border-[#c86142] font-semibold'
                : 'text-[#a19d95] hover:text-white'
            }`}
          >
            <FontAwesomeIcon icon={faIdBadge} className="w-3 h-3 text-[#c86142]" />
            <span>Attendee</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('exhibitor')}
            className={`py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              role === 'exhibitor'
                ? 'bg-[#222428] text-white border border-[#16a34a] font-semibold'
                : 'text-[#a19d95] hover:text-white'
            }`}
          >
            <FontAwesomeIcon icon={faStore} className="w-3 h-3 text-[#16a34a]" />
            <span>Exhibitor</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('admin')}
            className={`py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              role === 'admin'
                ? 'bg-[#222428] text-white border border-[#0ea5e9] font-semibold'
                : 'text-[#a19d95] hover:text-white'
            }`}
          >
            <FontAwesomeIcon icon={faShieldHalved} className="w-3 h-3 text-[#0ea5e9]" />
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
            <label className="block text-xs font-mono text-[#a19d95] mb-1">Full Name</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faUser}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5"
              />
              <input
                type="text"
                required
                placeholder="Dr. Elena Vance"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#141517] border border-[#30343a] text-xs sm:text-sm text-white focus:outline-none focus:border-[#c86142] font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-[#a19d95] mb-1">Organization</label>
              <div className="relative">
                <FontAwesomeIcon
                  icon={faBuilding}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5"
                />
                <input
                  type="text"
                  required
                  placeholder="DeepTech Labs"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 rounded-xl bg-[#141517] border border-[#30343a] text-xs text-white focus:outline-none focus:border-[#c86142] font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#a19d95] mb-1">Phone (Optional)</label>
              <div className="relative">
                <FontAwesomeIcon
                  icon={faPhone}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5"
                />
                <input
                  type="tel"
                  placeholder="+1 (415) 555-0192"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 rounded-xl bg-[#141517] border border-[#30343a] text-xs text-white focus:outline-none focus:border-[#c86142] font-mono"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#a19d95] mb-1">Work Email Address</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faEnvelope}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5"
              />
              <input
                type="email"
                required
                placeholder="name@enterprise.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#141517] border border-[#30343a] text-xs sm:text-sm text-white focus:outline-none focus:border-[#c86142] font-mono"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <label className="text-[#a19d95]">Security Password</label>
              <span className="text-[10px] text-[#a19d95]">{strength.label}</span>
            </div>
            <div className="relative">
              <FontAwesomeIcon
                icon={faLock}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2 rounded-xl bg-[#141517] border border-[#30343a] text-xs sm:text-sm text-white focus:outline-none focus:border-[#c86142] font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] hover:text-white cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="w-full h-1 bg-[#141517] rounded-full mt-1.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 rounded-full ${strength.color}`}
                style={{ width: `${strength.score}%` }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#a19d95] mb-1">Confirm Password</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faLock}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                placeholder="Re-enter security password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#141517] border border-[#30343a] text-xs sm:text-sm text-white focus:outline-none focus:border-[#c86142] font-mono"
              />
            </div>
          </div>

          {/* Informed GDPR Data Privacy Consent */}
          <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#141517] border border-[#30343a]/70 text-[11px] font-mono text-[#a19d95] cursor-pointer">
            <input
              type="checkbox"
              checked={gdprConsent}
              onChange={(e) => setGdprConsent(e.target.checked)}
              className="mt-0.5 accent-[#c86142]"
            />
            <span>
              I consent to EventSphere encrypting my credentials (bcrypt + JWT) and generating my Zero-Knowledge badge pass per GDPR guidelines.
            </span>
          </label>

          {registered && (
            <div className="p-3 rounded-xl bg-[#16a34a]/20 border border-[#16a34a] text-[#16a34a] text-xs font-mono flex items-center gap-2">
              <FontAwesomeIcon icon={faCircleCheck} />
              <span>Account Provisioned! Launching Portal...</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || registered}
            className="w-full py-3 rounded-xl bg-[#c86142] hover:bg-[#d97253] text-white font-semibold text-xs sm:text-sm transition-all shadow-xl shadow-[#c86142]/25 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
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
        <div className="mt-6 pt-4 border-t border-[#30343a]/50 text-center text-xs font-mono text-[#a19d95]">
          <span>Already have an account? </span>
          <Link to="/login" className="text-[#c86142] font-semibold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
