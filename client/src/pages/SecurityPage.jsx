import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faServer,
  faBolt,
  faLock,
  faCircleCheck,
  faTerminal,
  faDownload,
  faRotate,
  faBan,
  faFileContract,
  faIdBadge,
  faQrcode,
  faCompass,
  faSearch,
  faUserCheck,
  faShieldHalved,
  faKey,
  faArrowRight,
} from '@fortawesome/free-solid-svg-icons';
import api from '../lib/api';
import { downloadPdfDocument } from '../lib/downloads';
import EntityModalCard from '../components/common/EntityModalCard';
import { usePageSkeleton } from '../lib/skeleton';
import { SecurityPageSkeleton } from '../components/skeletons/PageSkeletons';
import {
  getSocket,
  onTurnstileIngress,
  onBoothLocked,
  onBoothBooked,
  onBoothReleased,
} from '../lib/socket';
import { getDashboardPathForRole, useAuthSession } from '../lib/auth';

const ENTRANCE_GATES = [
  'Gate-01 (Main Concourse)',
  'Gate-02 (VIP East)',
  'Gate-04 (Hall A Robotics)',
  'Freight Gate 11 (Hall B)',
];

const SECURITY_ARCHITECTURE_DOCS = [
  {
    title: 'Session, Cookie & CSRF Protection',
    code: 'ES-AUTH-SESSION',
    auditor: 'EventSphere Backend Security Spec',
    pages: 'Architecture Brief',
    scope: 'HttpOnly SameSite session JWT cookies paired with double-submit X-CSRF-Token verification and Helmet CSP headers.',
    fileName: 'EventSphere_Session_CSRF_Architecture.pdf',
    controls: [
      'Password hashes stored with bcryptjs (cost factor 12); hashes excluded from JSON responses.',
      'Session JWTs stored in HttpOnly SameSite cookies dynamically aligned with JWT_EXPIRE.',
      'All state-changing /api requests validate double-submit X-CSRF-Token against eventsphere_csrf.',
      'Google & GitHub OAuth 2.0 flows enforce anti-CSRF state nonces before linking accounts.',
    ],
  },
  {
    title: 'RBAC & Tenant Ownership Isolation',
    code: 'ES-RBAC-BOLA',
    auditor: 'EventSphere Authorization Spec',
    pages: 'Access Policy',
    scope: 'Strict role separation (Attendee, Exhibitor, Organizer) and resource-level ownership checks across APIs.',
    fileName: 'EventSphere_RBAC_Isolation_Spec.pdf',
    controls: [
      'protect & authorize() middleware restrict Admin CRUD, broadcasts, and account provisioning.',
      'Public exhibitor & pass lookup routes redact private emails, phone numbers, and internal tokens.',
      'Lead CRM, B2B meetings, tickets, and exhibitor records enforce tenant ownership before mutation.',
      'Public admin signup blocked unless verified with timing-safe ORGANIZER_INVITE_CODE.',
    ],
  },
  {
    title: 'MongoDB Atomic Mutex Booth Locking',
    code: 'ES-BOOTH-MUTEX',
    auditor: 'EventSphere Floor Concurrency Spec',
    pages: 'Concurrency Brief',
    scope: 'Race-free 10-minute exclusive booth holds using conditional atomic findOneAndUpdate operations.',
    fileName: 'EventSphere_Booth_Mutex_Spec.pdf',
    controls: [
      'Expired 10-minute holds automatically sweep back to available status before allocation checks.',
      'Single conditional MongoDB findOneAndUpdate guarantees only one exhibitor locks a booth slot.',
      'Booth state transitions validate strictly against shared client/server BOOTH_TRANSITIONS FSM.',
      'Real-time booth_locked, booth_booked, and booth_released broadcasts sync all floor clients.',
    ],
  },
  {
    title: 'Input Sanitization & Rate Limiting',
    code: 'ES-INPUT-HARDENING',
    auditor: 'EventSphere Application Hardening Policy',
    pages: 'Defense Spec',
    scope: 'Request sanitization against NoSQL operators and stored XSS plus sliding-window API rate limits.',
    fileName: 'EventSphere_Input_Hardening_Spec.pdf',
    controls: [
      'Express strips $ and dot-notation keys from request bodies/queries to prevent NoSQL injection.',
      'HTML tags stripped recursively across user-submitted text fields and webhook payloads.',
      'Auth, OTP recovery, and verification endpoints protected by express-rate-limit thresholds.',
      'Turnstile webhook endpoint validates HMAC-SHA256 signatures and 5-minute replay windows.',
    ],
  },
];

