import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleCheck,
  faDownload,
  faRotate,
  faBan,
  faIdBadge,
  faQrcode,
  faSearch,
  faUserCheck,
  faShieldHalved,
  faKey,
  faArrowRight,
  faHeadset,
  faFileContract,
} from '@fortawesome/free-solid-svg-icons';
import api from '../lib/api';
import { downloadPdfDocument } from '../lib/downloads';
import { usePageSkeleton } from '../lib/skeleton';
import { SecurityPageSkeleton } from '../components/skeletons/PageSkeletons';
import { getDashboardPathForRole, useAuthSession } from '../lib/auth';

const ENTRANCE_GATES = [
  'Gate-01 (Main Concourse)',
  'Gate-02 (VIP East)',
  'Gate-04 (Hall A Robotics)',
  'Freight Gate 11 (Hall B)',
];

const PROVIDER_LABELS = {
  google: 'Google Account',
  github: 'GitHub Account',
  local: 'Email & Password',
};

export default function SecurityPage() {
  const { authenticated, user } = useAuthSession();
  const [systemOnline, setSystemOnline] = useState(null);
  const [downloadNotice, setDownloadNotice] = useState('');

  // Badge & QR Pass Checker state
  const [passCodeInput, setPassCodeInput] = useState('');
  const [selectedGate, setSelectedGate] = useState(ENTRANCE_GATES[0]);
  const [verifyingPass, setVerifyingPass] = useState(false);
  const [checkingInPass, setCheckingInPass] = useState(false);
  const [passResult, setPassResult] = useState(null);
  const [passError, setPassError] = useState('');

  const downloadTimerRef = useRef(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const showSkeleton = usePageSkeleton(dataLoaded, 420);

  useEffect(() => {
    return () => {
      if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    api
      .checkHealth()
      .then((health) => {
        if (isMounted) setSystemOnline(health?.status === 'online');
      })
      .catch(() => {
        if (isMounted) setSystemOnline(false);
      })
      .finally(() => {
        if (isMounted) setDataLoaded(true);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleVerifyPass = async (overrideCode, shouldCheckIn = false) => {
    const codeToVerify = String(overrideCode ?? passCodeInput).trim();
    if (!codeToVerify) {
      setPassError('Please enter your Badge Pass ID or QR token to verify.');
      setPassResult(null);
      return;
    }
    if (overrideCode !== undefined) {
      setPassCodeInput(codeToVerify);
    }

    if (shouldCheckIn) setCheckingInPass(true);
    else setVerifyingPass(true);
    setPassError('');

    try {
      const res = await api.registrations.verifyPass({
        code: codeToVerify,
        checkIn: shouldCheckIn,
        gate: selectedGate,
      });

      if (!res?.success || !res?.valid || !res?.data) {
        setPassResult(null);
        setPassError(res?.message || 'No active pass was found matching that ID or code.');
        return;
      }

      setPassResult(res.data);
      if (shouldCheckIn) {
        setDownloadNotice(`Checked in ${res.data.passCode} at ${selectedGate}`);
        if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
        downloadTimerRef.current = setTimeout(() => setDownloadNotice(''), 3500);
      }
    } catch {
      setPassResult(null);
      setPassError('Unable to verify right now. Please try again in a moment.');
    } finally {
      setVerifyingPass(false);
      setCheckingInPass(false);
    }
  };

  const handleDownloadPrivacyPolicy = () => {
    downloadPdfDocument({
      filename: 'EventSphere_Privacy_and_Data_Policy.pdf',
      title: 'EventSphere Privacy & Account Protection Policy',
      subtitle: 'EventSphere Management OS | Attendee & Exhibitor Trust Summary',
      category: 'TRUST & PRIVACY POLICY',
      stats: [
        { label: 'Password Hash', value: 'Bcrypt-12', sub: 'Encrypted at Rest', accent: 'lime' },
        { label: 'Session Guard', value: 'HttpOnly + CSRF', sub: 'Cookie Isolation', accent: 'sage' },
        { label: '2FA Security', value: 'TOTP App', sub: 'Authenticator Ready', accent: 'amber' },
        { label: 'Pass Lookup', value: 'Public Safe', sub: 'Zero Private PII', accent: 'lime' },
      ],
      tables: [
        {
          title: 'Account & Venue Data Protection Controls',
          headers: ['Protection Layer', 'Implementation Standard', 'Enforcement'],
          colFractions: [0.28, 0.54, 0.18],
          rows: [
            ['Credential Storage', 'Bcrypt salted hashing (passwords never exposed in responses)', 'Active'],
            ['Browser Sessions', 'HttpOnly JWT cookies paired with CSRF token header guard', 'Active'],
            ['Two-Factor Auth', 'Optional QR TOTP authenticator app protection on sign-in', 'Available'],
            ['Pass Verification', 'Public checks return badge status & zones only (no email PII)', 'Verified'],
            ['Lead Capture Consent', 'Direct badge scans share contact info only with visited booths', 'Active'],
          ],
        },
      ],
      lines: [
        '1. DATA COLLECTION & DIGITAL PASSES:',
        '   We collect only the profile details needed to issue your expo pass, manage session schedules,',
        '   and coordinate B2B meetings with exhibitors you choose to contact.',
        '',
        '2. ACCOUNT PROTECTION:',
        '   - Passwords are encrypted at rest and never exposed in plain text.',
        '   - Optional Two-Factor Authentication (2FA) via authenticator app protects account sign-ins.',
        '   - Sign-in is supported via Email & Password, Google, or GitHub.',
        '',
        '3. VENUE PRIVACY:',
        '   - Public pass lookups only confirm badge validity and hall access zones, never private emails.',
        '   - You control whether your session reminders and B2B meeting requests stay active.',
      ],
    });

    if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    setDownloadNotice('Downloaded themed EventSphere Privacy Policy (PDF)');
    downloadTimerRef.current = setTimeout(() => setDownloadNotice(''), 3500);
  };

  const canCheckIn = Boolean(
    authenticated &&
      passResult &&
      (user?.role === 'admin' ||
        (user?.badgePassId &&
          String(user.badgePassId).toUpperCase() === String(passResult.passCode).toUpperCase()))
  );

  if (showSkeleton) {
    return <SecurityPageSkeleton />;
  }

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {downloadNotice && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-sidebar border border-status-available text-ink-primary shadow-2xl backdrop-blur-md">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4" />
          <span className="text-xs font-sans">{downloadNotice}</span>
        </div>
      )}

      <div className="relative max-w-5xl mx-auto">
        {/* Clean Status & Title Header */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sidebar border border-subtle shadow-sm mb-4">
            <span
              className={`w-2 h-2 rounded-full ${
                systemOnline === false ? 'bg-camel' : 'bg-status-available animate-pulse'
              }`}
            />
            <span className="text-xs font-sans text-ink-primary">
              {systemOnline === false
                ? 'Service Temporarily Offline'
                : systemOnline === true
                ? 'All Systems Operational • Registration & Passes Active'
                : 'Checking Service Status...'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold font-display text-ink-primary tracking-tight">
            Trust, Privacy &amp;{' '}
            <span className="text-brand-deep">Pass Verification</span>
          </h1>

          <p className="mt-3 text-sm md:text-base text-ink-secondary max-w-xl mx-auto font-sans leading-relaxed">
            Verify your expo badge access, check your account protection, or get event support.
          </p>
        </div>

        {/* 1. Check Your Expo Pass */}
        <div className="mb-8 p-6 sm:p-7 rounded-2xl bg-sidebar/90 border border-subtle shadow-xl backdrop-blur-md">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-subtle/60">
            <div>
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faQrcode} className="text-brand-deep text-sm" />
                <h2 className="text-lg font-bold font-display text-ink-primary">
                  Check Your Expo Pass
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary mt-0.5 font-sans">
                Confirm that your digital badge is active and view which expo halls it unlocks.
              </p>
            </div>

            {authenticated && user?.badgePassId && (
              <button
                type="button"
                onClick={() => handleVerifyPass(user.badgePassId, false)}
                className="px-3.5 py-2 rounded-xl bg-app hover:bg-surface border border-brand/40 text-brand-deep text-xs font-mono font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 shrink-0"
              >
                <FontAwesomeIcon icon={faIdBadge} className="w-3.5 h-3.5" />
                <span>Check My Pass ({user.badgePassId})</span>
              </button>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerifyPass();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted w-3.5 h-3.5"
              />
              <input
                type="text"
                value={passCodeInput}
                onChange={(e) => setPassCodeInput(e.target.value)}
                placeholder="Enter your Badge Pass ID (e.g. PASS-482910) or QR code..."
                aria-label="Badge Pass ID or QR code"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-app border border-subtle text-sm font-mono text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={verifyingPass || checkingInPass}
              className="h-11 px-5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2 shrink-0"
            >
              <FontAwesomeIcon
                icon={verifyingPass ? faRotate : faCircleCheck}
                className={verifyingPass ? 'animate-spin' : ''}
              />
              <span>{verifyingPass ? 'Checking...' : 'Check Pass'}</span>
            </button>
          </form>

          {passError && (
            <div className="mt-4 p-3.5 rounded-xl bg-status-danger/15 border border-status-danger/40 text-coral-ink text-xs font-sans flex items-center gap-2.5">
              <FontAwesomeIcon icon={faBan} className="w-4 h-4 shrink-0" />
              <span>{passError}</span>
            </div>
          )}

          {passResult && (
            <div className="mt-5 p-4 sm:p-5 rounded-xl bg-app border border-status-available/45 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-subtle/60">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded bg-status-available/20 text-brand-deep font-mono text-[10px] font-bold">
                      ACTIVE PASS
                    </span>
                    <span className="text-xs font-mono text-ink-secondary">{passResult.passCode}</span>
                  </div>
                  <h3 className="text-base font-bold font-display text-ink-primary">
                    {passResult.passTierName}
                  </h3>
                  <p className="text-xs font-sans text-ink-secondary">
                    {passResult.holderName ? `${passResult.holderName} • ` : ''}
                    {passResult.holderOrg}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-sans font-semibold border self-start sm:self-center ${
                    passResult.checkInStatus
                      ? 'bg-status-available/15 text-brand-deep border-status-available/40'
                      : 'bg-camel/15 text-bronze-ink border-camel/40'
                  }`}
                >
                  {passResult.checkInStatus
                    ? `Checked In (${passResult.gateUsed || 'Verified Gate'})`
                    : 'Ready for Venue Entry'}
                </span>
              </div>

              <div className={`grid grid-cols-1 ${canCheckIn ? 'md:grid-cols-2' : ''} gap-4 items-start`}>
                <div>
                  <span className="block text-[11px] font-sans uppercase tracking-wider text-ink-secondary mb-2">
                    Included Access Zones
                  </span>
                  <ul className="space-y-1.5 text-xs font-sans text-ink-primary">
                    {(passResult.clearanceZones || []).map((zone) => (
                      <li key={zone} className="flex items-center gap-2">
                        <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-3 h-3 shrink-0" />
                        <span>{zone}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {canCheckIn && (
                  <div className="p-3.5 rounded-xl bg-sidebar border border-subtle/75 space-y-2.5">
                    <span className="block text-[11px] font-sans uppercase tracking-wider text-ink-secondary">
                      Venue Check-In
                    </span>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        value={selectedGate}
                        onChange={(e) => setSelectedGate(e.target.value)}
                        aria-label="Select entrance gate"
                        className="flex-1 h-9 px-3 rounded-lg bg-app border border-subtle text-xs font-sans text-ink-primary focus:border-brand focus:outline-none"
                      >
                        {ENTRANCE_GATES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={checkingInPass}
                        onClick={() => handleVerifyPass(passResult.passCode, true)}
                        className="h-9 px-3.5 rounded-lg bg-brand hover:bg-brand-hover text-on-brand font-sans text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <FontAwesomeIcon icon={faUserCheck} className="w-3.5 h-3.5" />
                        <span>{checkingInPass ? 'Saving...' : 'Mark Checked In'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 2. Your Account Protection */}
        <div className="mb-8 p-6 sm:p-7 rounded-2xl bg-sidebar/90 border border-subtle shadow-xl backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-subtle/60">
            <div>
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faShieldHalved} className="text-brand-deep text-sm" />
                <h2 className="text-lg font-bold font-display text-ink-primary">
                  Your Account Protection
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary mt-0.5 font-sans">
                Review your sign-in method and keep your account protected with two-factor authentication.
              </p>
            </div>

            {authenticated ? (
              <Link
                to={getDashboardPathForRole(user?.role)}
                className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans text-xs font-semibold transition-colors inline-flex items-center gap-2 shrink-0"
              >
                <span>Open Dashboard &amp; 2FA Settings</span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
              </Link>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans text-xs font-semibold transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-2 rounded-xl bg-app hover:bg-surface border border-subtle text-ink-primary font-sans text-xs font-semibold transition-colors"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-xl bg-app border border-subtle/70">
              <div className="text-xs font-sans text-ink-secondary mb-1">Account Status</div>
              <div className="text-sm font-bold font-display text-ink-primary truncate">
                {authenticated ? user?.name || user?.email : 'Not Signed In'}
              </div>
              <div className="text-xs font-sans text-brand-deep mt-1">
                {authenticated ? 'Signed In & Verified' : 'Sign in to view your pass & settings'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-app border border-subtle/70">
              <div className="text-xs font-sans text-ink-secondary mb-1 flex items-center gap-1.5">
                <FontAwesomeIcon icon={faKey} className="w-3 h-3 text-brand-deep" />
                <span>Two-Factor Authentication (2FA)</span>
              </div>
              <div className="text-sm font-bold font-display text-ink-primary">
                {authenticated
                  ? user?.mfaEnabled
                    ? 'Enabled'
                    : 'Not Enabled Yet'
                  : 'Available After Sign In'}
              </div>
              <div className="text-xs font-sans text-ink-secondary mt-1">
                {authenticated
                  ? user?.mfaEnabled
                    ? 'Authenticator app required on sign-in'
                    : 'Enable from your profile menu in top right'
                  : 'Supports any authenticator app (QR setup)'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-app border border-subtle/70">
              <div className="text-xs font-sans text-ink-secondary mb-1">Sign-In Method</div>
              <div className="text-sm font-bold font-display text-ink-primary">
                {authenticated
                  ? PROVIDER_LABELS[user?.authProvider] || 'Email & Password'
                  : 'Google, GitHub, or Email'}
              </div>
              <div className="text-xs font-sans text-ink-secondary mt-1">
                6-digit password reset code supported
              </div>
            </div>
          </div>
        </div>

        {/* 3. Privacy & Venue Support */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-sidebar/90 border border-subtle shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FontAwesomeIcon icon={faFileContract} className="text-brand-deep text-sm" />
                <h2 className="text-lg font-bold font-display text-ink-primary">
                  Privacy &amp; Data Protection
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary font-sans leading-relaxed mb-4">
                Your contact details and session reminders stay private. Public pass checks never display personal email addresses or phone numbers.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={handleDownloadPrivacyPolicy}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-app hover:bg-surface border border-subtle text-xs font-sans font-semibold text-ink-primary transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faDownload} className="w-3.5 h-3.5 text-brand-deep" />
                <span>Download Privacy Policy (PDF)</span>
              </button>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-sidebar/90 border border-subtle shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FontAwesomeIcon icon={faHeadset} className="text-brand-deep text-sm" />
                <h2 className="text-lg font-bold font-display text-ink-primary">
                  Need Help at the Event?
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary font-sans leading-relaxed mb-4">
                Manage your digital QR badge, view venue entrance FAQs, or message the organizer support team from your attendee portal.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                to="/passports"
                className="px-3.5 py-2 rounded-xl bg-app hover:bg-surface border border-subtle text-xs font-sans font-semibold text-ink-primary transition-colors"
              >
                View Pass Tiers
              </Link>
              <Link
                to={authenticated ? '/dashboard/attendee' : '/#faq'}
                className="px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-colors"
              >
                {authenticated ? 'Contact Support →' : 'Read Venue FAQs →'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
