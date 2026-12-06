import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import api from '../lib/api';
import { buildQrMatrix, downloadJsonDocument, downloadPdfDocument } from '../lib/downloads';
import { TURNSTILE_GATE_INITIAL, turnstileGateReducer } from '../lib/stateMachines';
import TokenCountdownBar from '../components/common/TokenCountdownBar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faIdBadge,
  faWifi,
  faShieldHalved,
  faCircleCheck,
  faBolt,
  faRotate,
  faDownload,
  faFilePdf,
  faPrint,
  faUserCheck,
  faBan,
  faMobileScreenButton,
  faFileShield,
  faTriangleExclamation,
  faCheck,
} from '@fortawesome/free-solid-svg-icons';

const TIERS = [
  {
    id: 'vip',
    badgeId: '#8492-VIP',
    name: 'VIP Platinum All-Access',
    tag: 'EXECUTIVE SUITE • FRONT ROW',
    attendee: 'Dr. Elena Vance',
    role: 'Managing Partner, DeepTech Ventures',
    company: 'San Francisco, CA',
    nfcSpec: 'NFC-424 DESFire EV3 (Hardware AES-GCM)',
    accent: 'var(--color-primary)',
    zones: [
      'Main Stage Keynote Front Reserved Row 1-4',
      'VIP Founders & Institutional Investors Private Lounge',
      'Executive Dining & Private Hospitality Suites',
      'Sub-180ms Biometric FastTrack Ingress Turnstiles',
      'Access to Exhibition Floor 60 Mins Before Public Concourse',
      'Dedicated VIP Concierge Desk & On-Site Courier',
    ],
  },
  {
    id: 'exhibitor',
    badgeId: '#4108-EXH',
    name: 'Exhibitor Lead-Capture Pass',
    tag: 'BOOTH STAFF & PAVILION LEAD',
    attendee: 'Marcus Sterling',
    role: 'Robotics Solutions Architect',
    company: 'NVIDIA Robotics Labs',
    nfcSpec: 'NFC-216 Fast-Scan Lead Retrieval',
    accent: 'var(--status-available)',
    zones: [
      'Exhibitor Pavilion Hall A, B, C Freight Doors',
      'Unlimited 1-Tap Digital Lead Retrieval CRM Activated',
      'Overnight Rigging & 100A 3-Phase Power Access',
      'Exhibitor Briefing & Media Green Room',
      'Early Hall Entry (1 Hour Prior to Daily Show Open)',
    ],
  },
  {
    id: 'speaker',
    badgeId: '#2049-SPK',
    name: 'Keynote & Media Pass',
    tag: 'FRONTIER SPEAKER & BROADCAST',
    attendee: 'Aria Chen',
    role: 'Distinguished Research Scientist',
    company: 'Google DeepMind',
    nfcSpec: 'NFC-424 DESFire EV3 Enclave',
    accent: 'var(--color-sage)',
    zones: [
      'Speaker Green Room & AV Production Console',
      'Live Keynote Broadcast & Media Press Center',
      'VIP Networking Evening Reception',
      'Speaker Stage Tech Rehearsal Slots',
    ],
  },
];

const KIOSK_STEPS = [
  {
    step: '01',
    title: 'Present Wallet Pass',
    desc: 'Hold your Apple Wallet, Google Wallet, or revolving TOTP QR code over any of the 32 self-service concourse kiosks.',
    icon: faMobileScreenButton,
  },
  {
    step: '02',
    title: '4-Second Thermal Print',
    desc: 'High-speed industrial thermal transfer printers produce your durable, anti-crease satin delegate badge.',
    icon: faPrint,
  },
  {
    step: '03',
    title: 'NFC Chip Hardware Pairing',
    desc: 'The kiosk automatically pairs the badge’s embedded NXP DESFire EV3 silicon tag with your cryptographic ticket hash.',
    icon: faWifi,
  },
  {
    step: '04',
    title: 'Instant Concourse Ingress',
    desc: 'Proceed directly to any turnstile gate. Tap your badge for sub-180ms edge verification and anti-passback clearance.',
    icon: faShieldHalved,
  },
];

