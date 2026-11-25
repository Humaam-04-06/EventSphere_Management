import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faIdBadge,
  faQrcode,
  faWifi,
  faShieldHalved,
  faCircleCheck,
  faBolt,
  faLock,
  faRotate,
  faDownload,
  faShareNodes,
  faPrint,
  faUserCheck,
  faKey,
  faBan,
  faMobileScreenButton,
  faFileShield,
  faTriangleExclamation,
  faCheck,
} from '@fortawesome/free-solid-svg-icons';

const TIERS = [
  {
    id: 'vip',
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
  const [secondsRemaining, setSecondsRemaining] = useState(24);
  const [currentToken, setCurrentToken] = useState('0x9E7F4A2B');
  const [turnstileTesting, setTurnstileTesting] = useState(false);
  const [turnstileVerified, setTurnstileVerified] = useState(false);
  const [biometricsOptIn, setBiometricsOptIn] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);
  const [passbackBreachActive, setPassbackBreachActive] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 30-Second Revolving Cryptographic Token simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          const randomHash =
            '0x' + Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase().padStart(8, '0');
          setCurrentToken(randomHash);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const simulateTurnstileTap = async () => {
    setTurnstileTesting(true);
    setTurnstileVerified(false);
    try {
      await api.registrations.verifyTurnstile({
        passId: currentToken,
        gate: 'Gate 04 (North Concourse)',
      });
    } catch {}
    setTimeout(() => {
      setTurnstileTesting(false);
      setTurnstileVerified(true);
      showToast(`Gate 04: ACCESS GRANTED (12.4ms P99 • Anti-Passback Verified)`);
      setTimeout(() => setTurnstileVerified(false), 3000);
    }, 140);
  };

  const handleSimulatePassbackAttack = async () => {
    setPassbackBreachActive(true);
    try {
      await api.registrations.verifyTurnstile({
        passId: currentToken,
        gate: 'Gate 04 (North Concourse)',
        simulateAttack: 'ANTI_PASSBACK',
      });
    } catch {}
    showToast(`ALERT: Anti-Passback Lock Triggered! Badge reused within 60s cooldown.`);
    setTimeout(() => {
      setPassbackBreachActive(false);
    }, 3500);
  };

  const handleWalletDownload = (walletType) => {
    showToast(`Generated & downloaded ${walletType} Pass (.pkpass) for ${selectedTier.attendee}!`);
  };

  return (
    <div className="min-h-screen w-full bg-app text-ink-primary pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-brand/10 blur-[160px] pointer-events-none rounded-full" />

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
            <span className="text-xs font-mono uppercase tracking-wider text-ink-secondary">
              Dynamic Digital Credentials • Zero-Counterfeit Hardware NFC
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-ink-primary tracking-tight">
            Multi-Tier Smart Passports &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand via-sage to-ink-primary">
              Edge Turnstiles
            </span>
          </h1>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-ink-secondary max-w-2xl mx-auto font-normal">
            Every digital passport carries a 30-second revolving cryptographic seed and hardware NFC payload, preventing credential sharing and ticket scalping across 50,000+ convention delegates.
          </p>

          {/* Tier Switcher Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-full bg-sidebar border border-subtle">
            {TIERS.map((tier) => (
              <button
                key={tier.id}
                onClick={() => setSelectedTier(tier)}
                className={`px-4 py-2 rounded-full text-xs font-mono transition-all cursor-pointer ${
                  selectedTier.id === tier.id
                    ? 'bg-brand text-on-brand font-bold shadow-md shadow-brand/30'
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
                    EventSphere<span className="text-brand-deep">OS</span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-ink-secondary">
                  <FontAwesomeIcon icon={faWifi} className="text-brand-deep" />
                  <span>{selectedTier.id === 'vip' ? 'DESFire EV3' : 'NFC-216'}</span>
                </div>
              </div>

              {/* Attendee Details */}
              <div className="my-6 text-center relative z-10">
                <div className="w-16 h-16 rounded-full mx-auto bg-gradient-to-tr from-brand to-camel p-0.5 mb-3 shadow-xl shadow-brand/20">
                  <div className="w-full h-full rounded-full bg-sidebar flex items-center justify-center text-xl font-bold font-display text-ink-primary">
                    {selectedTier.attendee.charAt(0)}
                  </div>
                </div>
                <h3 className="text-xl font-bold font-display text-ink-primary">{selectedTier.attendee}</h3>
                <p className="text-xs text-brand-deep font-mono mt-0.5">{selectedTier.role}</p>
                <p className="text-[11px] text-ink-secondary font-mono">{selectedTier.company}</p>
              </div>

              {/* Dynamic Rotating QR Code */}
              <div className="relative z-10 bg-white p-4 rounded-2xl flex flex-col items-center justify-center shadow-lg">
                <div className="w-40 h-40 flex items-center justify-center relative">
                  {/* QR SVG Pattern Mock with center cryptographic logo */}
                  <div className="w-full h-full grid grid-cols-6 grid-rows-6 gap-1.5 p-2 bg-neutral-900 rounded-xl">
                    {Array.from({ length: 36 }).map((_, i) => (
                      <div
                        key={i}
                        className={`rounded-sm ${
                          (i % 2 === 0 && i % 3 === 0) || i === 0 || i === 5 || i === 30 || i === 35
                            ? 'bg-white'
                            : 'bg-neutral-800'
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

                {/* Token Countdown Bar */}
                <div className="w-full mt-3">
                  <div className="flex items-center justify-between text-[10px] font-mono text-neutral-800 mb-1">
                    <span>Revolving Token: <strong>{currentToken}</strong></span>
                    <span>{secondsRemaining}s</span>
                  </div>
                  <div className="w-full h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand transition-all duration-1000 ease-linear rounded-full"
                      style={{ width: `${(secondsRemaining / 30) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Micro Barcode / NFC footer */}
              <div className="mt-6 pt-4 border-t border-subtle/50 text-center text-[10px] font-mono text-ink-secondary flex items-center justify-between">
                <span>Pass ID: #8492-VIP</span>
                <span className="text-brand-deep flex items-center gap-1">
                  <FontAwesomeIcon icon={faShieldHalved} />
                  Signed by Vault
                </span>
              </div>
            </div>

            {/* Simulated Apple Wallet & NFC Buttons */}
            <div className="w-full max-w-sm mt-4 space-y-2">
              <div className="flex gap-2">
                <button
                  onClick={simulateTurnstileTap}
                  disabled={turnstileTesting}
                  className="flex-1 py-3 rounded-xl bg-surface hover:bg-surface-hover border border-subtle hover:border-brand text-xs font-mono text-ink-primary font-semibold transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <FontAwesomeIcon icon={faWifi} className="text-brand-deep" />
                  <span>{turnstileTesting ? 'Verifying 14ms...' : 'Simulate NFC Tap'}</span>
                </button>

                <button
                  onClick={() => handleWalletDownload('Apple Wallet')}
                  className="py-3 px-3.5 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-mono text-ink-primary transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                  title="Add to Apple Wallet"
                >
                  <FontAwesomeIcon icon={faDownload} className="text-bronze-ink" />
                  <span className="hidden sm:inline">Apple</span>
                </button>

                <button
                  onClick={() => handleWalletDownload('Google Wallet')}
                  className="py-3 px-3.5 rounded-xl bg-surface hover:bg-surface-hover border border-subtle text-xs font-mono text-ink-primary transition-all shadow-md cursor-pointer flex items-center gap-1.5"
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
                className="w-full py-2 rounded-xl bg-app hover:bg-surface border border-subtle hover:border-status-danger text-[11px] font-mono text-ink-secondary hover:text-coral-ink transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <FontAwesomeIcon icon={faBan} className="text-coral-ink" />
                <span>Test Anti-Passback Violation Lockout</span>
              </button>
            </div>

            {/* Turnstile Verification Toast */}
            {turnstileVerified && (
              <div className="w-full max-w-sm mt-3 p-3 rounded-xl bg-status-available/20 border border-status-available text-brand-deep text-xs font-mono flex items-center gap-2 animate-bounce">
                <FontAwesomeIcon icon={faCircleCheck} className="text-base" />
                <span>Turnstile Gate 04: ACCESS GRANTED (12.4ms Edge Response)</span>
              </div>
            )}

            {passbackBreachActive && (
              <div className="w-full max-w-sm mt-3 p-3 rounded-xl bg-status-danger/20 border border-status-danger text-coral-ink text-xs font-mono flex items-center gap-2 animate-pulse">
                <FontAwesomeIcon icon={faTriangleExclamation} className="text-base" />
                <span>Gate 04: DENIED — Anti-Passback Violation (Cooldown 48s)</span>
              </div>
            )}
          </div>

          {/* Right Column: Clearance Details & Security Architecture (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Tier Clearance Box */}
            <div className="rounded-3xl bg-sidebar border border-subtle/80 p-6 sm:p-8 shadow-xl">
              <span className="text-[10px] font-mono uppercase tracking-wider text-brand-deep font-semibold block mb-2">
                Clearance Matrix & Zone Authorizations
              </span>
              <h2 className="text-2xl font-bold font-display text-ink-primary mb-2">
                {selectedTier.name}
              </h2>
              <p className="text-xs font-mono text-bronze-ink mb-4">
                Hardware Protocol: {selectedTier.nfcSpec}
              </p>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed mb-6 font-normal">
                Hardware-enforced permissions verified locally at entrance turnstiles. Even during a complete venue internet outage, edge cryptographic validation admits verified attendees without delays.
              </p>

              <div className="space-y-3 pt-4 border-t border-subtle/50">
                {selectedTier.zones.map((zone, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm font-mono text-ink-primary">
                    <FontAwesomeIcon icon={faCheck} className="text-brand-deep mt-0.5 shrink-0" />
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
                  Revolving QR Cryptography
                </h4>
                <p className="text-xs text-ink-secondary leading-relaxed font-normal">
                  Screenshots and credential sharing are blocked because tokens expire and regenerate every 30 seconds via HMAC-SHA256.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-sidebar border border-subtle/70">
                <div className="w-9 h-9 rounded-xl bg-status-available/15 text-brand-deep flex items-center justify-center mb-3">
                  <FontAwesomeIcon icon={faBolt} className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold font-display text-ink-primary mb-1">
                  Sub-180ms Edge Verification
                </h4>
                <p className="text-xs text-ink-secondary leading-relaxed font-normal">
                  Turnstile edge nodes maintain local key caches to ensure zero bottleneck when 15,000 attendees arrive simultaneously.
                </p>
              </div>
            </div>

            {/* Biometric Opt-In Privacy Console */}
            <div className="p-5 rounded-2xl bg-sidebar border border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <FontAwesomeIcon icon={faUserCheck} className="text-bronze-ink w-4 h-4" />
                  <span className="text-sm font-bold text-ink-primary">Facial Recognition FastTrack Lane</span>
                </div>
                <p className="text-xs text-ink-secondary font-mono max-w-md">
                  Zero-Knowledge Proof (ZKP) biometric matching. Mathematical hashes remain in the local hardware enclave and are permanently deleted post-event.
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
                className={`px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer ${
                  biometricsOptIn
                    ? 'bg-status-available text-on-status font-semibold shadow-md shadow-status-available/30'
                    : 'bg-surface text-ink-secondary border border-subtle'
                }`}
              >
                {biometricsOptIn ? 'Opted In (Active)' : 'Disabled'}
              </button>
            </div>
          </div>
        </div>

        {/* 2. On-Site Kiosk & Badge Printing Guide */}
        <div className="rounded-3xl bg-sidebar border border-subtle p-6 sm:p-10 mb-16 shadow-xl">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-4xl font-bold font-display text-ink-primary">
              Self-Service Badge Printing & Hardware Pairing
            </h2>
            <p className="text-xs sm:text-sm text-ink-secondary font-mono mt-1">
              Collect your physical delegate credential in 4 seconds at 32 concourse kiosks
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {KIOSK_STEPS.map((step, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-app border border-subtle relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-bold font-mono text-brand-deep">{step.step}</span>
                    <div className="w-8 h-8 rounded-xl bg-surface border border-subtle flex items-center justify-center text-ink-primary">
                      <FontAwesomeIcon icon={step.icon} className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-ink-primary mb-2">{step.title}</h3>
                  <p className="text-xs text-ink-secondary font-mono leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-4 border-t border-subtle/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono text-ink-secondary">
            <span>Kiosk Locations: <strong className="text-ink-primary">Moscone Center Level 1 Main Lobby & South Concourse</strong></span>
            <span>Operating Hours: <strong className="text-brand-deep">24 Hours During Summit Week</strong></span>
          </div>
        </div>

        {/* 3. Offline Emergency Fallback Protocol */}
        <div className="rounded-3xl bg-gradient-to-r from-sidebar to-sidebar border border-subtle p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-coral-ink text-xs font-mono mb-2 font-bold">
              <FontAwesomeIcon icon={faFileShield} />
              <span>Offline Fault-Tolerant Architecture</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-display text-ink-primary mb-2">
              Zero Downtime Even During Complete Internet Severance
            </h3>
            <p className="text-xs sm:text-sm text-ink-secondary font-mono leading-relaxed">
              If venue fiber lines fail, edge turnstiles fall back to local cryptographic RSA-4096 public key rings. Attendees are admitted with zero interruption, while audit ingress logs queue in memory until connectivity is restored.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="p-4 rounded-2xl bg-app border border-subtle text-center">
              <span className="text-2xl font-bold font-mono text-brand-deep block">99.999%</span>
              <span className="text-[10px] font-mono text-ink-secondary">Ingress SLA</span>
            </div>
            <div className="p-4 rounded-2xl bg-app border border-subtle text-center">
              <span className="text-2xl font-bold font-mono text-bronze-ink block">&lt; 14 ms</span>
              <span className="text-[10px] font-mono text-ink-secondary">P99 Turnstile Tap</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
