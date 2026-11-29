import React, { useEffect, useReducer, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  IconAlertTriangle,
  IconCamera,
  IconCheck,
  IconEye,
  IconEyeOff,
  IconLogin,
  IconTrash,
} from '@tabler/icons-react';
import api from '../lib/api';
import {
  getDashboardPathForRole,
  getUserInitials,
  resizeImageToDataUrl,
  setAuthSession,
} from '../lib/auth';
import {
  validateCompanyName,
  validateEmail,
  validatePersonName,
  validatePhoneOptional,
  validateStrongPassword,
} from '../lib/validators';
import { SUBMISSION_INITIAL, submissionReducer } from '../lib/stateMachines';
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

const evaluatePasswordStrength = (pw) => {
  if (!pw) return { score: 0, label: 'Min 8 characters', color: 'bg-neutral-300 dark:bg-zinc-700' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 25, label: 'Weak', color: 'bg-red-500' };
  if (score === 2) return { score: 50, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3) return { score: 75, label: 'Strong', color: 'bg-emerald-500' };
  return { score: 100, label: 'Enterprise Safe', color: 'bg-cyan-500' };
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const avatarInputRef = useRef(null);
  const navTimerRef = useRef(null);
  const [role, setRole] = useState('attendee');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [gdprConsent, setGdprConsent] = useState(true);
  const [submitState, dispatchSubmit] = useReducer(submissionReducer, SUBMISSION_INITIAL);
  const showSkeleton = usePageSkeleton(true, 320);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  const isLoading = submitState.status === 'submitting';
  const registered = submitState.status === 'succeeded';
  const errorMessage = submitState.error;

  const strength = evaluatePasswordStrength(password);

  const handleAvatarPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    dispatchSubmit({ type: 'RESET' });
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      setProfileImage(dataUrl);
    } catch (err) {
      dispatchSubmit({ type: 'SET_ERROR', error: err.message || 'Unable to process image.' });
    }
    e.target.value = '';
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    const firstError = validatePersonName(firstName, 'First name');
    if (firstError) {
      dispatchSubmit({ type: 'SET_ERROR', error: firstError });
      return;
    }
    const lastError = validatePersonName(lastName, 'Last name');
    if (lastError) {
      dispatchSubmit({ type: 'SET_ERROR', error: lastError });
      return;
    }
    const companyError = validateCompanyName(company);
    if (companyError) {
      dispatchSubmit({ type: 'SET_ERROR', error: companyError });
      return;
    }
    const phoneError = validatePhoneOptional(phone);
    if (phoneError) {
      dispatchSubmit({ type: 'SET_ERROR', error: phoneError });
      return;
    }
    const emailError = validateEmail(email);
    if (emailError) {
      dispatchSubmit({ type: 'SET_ERROR', error: emailError });
      return;
    }
    const passwordError = validateStrongPassword(password);
    if (passwordError) {
      dispatchSubmit({ type: 'SET_ERROR', error: passwordError });
      return;
    }
    if (password !== confirmPassword) {
      dispatchSubmit({ type: 'SET_ERROR', error: 'Passwords do not match.' });
      return;
    }
    if (!gdprConsent) {
      dispatchSubmit({
        type: 'SET_ERROR',
        error: 'Please accept encrypted credential & digital badge consent to continue.',
      });
      return;
    }

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    dispatchSubmit({ type: 'SUBMIT' });

    try {
      const response = await api.auth.register({
        name: fullName,
        email: email.trim(),
        password,
        role,
        company: company.trim(),
        phone: phone.trim(),
        profileImage,
        ...(role === 'admin' && inviteCode.trim() ? { inviteCode: inviteCode.trim() } : {}),
      });

      if (!response || response.success === false || !response.user) {
        dispatchSubmit({
          type: 'FAIL',
          error: response?.message || 'Unable to register account.',
        });
        return;
      }

      const createdUser = response.user;
      setAuthSession(createdUser);

      dispatchSubmit({ type: 'SUCCEED' });
      navTimerRef.current = setTimeout(() => {
        navigate(getDashboardPathForRole(createdUser.role || role), { replace: true });
      }, 900);
    } catch {
      dispatchSubmit({
        type: 'FAIL',
        error: 'Unable to reach server to create account. Please try again.',
      });
    }
  };

  if (showSkeleton) {
    return <AuthPageSkeleton isRegister />;
  }

  const roleLabel = role === 'admin' ? 'Organizer' : role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <AuthShell
      revealTitle="Join EventSphere Network"
      revealDescription="Hover across the card to preview instant expo onboarding."
      revealBase="Join EventSphere"
      revealHidden="Launch Live Expos"
    >
      <div className="shadow-input mx-auto w-full max-w-md rounded-2xl bg-white/95 p-6 md:p-8 dark:bg-black/95 border border-neutral-200/80 dark:border-zinc-800 backdrop-blur-xl">
        <h1 className="text-xl font-bold text-neutral-800 dark:text-neutral-200">
          Create your EventSphere Account
        </h1>
        <p className="mt-2 max-w-sm text-sm text-neutral-600 dark:text-neutral-300">
          Join attendees, exhibitors, and event directors across global conventions.
        </p>

        <form className="my-6" onSubmit={handleRegister}>
          <RoleSelectorTabs
            role={role}
            onSelect={(nextRole) => {
              setRole(nextRole);
              dispatchSubmit({ type: 'RESET' });
            }}
          />

          {role === 'admin' && (
            <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
              <LabelInputContainer>
                <Label htmlFor="organizerInviteCode">Organizer Invite Code</Label>
                <Input
                  id="organizerInviteCode"
                  placeholder="Enter admin-issued organizer invite code"
                  type="password"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                />
              </LabelInputContainer>
              <p className="text-[11px] text-amber-300/90 leading-relaxed">
                Organizer accounts require a server invite code (<code>ORGANIZER_INVITE_CODE</code>). Already have an organizer account?{' '}
                <Link to="/login" className="underline font-semibold hover:text-white">
                  Sign In
                </Link>.
              </p>
            </div>
          )}

          {/* Optional Profile Avatar Upload */}
          <div className="mb-5 flex items-center gap-3.5 p-3 rounded-xl bg-neutral-50 dark:bg-zinc-900/90 border border-neutral-200 dark:border-zinc-800">
            <div className="relative w-12 h-12 rounded-full overflow-hidden bg-neutral-900 dark:bg-zinc-800 text-white font-mono font-bold text-sm flex items-center justify-center shrink-0 border border-neutral-300 dark:border-zinc-700">
              {profileImage ? (
                <img src={profileImage} alt="Avatar preview" className="w-full h-full object-cover" />
              ) : (
                <span>{getUserInitials(`${firstName} ${lastName}`.trim() || email)}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Profile Avatar (Optional)
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Upload a photo from your device or change it later.
              </p>
            </div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleAvatarPick}
              className="hidden"
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-800 border border-neutral-300 dark:border-zinc-700 text-[11px] font-semibold text-neutral-800 dark:text-neutral-200 hover:border-neutral-500 cursor-pointer flex items-center gap-1"
              >
                <IconCamera className="w-3.5 h-3.5" />
                <span>{profileImage ? 'Change' : 'Upload'}</span>
              </button>
              {profileImage && (
                <button
                  type="button"
                  onClick={() => setProfileImage('')}
                  className="p-1.5 rounded-lg text-neutral-500 hover:text-red-500 cursor-pointer"
                  aria-label="Remove uploaded avatar"
                >
                  <IconTrash className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {errorMessage && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
              <IconAlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="mb-4 flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-2">
            <LabelInputContainer>
              <Label htmlFor="firstname">First name</Label>
              <Input
                id="firstname"
                placeholder="Elena"
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </LabelInputContainer>
            <LabelInputContainer>
              <Label htmlFor="lastname">Last name</Label>
              <Input
                id="lastname"
                placeholder="Vance"
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </LabelInputContainer>
          </div>

          <div className="mb-4 flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-2">
            <LabelInputContainer>
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                placeholder="DeepTech Labs"
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </LabelInputContainer>
            <LabelInputContainer>
              <Label htmlFor="phone">Phone (Optional)</Label>
              <Input
                id="phone"
                placeholder="+1 (415) 555-0192"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </LabelInputContainer>
          </div>

          <LabelInputContainer className="mb-4">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              placeholder="name@company.com"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </LabelInputContainer>

          <LabelInputContainer className="mb-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                {strength.label}
              </span>
            </div>
            <div className="relative">
              <Input
                id="password"
                placeholder="••••••••"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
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
            <div className="w-full h-1 bg-neutral-200 dark:bg-zinc-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 rounded-full ${strength.color}`}
                style={{ width: `${strength.score}%` }}
              />
            </div>
          </LabelInputContainer>

          <LabelInputContainer className="mb-4">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              placeholder="••••••••"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </LabelInputContainer>

          <label className="mb-6 flex items-start gap-2.5 p-2.5 rounded-lg bg-neutral-50 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 text-xs text-neutral-600 dark:text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              checked={gdprConsent}
              onChange={(e) => setGdprConsent(e.target.checked)}
              className="mt-0.5 accent-neutral-900 dark:accent-white"
            />
            <span>
              I agree to encrypted credential storage and digital badge creation.
            </span>
          </label>

          {registered && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <IconCheck className="w-4 h-4 shrink-0" />
              <span>Account created! Opening {roleLabel} portal...</span>
            </div>
          )}

          <button
            className="group/btn relative block h-10 w-full rounded-md bg-gradient-to-br from-black to-neutral-600 font-medium text-white shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:bg-zinc-800 dark:from-zinc-900 dark:to-zinc-900 dark:shadow-[0px_1px_0px_0px_#27272a_inset,0px_-1px_0px_0px_#27272a_inset] cursor-pointer disabled:opacity-60"
            type="submit"
            disabled={isLoading || registered}
          >
            {isLoading ? 'Creating account...' : `Sign up as ${roleLabel} →`}
            <BottomGradient />
          </button>

          <div className="my-6 h-[1px] w-full bg-gradient-to-r from-transparent via-neutral-300 to-transparent dark:via-neutral-700" />

          <div className="flex flex-col space-y-3">
            <SocialAuthSection
              role={role}
              inviteCode={role === 'admin' ? inviteCode.trim() : ''}
              prefillName={`${firstName} ${lastName}`.trim()}
              prefillEmail={email}
              prefillCompany={company}
              prefillAvatar={profileImage}
              disabled={isLoading || registered}
            />

            <Link
              to="/login"
              className="group/btn shadow-input relative flex h-10 w-full items-center justify-start space-x-2 rounded-md bg-gray-50 px-4 font-medium text-black dark:bg-zinc-900 dark:shadow-[0px_0px_1px_1px_#262626]"
            >
              <IconLogin className="h-4 w-4 text-neutral-800 dark:text-neutral-300" />
              <span className="text-sm text-neutral-700 dark:text-neutral-300">
                Already have an account? Sign in
              </span>
              <BottomGradient />
            </Link>
          </div>
        </form>
      </div>
    </AuthShell>
  );
}