export default function PassportsPage() {
  const [selectedTier, setSelectedTier] = useState(TIERS[0]);
  const [currentToken, setCurrentToken] = useState('0x9E7F4A2B');
  // Explicit Gate Simulator FSM: 'idle' | 'verifying' | 'authorized' | 'anti_passback_blocked'
  const [gateFsm, dispatchGate] = useReducer(turnstileGateReducer, TURNSTILE_GATE_INITIAL);
  const [biometricsOptIn, setBiometricsOptIn] = useState(() => {
    try {
      const saved = localStorage.getItem('eventsphere_biometric_optin');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const qrCells = useMemo(() => buildQrMatrix(currentToken, 7), [currentToken]);
  const [toastMessage, setToastMessage] = useState(null);
  const gateTimerRef = useRef(null);
  const verifyTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const turnstileTesting = gateFsm.status === 'verifying';
  const turnstileVerified = gateFsm.status === 'authorized';
  const passbackBreachActive = gateFsm.status === 'anti_passback_blocked';

  useEffect(() => {
    return () => {
      if (gateTimerRef.current) clearTimeout(gateTimerRef.current);
      if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRotateToken = useCallback(() => {
    const randomHash =
      '0x' + Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase().padStart(8, '0');
    setCurrentToken(randomHash);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('eventsphere_biometric_optin', String(biometricsOptIn));
    } catch {}
  }, [biometricsOptIn]);

  const simulateTurnstileTap = async () => {
    if (gateFsm.status === 'verifying') return;
    if (gateTimerRef.current) clearTimeout(gateTimerRef.current);
    if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);

    dispatchGate({ type: 'START_VERIFY' });
    let latency = '12.4ms';
    try {
      const res = await api.registrations.verifyTurnstile({
        passId: currentToken,
        gate: 'Gate 04 (North Concourse)',
      });
      if (res && res.success === false) {
        dispatchGate({ type: 'RESET' });
        showToast(res.message || 'Gate rejected turnstile verification.');
        return;
      }
      if (res?.data?.latency) latency = res.data.latency;
    } catch {
      dispatchGate({ type: 'RESET' });
      showToast('Gate edge verification unreachable.');
      return;
    }
    verifyTimerRef.current = setTimeout(() => {
      dispatchGate({ type: 'GRANT_ACCESS' });
      showToast(`Gate 04: ACCESS GRANTED (${latency} • Anti-Passback Verified)`);
      gateTimerRef.current = setTimeout(() => dispatchGate({ type: 'RESET' }), 3000);
    }, 140);
  };

  const handleSimulatePassbackAttack = async () => {
    if (gateFsm.status === 'verifying') return;
    if (gateTimerRef.current) clearTimeout(gateTimerRef.current);
    if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);

    dispatchGate({ type: 'TRIGGER_PASSBACK_LOCK' });
    try {
      const res = await api.registrations.verifyTurnstile({
        passId: currentToken,
        gate: 'Gate 04 (North Concourse)',
        simulateAttack: 'ANTI_PASSBACK',
      });
      if (res && res.success === false) {
        dispatchGate({ type: 'RESET' });
        showToast(res.message || 'Could not log passback lock.');
        return;
      }
    } catch {
      dispatchGate({ type: 'RESET' });
      showToast('Unable to reach edge gateway to log passback event.');
      return;
    }
    showToast(`ALERT: Anti-Passback Lock Triggered! Badge reused within 60s cooldown.`);
    gateTimerRef.current = setTimeout(() => {
      dispatchGate({ type: 'RESET' });
    }, 3500);
  };

  const handleWalletDownload = (walletType) => {
    const slug = walletType.toLowerCase().replace(/\s+/g, '-');
    downloadJsonDocument(`EventSphere-${selectedTier.id}-${slug}-pass.json`, {
      provider: walletType,
      badgeId: selectedTier.badgeId,
      tier: selectedTier.name,
      attendee: selectedTier.attendee,
      role: selectedTier.role,
      organization: selectedTier.company,
      nfcSpec: selectedTier.nfcSpec,
      rotatingToken: currentToken,
      clearances: selectedTier.zones,
      biometricFastTrack: biometricsOptIn,
      issuedAt: new Date().toISOString(),
    });
    showToast(`Downloaded ${walletType} Credential Bundle for ${selectedTier.attendee}!`);
  };

  const handlePassportPdfDownload = () => {
    downloadPdfDocument({
      filename: `EventSphere-${selectedTier.id}-Passport.pdf`,
      title: `Smart Digital Passport - ${selectedTier.name}`,
      subtitle: `${selectedTier.attendee} | ${selectedTier.role} (${selectedTier.badgeId})`,
      category: 'SMART PASSPORT CREDENTIAL',
      qrToken: currentToken,
      stats: [
        { label: 'Pass Holder', value: selectedTier.attendee, sub: selectedTier.badgeId, accent: 'lime' },
        { label: 'NFC Hardware', value: 'DESFire EV3', sub: 'AES-GCM Encrypted', accent: 'sage' },
        { label: 'Token Rotation', value: '30s TOTP', sub: currentToken, accent: 'amber' },
        { label: 'FastTrack', value: biometricsOptIn ? 'ACTIVE' : 'OPTIONAL', sub: 'Face Check-In', accent: 'lime' },
      ],
      tables: [
        {
          title: 'Authorized Concourse & VIP Clearances',
          headers: ['Clearance Zone / Benefit', 'Verification Mode', 'Status'],
          colFractions: [0.54, 0.28, 0.18],
          rows: selectedTier.zones.map((zone) => [zone, 'NFC + 30s QR Token', 'Active']),
        },
      ],
      lines: [
        'CREDENTIAL ARCHITECTURE NOTES:',
        `- Organization / Base: ${selectedTier.company}`,
        `- Hardware Spec: ${selectedTier.nfcSpec}`,
        '- Gate offline resilience keeps local verification active even during ISP failover.',
      ],
    });
    showToast(`Downloaded themed Passport PDF for ${selectedTier.attendee}.`);
  };

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-sidebar border border-status-available text-ink-primary text-xs font-mono shadow-2xl animate-fade-in backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-subtle backdrop-blur-md mb-4 shadow-lg shadow-ink-primary/10">
            <FontAwesomeIcon icon={faIdBadge} className="w-3.5 h-3.5 text-brand-deep" />
            <span className="text-xs font-sans font-medium tracking-wide text-ink-secondary">
              Digital Credentials & NFC Badges
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-ink-primary tracking-tight">
            Smart Passports &{' '}
            <span className="text-brand-deep">
              Edge Entry
            </span>
          </h1>

          <p className="mt-3 text-sm md:text-base text-ink-secondary max-w-xl mx-auto font-sans">
            Rotating QR badges and NFC encryption that block ticket sharing at every gate.
          </p>

          {/* Tier Switcher Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-full bg-sidebar border border-subtle">
            {TIERS.map((tier) => (
              <button
                key={tier.id}
                onClick={() => setSelectedTier(tier)}
                className={`px-4 py-2 rounded-full text-xs font-sans font-medium transition-all cursor-pointer ${
                  selectedTier.id === tier.id
                    ? 'bg-brand text-on-brand font-semibold shadow-sm'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {tier.name}
              </button>
            ))}
          </div>
        </div>

        {/* 1. Passport Showcase Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Left Column: Interactive Digital Passport Hologram (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-sm rounded-3xl bg-gradient-to-b from-sidebar via-sidebar to-surface-deep border-2 border-subtle p-6 sm:p-8 shadow-2xl shadow-ink-primary/10 overflow-hidden">
              {/* Subtle NFC antenna line loop on badge border */}
              <div className="absolute inset-2 rounded-2xl border border-dashed border-subtle/75 pointer-events-none" />

              {/* Badge Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-subtle/50 relative z-10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand animate-pulse" />
                  <span className="text-sm font-bold font-display tracking-tight text-ink-primary">
                    Event<span className="text-brand-deep">Sphere</span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-ink-secondary">
                  <FontAwesomeIcon icon={faWifi} className="text-brand-deep" />
                  <span>{selectedTier.id === 'vip' ? 'VIP NFC' : 'NFC Pass'}</span>
                </div>
              </div>

              {/* Attendee Details */}
              <div className="my-6 text-center relative z-10">
                <div className="w-16 h-16 rounded-full mx-auto bg-brand p-0.5 mb-3 shadow-sm">
                  <div className="w-full h-full rounded-full bg-sidebar flex items-center justify-center text-xl font-bold font-display text-ink-primary">
                    {selectedTier.attendee.charAt(0)}
                  </div>
                </div>
                <h3 className="text-xl font-bold font-display text-ink-primary">{selectedTier.attendee}</h3>
                <p className="text-xs text-brand-deep font-sans font-medium mt-0.5">{selectedTier.role}</p>
                <p className="text-xs text-ink-secondary font-sans">{selectedTier.company}</p>
              </div>

              {/* Dynamic Rotating QR Code */}
              <div className="relative z-10 bg-white p-4 rounded-2xl flex flex-col items-center justify-center shadow-lg">
                <div className="w-40 h-40 flex items-center justify-center relative">
                  {/* Rotating Dynamic QR Matrix synced to 30s token */}
                  <div className="w-full h-full grid grid-cols-7 grid-rows-7 gap-1 p-2 bg-neutral-900 rounded-xl">
                    {qrCells.map((isLit, i) => (
                      <div
                        key={i}
                        className={`rounded-[2px] transition-colors duration-300 ${
                          isLit ? 'bg-white' : 'bg-neutral-800'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Rotating center badge */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-10 h-10 rounded-full bg-brand border-2 border-white flex items-center justify-center text-on-brand text-xs font-bold font-mono shadow-md">
                      EOS
                    </div>
                  </div>
                </div>

                {/* Isolated Token Countdown Bar (prevents full-page 1s re-renders) */}
                <div className="w-full mt-3">
                  <TokenCountdownBar
                    initialSeconds={24}
                    onRotate={handleRotateToken}
                    showTokenInline
                    tokenPrefix="Token: "
                    token={currentToken}
                    barBgClass="bg-neutral-200"
                    textClass="text-neutral-800"
                    accentClass="text-neutral-800 font-semibold"
                    heightClass="h-1.5"
                  />
                </div>
              </div>

              {/* Micro Barcode / NFC footer */}
              <div className="mt-6 pt-4 border-t border-subtle/50 text-center text-[11px] font-mono text-ink-secondary flex items-center justify-between">
                <span>ID: {selectedTier.badgeId}</span>
                <span className="text-brand-deep font-sans font-medium flex items-center gap-1">
                  <FontAwesomeIcon icon={faShieldHalved} />
                  Vault Signed
                </span>
              </div>
            </div>

            {/* Simulated Apple Wallet & NFC Buttons */}
            <div className="w-full max-w-sm mt-4 space-y-2">
              <div className="flex gap-2">
                <button
                  onClick={simulateTurnstileTap}
                  disabled={turnstileTesting}
                  className="flex-1 py-3 rounded-xl bg-surface hover:bg-surface-hover border border-subtle hover:border-brand text-xs font-sans text-ink-primary font-semibold transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <FontAwesomeIcon icon={faWifi} className="text-brand-deep" />
                  <span>{turnstileTesting ? 'Verifying...' : 'Simulate NFC Tap'}</span>
                </button>

                <button
                  onClick={handlePassportPdfDownload}
                  className="py-3 px-3.5 rounded-xl bg-status-available hover:bg-status-available-hover text-xs font-sans font-semibold text-on-status transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                  title="Download Branded Passport PDF"
                >
                  <FontAwesomeIcon icon={faFilePdf} />
                  <span>PDF</span>
                </button>

                <button
                  onClick={() => handleWalletDownload('Apple Wallet')}
                  className="py-3 px-3.5 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-sans font-medium text-ink-primary transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                  title="Add to Apple Wallet"
                >
                  <FontAwesomeIcon icon={faDownload} className="text-bronze-ink" />
                  <span className="hidden sm:inline">Apple</span>
                </button>

                <button
                  onClick={() => handleWalletDownload('Google Wallet')}
                  className="py-3 px-3.5 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-sans font-medium text-ink-primary transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                  title="Add to Google Wallet"
                >
                  <FontAwesomeIcon icon={faDownload} className="text-brand-deep" />
                  <span className="hidden sm:inline">Google</span>
                </button>
              </div>

              {/* Anti-Passback Breach Simulation Button */}
              <button
                type="button"
                onClick={handleSimulatePassbackAttack}
                className="w-full py-2 rounded-xl bg-app hover:bg-surface border border-subtle hover:border-status-danger text-xs font-sans text-ink-secondary hover:text-coral-ink transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <FontAwesomeIcon icon={faBan} className="text-coral-ink" />
                <span>Test Anti-Passback Lock</span>
              </button>
            </div>

            {/* Turnstile Verification Toast */}
            {turnstileVerified && (
              <div className="w-full max-w-sm mt-3 p-3 rounded-xl bg-status-available/20 border border-status-available text-brand-deep text-xs font-sans font-medium flex items-center gap-2 animate-bounce">
                <FontAwesomeIcon icon={faCircleCheck} className="text-base" />
                <span>Gate 04 Cleared (<span className="font-mono">12.4ms</span>)</span>
              </div>
            )}

            {passbackBreachActive && (
              <div className="w-full max-w-sm mt-3 p-3 rounded-xl bg-status-danger/20 border border-status-danger text-coral-ink text-xs font-sans font-medium flex items-center gap-2 animate-pulse">
                <FontAwesomeIcon icon={faTriangleExclamation} className="text-base" />
                <span>Blocked — Duplicate scan cooldown</span>
              </div>
            )}
          </div>

          {/* Right Column: Clearance Details & Security Architecture (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Tier Clearance Box */}
            <div className="rounded-3xl bg-sidebar border border-subtle/80 p-6 sm:p-8 shadow-xl">
              <span className="text-xs font-sans uppercase tracking-wider text-brand-deep font-semibold block mb-2">
                Included Access
              </span>
              <h2 className="text-2xl font-bold font-display text-ink-primary mb-1.5">
                {selectedTier.name}
              </h2>
              <p className="text-xs font-mono text-bronze-ink mb-4">
                {selectedTier.nfcSpec}
              </p>

              <div className="space-y-3 pt-4 border-t border-subtle/50">
                {selectedTier.zones.map((zone, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-sm font-sans text-ink-primary">
                    <FontAwesomeIcon icon={faCheck} className="text-brand-deep mt-1 shrink-0" />
                    <span>{zone}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Anti-Passback & Fraud Protection Architecture */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-sidebar border border-subtle/70">
                <div className="w-9 h-9 rounded-xl bg-brand/15 text-brand-deep flex items-center justify-center mb-3">
                  <FontAwesomeIcon icon={faRotate} className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold font-display text-ink-primary mb-1">
                  30s Rotating Tokens
                </h4>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed font-sans">
                  QR codes regenerate every 30 seconds to block screenshot sharing.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-sidebar border border-subtle/70">
                <div className="w-9 h-9 rounded-xl bg-status-available/15 text-brand-deep flex items-center justify-center mb-3">
                  <FontAwesomeIcon icon={faBolt} className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold font-display text-ink-primary mb-1">
                  Fast Gate Entry
                </h4>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed font-sans">
                  Cached gate keys keep entry lines moving smoothly at peak arrival times.
                </p>
              </div>
            </div>

            {/* Biometric Opt-In Privacy Console */}
            <div className="p-5 rounded-2xl bg-sidebar border border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <FontAwesomeIcon icon={faUserCheck} className="text-bronze-ink w-4 h-4" />
                  <span className="text-sm font-bold font-display text-ink-primary">FastTrack Face Check-In</span>
                </div>
                <p className="text-xs text-ink-secondary font-sans max-w-md">
                  Zero-knowledge matching stored locally and erased after the event.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setBiometricsOptIn(!biometricsOptIn);
                  showToast(
                    biometricsOptIn ? 'Biometric FastTrack Disabled' : 'Biometric FastTrack Activated'
                  );
                }}
                className={`px-4 py-2 rounded-xl text-xs font-sans font-semibold transition-all cursor-pointer shrink-0 ${
                  biometricsOptIn
                    ? 'bg-status-available text-on-status shadow-sm'
                    : 'bg-surface text-ink-secondary border border-subtle'
                }`}
              >
                {biometricsOptIn ? 'Active' : 'Disabled'}
              </button>
            </div>
          </div>
        </div>

        {/* 2. On-Site Kiosk & Badge Printing Guide */}
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 sm:p-10 mb-16 shadow-xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-ink-primary">
              Badge Pickup in 4 Seconds
            </h2>
            <p className="text-sm text-ink-secondary font-sans mt-1">
              Scan at any lobby kiosk to print and pair your badge
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {KIOSK_STEPS.map((step, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-app border border-subtle relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl font-bold font-mono text-brand-deep">{step.step}</span>
                    <div className="w-8 h-8 rounded-xl bg-surface border border-subtle flex items-center justify-center text-ink-primary">
                      <FontAwesomeIcon icon={step.icon} className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold font-display text-ink-primary mb-1.5">{step.title}</h3>
                  <p className="text-xs text-ink-secondary font-sans leading-relaxed line-clamp-2">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-subtle/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-sans text-ink-secondary">
            <span>Locations: <strong className="text-ink-primary">Main Lobby & South Concourse</strong></span>
            <span>Hours: <strong className="text-brand-deep">24/7 During Summit Week</strong></span>
          </div>
        </div>

        {/* 3. Offline Emergency Fallback Protocol */}
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-coral-ink text-xs font-sans font-bold mb-1.5">
              <FontAwesomeIcon icon={faFileShield} />
              <span>Offline Resilience</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-display text-ink-primary mb-1.5">
              Works Even Without Internet
            </h3>
            <p className="text-sm text-ink-secondary font-sans leading-relaxed">
              Gates verify badges offline using local keys and sync logs automatically once reconnected.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="p-4 rounded-2xl bg-app border border-subtle text-center">
              <span className="text-xl font-bold font-mono text-brand-deep block">Always Ready</span>
              <span className="text-xs font-sans text-ink-secondary">Offline Sync</span>
            </div>
            <div className="p-4 rounded-2xl bg-app border border-subtle text-center">
              <span className="text-xl font-bold font-mono text-bronze-ink block">Instant</span>
              <span className="text-xs font-sans text-ink-secondary">Gate Tap</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