export default function SecurityPage() {
  const { authenticated, user } = useAuthSession();
  const [logs, setLogs] = useState([]);
  const [serverHealth, setServerHealth] = useState({ status: 'checking...', uptime: '0s' });
  const [heldBoothsCount, setHeldBoothsCount] = useState(0);
  const [bookedBoothsCount, setBookedBoothsCount] = useState(0);
  const [activeExposCount, setActiveExposCount] = useState(0);
  const [socketConnected, setSocketConnected] = useState(() => Boolean(getSocket()?.connected));
  const [edgeLatencyMs, setEdgeLatencyMs] = useState(0);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [isPaused, setIsPaused] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState('');

  // Real Badge & QR Pass Verifier state
  const [passCodeInput, setPassCodeInput] = useState('');
  const [selectedGate, setSelectedGate] = useState(ENTRANCE_GATES[0]);
  const [verifyingPass, setVerifyingPass] = useState(false);
  const [checkingInPass, setCheckingInPass] = useState(false);
  const [passResult, setPassResult] = useState(null);
  const [passError, setPassError] = useState('');

  const downloadTimerRef = useRef(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const showSkeleton = usePageSkeleton(dataLoaded, 420);

  const hasCsrfCookie =
    typeof document !== 'undefined' && document.cookie.includes('eventsphere_csrf=');

  useEffect(() => {
    return () => {
      if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    };
  }, []);

  // Track real Socket.IO transport state
  useEffect(() => {
    const s = getSocket();
    const syncConnected = () => setSocketConnected(Boolean(s?.connected));
    syncConnected();
    s?.on?.('connect', syncConnected);
    s?.on?.('disconnect', syncConnected);
    return () => {
      s?.off?.('connect', syncConnected);
      s?.off?.('disconnect', syncConnected);
    };
  }, []);

  // Query Backend Server Health, Booth Mutex Locks, Expos & Telemetry Logs
  useEffect(() => {
    let isMounted = true;
    const checkStatus = async () => {
      const start = performance.now();
      try {
        const health = await api.checkHealth();
        const elapsed = Number(Math.max(1, performance.now() - start).toFixed(1));
        if (isMounted) {
          setServerHealth(health);
          if (health?.status === 'online') setEdgeLatencyMs(elapsed);
        }
      } catch {
        if (isMounted) {
          setServerHealth({ status: 'offline', database: { connected: false }, fallback: true });
        }
      }
    };
    const loadTelemetry = async () => {
      try {
        const [res, boothRes, expoRes] = await Promise.all([
          api.registrations.getTelemetry(),
          api.booths.getAll(),
          api.expos.getAll(),
        ]);
        if (!isMounted) return;
        if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
          setLogs(res.data);
        }
        if (boothRes?.success && Array.isArray(boothRes.data)) {
          setHeldBoothsCount(boothRes.data.filter((b) => b.status === 'held').length);
          setBookedBoothsCount(boothRes.data.filter((b) => b.status === 'booked').length);
        }
        if (expoRes?.success && Array.isArray(expoRes.data)) {
          setActiveExposCount(expoRes.data.length);
        }
      } catch {}
    };
    Promise.allSettled([checkStatus(), loadTelemetry()]).finally(() => {
      if (isMounted) setDataLoaded(true);
    });
    const interval = setInterval(checkStatus, 10000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Listen for real-time Pass Check-In, Emergency Broadcast & Booth Floor events via Socket.IO
  useEffect(() => {
    const appendLiveLog = (entry) => {
      if (isPaused) return;
      setLogs((prev) => [entry, ...prev.slice(0, 39)]);
    };

    const unsubTurnstile = onTurnstileIngress((data) => {
      const isEmergency = data.gate === 'EMERGENCY_BROADCAST';
      appendLiveLog({
        time: data.time || new Date().toLocaleTimeString(),
        event: isEmergency ? 'EMERGENCY_BROADCAST' : 'TURNSTILE_INGRESS_OK',
        gate: data.gate || 'Main Concourse Gate',
        passId: data.passId || 'Verified Pass',
        reason: data.message || '',
        ms: data.latencyMs || 10,
        status: 'AUTHORIZED',
      });
    });

    const unsubBoothLock = onBoothLocked((data) => {
      appendLiveLog({
        time: new Date().toLocaleTimeString(),
        event: 'BOOTH_MUTEX_HOLD',
        booth: `Booth ${data.boothNumber || 'Slot'} (${data.heldBy || 'Held'})`,
        ms: 6,
        status: 'LOCKED_10MIN',
      });
    });

    const unsubBoothBooked = onBoothBooked((data) => {
      appendLiveLog({
        time: new Date().toLocaleTimeString(),
        event: 'BOOTH_RESERVED',
        booth: `Booth ${data.boothNumber || 'Slot'} (${data.bookedCompany || 'Confirmed'})`,
        ms: 8,
        status: 'AUTHORIZED',
      });
    });

    const unsubBoothReleased = onBoothReleased((data) => {
      appendLiveLog({
        time: new Date().toLocaleTimeString(),
        event: 'BOOTH_RELEASED',
        booth: `Booth ${data.boothNumber || 'Slot'} returned to available`,
        ms: 5,
        status: 'AUTHORIZED',
      });
    });

    return () => {
      unsubTurnstile();
      unsubBoothLock();
      unsubBoothBooked();
      unsubBoothReleased();
    };
  }, [isPaused]);

  // Verify Badge ID, QR Token, or NFC Tag against real Registrations & Users
  const handleVerifyPass = async (overrideCode, shouldCheckIn = false) => {
    const codeToVerify = String(overrideCode ?? passCodeInput).trim();
    if (!codeToVerify) {
      setPassError('Enter a Badge Pass ID, QR seed, or NFC tag to verify.');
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
        setPassError(res?.message || 'No active pass or registration matches that credential.');
        return;
      }

      setPassResult(res.data);
      if (shouldCheckIn) {
        if (!socketConnected && !isPaused) {
          setLogs((prev) => [
            {
              time: new Date().toLocaleTimeString(),
              event: 'PASS_CHECKIN_VERIFIED',
              gate: selectedGate,
              passId: res.data.passCode,
              ms: 12,
              status: 'AUTHORIZED',
            },
            ...prev.slice(0, 39),
          ]);
        }
        setDownloadNotice(`Checked in ${res.data.passCode} at ${selectedGate}`);
        if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
        downloadTimerRef.current = setTimeout(() => setDownloadNotice(''), 3500);
      }
    } catch {
      setPassResult(null);
      setPassError('Unable to reach pass verification service right now.');
    } finally {
      setVerifyingPass(false);
      setCheckingInPass(false);
    }
  };

  // Download Accurate Architecture Spec PDF Handler
  const handleDownloadComplianceDoc = (doc) => {
    downloadPdfDocument({
      filename: doc.fileName,
      title: `EventSphere Security Specification - ${doc.title}`,
      subtitle: `Reference: ${doc.code} | Owner: ${doc.auditor} | ${doc.pages}`,
      lines: [
        'OVERVIEW:',
        doc.scope,
        '',
        'IMPLEMENTED CONTROLS IN THIS CODEBASE:',
        ...(doc.controls || []).map((c) => `  - ${c}`),
        '',
        'DOCUMENT STATUS: CURRENT FOR EVENTSPHERE MANAGEMENT OS PRODUCTION BUILD.',
      ],
    });

    if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    setDownloadNotice(`Downloaded PDF: ${doc.title}`);
    downloadTimerRef.current = setTimeout(() => setDownloadNotice(''), 3500);
  };

  const filteredLogs = logs.filter((l) => {
    const evt = String(l.event || '');
    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'PASSES') {
      return evt.includes('TURNSTILE') || evt.includes('PASS') || evt.includes('BROADCAST');
    }
    if (activeFilter === 'BOOTHS') {
      return evt.includes('BOOTH') || evt.includes('MUTEX');
    }
    if (activeFilter === 'ALERTS') {
      return l.status === 'DENIED' || l.status === 'SECURITY_ALERT' || evt.includes('BROADCAST');
    }
    return true;
  });

  if (showSkeleton) {
    return <SecurityPageSkeleton />;
  }

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Toast Notice for Downloads */}
      {downloadNotice && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-sidebar border border-status-available text-ink-primary shadow-2xl backdrop-blur-md animate-fade-in">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4" />
          <span className="text-xs font-mono">{downloadNotice}</span>
        </div>
      )}

      <div className="relative max-w-7xl mx-auto">
        {/* Header & Badges */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sidebar border border-subtle backdrop-blur-md shadow-lg shadow-ink-primary/10">
              <span className={`w-2 h-2 rounded-full ${serverHealth.status === 'online' ? 'bg-status-available animate-pulse' : 'bg-camel'}`} />
              <span className="text-xs font-sans text-ink-primary">
                API:{' '}
                <span className={`font-mono ${serverHealth.status === 'online' ? 'text-brand-deep font-semibold' : 'text-coral-ink'}`}>
                  {serverHealth.status === 'online' ? `ONLINE (${serverHealth.uptime})` : 'OFFLINE'}
                </span>
                <span className="text-ink-muted mx-1.5">•</span>
                DB:{' '}
                <span className={`font-mono ${serverHealth.database?.connected ? 'text-brand-deep font-semibold' : 'text-coral-ink'}`}>
                  {serverHealth.database?.connected ? 'CONNECTED' : 'FALLBACK'}
                </span>
              </span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-ink-primary tracking-tight">
            System Status &amp;{' '}
            <span className="text-brand-deep">
              Pass Verification
            </span>
          </h1>

          <p className="mt-3 text-sm md:text-base text-ink-secondary max-w-xl mx-auto font-sans leading-relaxed">
            Live backend telemetry, floor lock counts, and credential verification for attendees, exhibitors, and organizers.
          </p>
        </div>

        {/* Global Telemetry Counters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-1">
              <span>API Response</span>
              <FontAwesomeIcon icon={faBolt} className="text-brand-deep" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">
              {edgeLatencyMs > 0 ? `${edgeLatencyMs} ms` : 'Checking'}
            </span>
            <span className="block text-xs font-sans text-brand-deep mt-1">Measured /api/health Ping</span>
          </div>

          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-1">
              <span>Floor Inventory</span>
              <FontAwesomeIcon icon={faLock} className="text-brand-deep" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">
              {bookedBoothsCount} / {heldBoothsCount}
            </span>
            <span className="block text-xs font-sans text-ink-secondary mt-1">Booked / Active 10m Holds</span>
          </div>

          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-1">
              <span>Live Sync</span>
              <FontAwesomeIcon icon={faServer} className="text-bronze-ink" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">
              {socketConnected ? 'Socket.IO' : 'REST Sync'}
            </span>
            <span className={`block text-xs font-sans mt-1 ${socketConnected ? 'text-brand-deep' : 'text-ink-secondary'}`}>
              {socketConnected ? 'WebSocket Connected' : 'HTTP Polling Fallback'}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-sidebar border border-subtle/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-ink-secondary text-xs font-sans font-medium mb-1">
              <span>Active Expos</span>
              <FontAwesomeIcon icon={faCompass} className="text-brand-deep" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-ink-primary">
              {activeExposCount} Live
            </span>
            <span className="block text-xs font-sans text-bronze-ink mt-1">Database Catalog Count</span>
          </div>
        </div>

        {/* Real Badge & QR Credential Verifier */}
        <div className="mb-8 p-6 rounded-2xl bg-sidebar/90 border border-subtle shadow-xl backdrop-blur-md">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-subtle/60">
            <div>
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faQrcode} className="text-brand-deep text-sm" />
                <h3 className="text-lg font-bold font-display text-ink-primary">
                  Badge &amp; QR Pass Verifier
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary mt-0.5 font-sans">
                Check whether an EventSphere Badge ID, rotating QR seed, or NFC tag is valid and view its clearance zones.
              </p>
            </div>
            {authenticated && user?.badgePassId && (
              <button
                type="button"
                onClick={() => handleVerifyPass(user.badgePassId, false)}
                className="px-3.5 py-2 rounded-xl bg-app hover:bg-surface border border-brand/40 text-brand-deep text-xs font-mono font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 shrink-0"
              >
                <FontAwesomeIcon icon={faIdBadge} className="w-3.5 h-3.5" />
                <span>Verify My Badge ({user.badgePassId})</span>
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
                placeholder="Enter Badge ID (PASS-XXXXXX, VIP-948210), QR token (0x9E7F4A2B), or NFC tag..."
                aria-label="Badge Pass ID or QR token"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-app border border-subtle text-sm font-mono text-ink-primary placeholder-ink-muted focus:border-brand focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={verifyingPass || checkingInPass}
              className="h-11 px-5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2 shrink-0"
            >
              <FontAwesomeIcon icon={verifyingPass ? faRotate : faCircleCheck} className={verifyingPass ? 'animate-spin' : ''} />
              <span>{verifyingPass ? 'Checking Database...' : 'Verify Credential'}</span>
            </button>
          </form>

          {/* Quick Sample Credential Pills */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-sans text-ink-secondary">
            <span>Try sample pass IDs:</span>
            {['VIP-948210', 'EXH-772104', '0x9E7F4A2B'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => handleVerifyPass(sample, false)}
                className="px-2.5 py-1 rounded-lg bg-app hover:bg-surface border border-subtle text-ink-primary font-mono text-[11px] transition-colors cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>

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
                      VALID CREDENTIAL
                    </span>
                    <span className="text-xs font-mono text-ink-secondary">{passResult.passCode}</span>
                  </div>
                  <h4 className="text-base font-bold font-display text-ink-primary">
                    {passResult.passTierName}
                  </h4>
                  <p className="text-xs font-sans text-ink-secondary">
                    {passResult.holderName ? `${passResult.holderName} • ` : ''}
                    {passResult.holderOrg}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-mono font-semibold border ${
                      passResult.checkInStatus
                        ? 'bg-status-available/15 text-brand-deep border-status-available/40'
                        : 'bg-camel/15 text-bronze-ink border-camel/40'
                    }`}
                  >
                    {passResult.checkInStatus
                      ? `Checked In (${passResult.gateUsed || 'Verified Gate'})`
                      : 'Active • Not Checked In Yet'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div>
                  <span className="block text-[11px] font-sans uppercase tracking-wider text-ink-secondary mb-2">
                    Authorized Clearance Zones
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

                <div className="p-3.5 rounded-xl bg-sidebar border border-subtle/75 space-y-2.5">
                  <span className="block text-[11px] font-sans uppercase tracking-wider text-ink-secondary">
                    Gate Check-In Action
                  </span>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={selectedGate}
                      onChange={(e) => setSelectedGate(e.target.value)}
                      aria-label="Select entrance gate"
                      className="flex-1 h-9 px-3 rounded-lg bg-app border border-subtle text-xs font-mono text-ink-primary focus:border-brand focus:outline-none"
                    >
                      {ENTRANCE_GATES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={checkingInPass || !authenticated}
                      onClick={() => handleVerifyPass(passResult.passCode, true)}
                      className="h-9 px-3.5 rounded-lg bg-brand hover:bg-brand-hover text-on-brand font-sans text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <FontAwesomeIcon icon={faUserCheck} className="w-3.5 h-3.5" />
                      <span>{checkingInPass ? 'Saving...' : 'Check In Pass'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] font-sans text-ink-muted">
                    {authenticated
                      ? 'Organizers and pass holders can record gate check-ins directly to the database.'
                      : 'Sign in as an Organizer or the pass owner to mark gate check-in.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Session & Account Security Controls */}
        <div className="mb-8 p-6 rounded-2xl bg-sidebar/90 border border-subtle shadow-xl backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-subtle/60">
            <div>
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faShieldHalved} className="text-brand-deep text-sm" />
                <h3 className="text-lg font-bold font-display text-ink-primary">
                  Session &amp; Account Security
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary mt-0.5 font-sans">
                Live session protections, CSRF enforcement, and two-factor authentication status for your current browser session.
              </p>
            </div>

            {authenticated ? (
              <Link
                to={getDashboardPathForRole(user?.role)}
                className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-sans text-xs font-semibold transition-colors inline-flex items-center gap-2 shrink-0"
              >
                <span>Open Dashboard &amp; MFA</span>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-xl bg-app border border-subtle/70">
              <div className="text-[11px] font-sans text-ink-secondary uppercase mb-1">Active Identity</div>
              <div className="text-sm font-bold font-display text-ink-primary truncate">
                {authenticated ? user?.name || user?.email : 'Guest Visitor'}
              </div>
              <div className="text-xs font-mono text-brand-deep mt-1 uppercase">
                {authenticated ? `${user?.role || 'attendee'} RBAC` : 'Public Read Access'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-app border border-subtle/70">
              <div className="text-[11px] font-sans text-ink-secondary uppercase mb-1">Cookie &amp; CSRF Guard</div>
              <div className="text-sm font-bold font-display text-ink-primary">
                HttpOnly JWT + CSRF
              </div>
              <div className={`text-xs font-mono mt-1 ${hasCsrfCookie ? 'text-brand-deep' : 'text-bronze-ink'}`}>
                {hasCsrfCookie ? 'X-CSRF-Token Active' : 'Pending Initial Prefetch'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-app border border-subtle/70">
              <div className="text-[11px] font-sans text-ink-secondary uppercase mb-1 flex items-center gap-1.5">
                <FontAwesomeIcon icon={faKey} className="w-3 h-3 text-brand-deep" />
                <span>2FA (TOTP Authenticator)</span>
              </div>
              <div className="text-sm font-bold font-display text-ink-primary">
                {authenticated ? (user?.mfaEnabled ? 'Enabled (RFC-6238)' : 'Not Enabled') : 'Sign In Required'}
              </div>
              <div className="text-xs font-sans text-ink-secondary mt-1">
                {authenticated
                  ? user?.mfaEnabled
                    ? 'Protected by authenticator code'
                    : 'Manage via avatar menu in header'
                  : 'Protect your account with QR TOTP'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-app border border-subtle/70">
              <div className="text-[11px] font-sans text-ink-secondary uppercase mb-1">Sign-In Method</div>
              <div className="text-sm font-bold font-display text-ink-primary capitalize">
                {authenticated ? `${user?.authProvider || 'local'} Auth` : 'OAuth 2.0 / Local'}
              </div>
              <div className="text-xs font-sans text-ink-secondary mt-1">
                Google, GitHub &amp; Bcrypt-12 Supported
              </div>
            </div>
          </div>
        </div>

        {/* Live Floor & Gate Activity Log */}
        <div className="rounded-2xl bg-surface-deep border border-subtle shadow-2xl p-6 font-mono mb-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-subtle/50 mb-4">
            <div className="flex items-center gap-2 text-xs font-mono text-ink-secondary">
              <FontAwesomeIcon icon={faTerminal} className="text-brand-deep" />
              <span>LIVE FLOOR &amp; PASS ACTIVITY STREAM</span>
            </div>

            {/* Filter buttons & Controls */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 bg-app p-1 rounded-lg border border-subtle">
                {['ALL', 'PASSES', 'BOOTHS', 'ALERTS'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-2 py-1 rounded text-[10px] transition-colors cursor-pointer ${
                      activeFilter === filter
                        ? 'bg-brand text-on-brand font-bold'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setIsPaused(!isPaused)}
                className="px-2.5 py-1 rounded text-[10px] bg-surface hover:bg-surface-hover text-ink-primary border border-subtle cursor-pointer"
              >
                {isPaused ? 'Resume' : 'Pause'}
              </button>

              <button
                onClick={() => setLogs([])}
                className="px-2.5 py-1 rounded text-[10px] bg-surface hover:bg-surface-hover text-ink-secondary hover:text-ink-primary border border-subtle cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Logs Output Container */}
          <div className="space-y-1.5 text-xs overflow-x-auto max-h-[380px] no-scrollbar">
            {filteredLogs.map((log, idx) => (
              <div
                key={idx}
                className={`flex items-center justify-between py-2 px-3 rounded-lg border transition-colors text-[11px] sm:text-xs ${
                  log.status === 'SECURITY_ALERT'
                    ? 'bg-status-danger/15 border-status-danger/45'
                    : 'bg-app border-subtle/75'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-ink-secondary shrink-0 font-mono">{log.time}</span>
                  <span
                    className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                      log.status === 'AUTHORIZED'
                        ? 'bg-status-available/20 text-brand-deep'
                        : log.status === 'DENIED' || log.status === 'SECURITY_ALERT'
                        ? 'bg-status-danger/20 text-coral-ink'
                        : 'bg-brand/20 text-brand-deep'
                    }`}
                  >
                    {log.event}
                  </span>
                  <span className="text-ink-primary truncate max-w-xs sm:max-w-md font-mono">
                    {log.gate || log.booth || log.attendee || log.passId} {log.reason ? `— ${log.reason}` : ''}
                  </span>
                </div>
                <span className="text-ink-secondary text-[10px] shrink-0 font-mono">{log.ms}ms</span>
              </div>
            ))}

            {filteredLogs.length === 0 && (
              <div className="py-8 text-center text-ink-secondary text-xs font-mono">
                No live pass check-ins or booth holds captured yet for filter &apos;{activeFilter}&apos;.
              </div>
            )}
          </div>
        </div>

        {/* Platform Security Architecture & Policies */}
        <div className="p-6 sm:p-8 rounded-2xl bg-sidebar/90 border border-subtle shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-subtle/60">
            <div className="flex items-center gap-2">
              <FontAwesomeIcon icon={faFileContract} className="text-brand-deep text-sm" />
              <h3 className="text-lg font-bold font-display text-ink-primary">
                Security Architecture &amp; Policies
              </h3>
            </div>
            <span className="text-xs font-sans text-ink-secondary">Platform Specifications</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SECURITY_ARCHITECTURE_DOCS.map((doc, idx) => (
              <EntityModalCard
                key={idx}
                title={doc.title}
                indicatorClassName="bg-status-available"
                renderContent={() => (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-lg font-bold font-display text-ink-primary">{doc.title}</h4>
                      <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-app text-bronze-ink border border-subtle/75 shrink-0">
                        {doc.pages}
                      </span>
                    </div>
                    <div className="text-xs font-sans text-brand-deep font-medium">{doc.auditor}</div>
                    <p className="text-xs font-sans text-ink-secondary leading-relaxed">{doc.scope}</p>
                    <ul className="space-y-1.5 text-xs font-sans text-ink-primary">
                      {doc.controls.map((ctrl) => (
                        <li key={ctrl} className="flex items-start gap-2">
                          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-3 h-3 mt-1 shrink-0" />
                          <span>{ctrl}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2 border-t border-subtle/75 flex items-center justify-between text-[11px] font-mono text-ink-secondary">
                      <span>Document ID</span>
                      <span>{doc.code}</span>
                    </div>
                  </div>
                )}
                renderFooter={(close) => (
                  <>
                    <button
                      type="button"
                      onClick={close}
                      className="px-4 py-2 rounded-lg bg-surface border border-subtle text-ink-secondary hover:text-ink-primary text-xs font-sans font-medium transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleDownloadComplianceDoc(doc);
                        close();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand text-on-brand hover:opacity-90 text-xs font-sans font-semibold transition-opacity cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faDownload} className="text-[10px]" />
                      <span>Download PDF</span>
                    </button>
                  </>
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
