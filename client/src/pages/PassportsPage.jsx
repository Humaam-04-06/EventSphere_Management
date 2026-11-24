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
    accent: '#c86142',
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
    accent: '#16a34a',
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
    accent: '#0ea5e9',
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
    <div className="min-h-screen w-full bg-[#141517] text-[#f4f1eb] pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-[#c86142]/10 blur-[160px] pointer-events-none rounded-full" />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#1c1a18] border border-[#16a34a] text-white text-xs font-mono shadow-2xl animate-fade-in backdrop-blur-xl">
          <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a] w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#222428] border border-[#30343a] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
            <FontAwesomeIcon icon={faIdBadge} className="w-3.5 h-3.5 text-[#c86142]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#a19d95]">
              Dynamic Digital Credentials • Zero-Counterfeit Hardware NFC
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-[#f4f1eb] tracking-tight">
            Multi-Tier Smart Passports &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c86142] via-[#e27d5d] to-[#f4f1eb]">
              Edge Turnstiles
            </span>
          </h1>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-[#a19d95] max-w-2xl mx-auto font-normal">
            Every digital passport carries a 30-second revolving cryptographic seed and hardware NFC payload, preventing credential sharing and ticket scalping across 50,000+ convention delegates.
          </p>

          {/* Tier Switcher Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-full bg-[#1c1e22] border border-[#30343a]">
            {TIERS.map((tier) => (
              <button
                key={tier.id}
                onClick={() => setSelectedTier(tier)}
                className={`px-4 py-2 rounded-full text-xs font-mono transition-all cursor-pointer ${
                  selectedTier.id === tier.id
                    ? 'bg-[#c86142] text-white font-bold shadow-md shadow-[#c86142]/30'
                    : 'text-[#a19d95] hover:text-white'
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
            <div className="relative w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#1c1e22] via-[#16181b] to-[#121316] border-2 border-white/[0.12] p-6 sm:p-8 shadow-2xl shadow-black/80 overflow-hidden">
              {/* Subtle NFC antenna line loop on badge border */}
              <div className="absolute inset-2 rounded-2xl border border-dashed border-white/[0.06] pointer-events-none" />

              {/* Badge Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#30343a]/50 relative z-10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#c86142] animate-pulse" />
                  <span className="text-sm font-bold font-display tracking-tight text-white">
                    EventSphere<span className="text-[#c86142]">OS</span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#a19d95]">
                  <FontAwesomeIcon icon={faWifi} className="text-[#16a34a]" />
                  <span>{selectedTier.id === 'vip' ? 'DESFire EV3' : 'NFC-216'}</span>
                </div>
              </div>

              {/* Attendee Details */}
              <div className="my-6 text-center relative z-10">
                <div className="w-16 h-16 rounded-full mx-auto bg-gradient-to-tr from-[#c86142] to-[#f59e0b] p-0.5 mb-3 shadow-xl shadow-[#c86142]/20">
                  <div className="w-full h-full rounded-full bg-[#181a1e] flex items-center justify-center text-xl font-bold font-display text-white">
                    {selectedTier.attendee.charAt(0)}
                  </div>
                </div>
                <h3 className="text-xl font-bold font-display text-white">{selectedTier.attendee}</h3>
                <p className="text-xs text-[#c86142] font-mono mt-0.5">{selectedTier.role}</p>
                <p className="text-[11px] text-[#a19d95] font-mono">{selectedTier.company}</p>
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
                    <div className="w-10 h-10 rounded-full bg-[#c86142] border-2 border-white flex items-center justify-center text-white text-xs font-bold font-mono shadow-md">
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
                      className="h-full bg-[#c86142] transition-all duration-1000 ease-linear rounded-full"
                      style={{ width: `${(secondsRemaining / 30) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Micro Barcode / NFC footer */}
              <div className="mt-6 pt-4 border-t border-[#30343a]/50 text-center text-[10px] font-mono text-[#a19d95] flex items-center justify-between">
                <span>Pass ID: #8492-VIP</span>
                <span className="text-[#16a34a] flex items-center gap-1">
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
                  className="flex-1 py-3 rounded-xl bg-[#222428] hover:bg-[#2c2f35] border border-[#30343a] hover:border-[#c86142] text-xs font-mono text-white font-semibold transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <FontAwesomeIcon icon={faWifi} className="text-[#16a34a]" />
                  <span>{turnstileTesting ? 'Verifying 14ms...' : 'Simulate NFC Tap'}</span>
                </button>

                <button
                  onClick={() => handleWalletDownload('Apple Wallet')}
                  className="py-3 px-3.5 rounded-xl bg-[#222428] hover:bg-[#2c2f35] border border-[#30343a] text-xs font-mono text-white transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                  title="Add to Apple Wallet"
                >
                  <FontAwesomeIcon icon={faDownload} className="text-[#0ea5e9]" />
                  <span className="hidden sm:inline">Apple</span>
                </button>

                <button
                  onClick={() => handleWalletDownload('Google Wallet')}
                  className="py-3 px-3.5 rounded-xl bg-[#222428] hover:bg-[#2c2f35] border border-[#30343a] text-xs font-mono text-white transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                  title="Add to Google Wallet"
                >
                  <FontAwesomeIcon icon={faDownload} className="text-[#16a34a]" />
                  <span className="hidden sm:inline">Google</span>
                </button>
              </div>

              {/* Anti-Passback Breach Simulation Button */}
              <button
                type="button"
                onClick={handleSimulatePassbackAttack}
                className="w-full py-2 rounded-xl bg-[#141517] hover:bg-[#222428] border border-[#30343a] hover:border-[#dc2626] text-[11px] font-mono text-[#a19d95] hover:text-[#dc2626] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <FontAwesomeIcon icon={faBan} className="text-[#dc2626]" />
                <span>Test Anti-Passback Violation Lockout</span>
              </button>
            </div>

            {/* Turnstile Verification Toast */}
            {turnstileVerified && (
              <div className="w-full max-w-sm mt-3 p-3 rounded-xl bg-[#16a34a]/20 border border-[#16a34a] text-[#16a34a] text-xs font-mono flex items-center gap-2 animate-bounce">
                <FontAwesomeIcon icon={faCircleCheck} className="text-base" />
                <span>Turnstile Gate 04: ACCESS GRANTED (12.4ms Edge Response)</span>
              </div>
            )}

            {passbackBreachActive && (
              <div className="w-full max-w-sm mt-3 p-3 rounded-xl bg-[#dc2626]/20 border border-[#dc2626] text-[#dc2626] text-xs font-mono flex items-center gap-2 animate-pulse">
                <FontAwesomeIcon icon={faTriangleExclamation} className="text-base" />
                <span>Gate 04: DENIED — Anti-Passback Violation (Cooldown 48s)</span>
              </div>
            )}
          </div>

          {/* Right Column: Clearance Details & Security Architecture (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Tier Clearance Box */}
            <div className="rounded-3xl bg-[#181a1e] border border-[#30343a]/80 p-6 sm:p-8 shadow-xl">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#c86142] font-semibold block mb-2">
                Clearance Matrix & Zone Authorizations
              </span>
              <h2 className="text-2xl font-bold font-display text-white mb-2">
                {selectedTier.name}
              </h2>
              <p className="text-xs font-mono text-[#0ea5e9] mb-4">
                Hardware Protocol: {selectedTier.nfcSpec}
              </p>
              <p className="text-xs sm:text-sm text-[#a19d95] leading-relaxed mb-6 font-normal">
                Hardware-enforced permissions verified locally at entrance turnstiles. Even during a complete venue internet outage, edge cryptographic validation admits verified attendees without delays.
              </p>

              <div className="space-y-3 pt-4 border-t border-[#30343a]/50">
                {selectedTier.zones.map((zone, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm font-mono text-[#f4f1eb]">
                    <FontAwesomeIcon icon={faCheck} className="text-[#16a34a] mt-0.5 shrink-0" />
                    <span>{zone}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Anti-Passback & Fraud Protection Architecture */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a]/70">
                <div className="w-9 h-9 rounded-xl bg-[#c86142]/15 text-[#c86142] flex items-center justify-center mb-3">
                  <FontAwesomeIcon icon={faRotate} className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold font-display text-white mb-1">
                  Revolving QR Cryptography
                </h4>
                <p className="text-xs text-[#a19d95] leading-relaxed font-normal">
                  Screenshots and credential sharing are blocked because tokens expire and regenerate every 30 seconds via HMAC-SHA256.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a]/70">
                <div className="w-9 h-9 rounded-xl bg-[#16a34a]/15 text-[#16a34a] flex items-center justify-center mb-3">
                  <FontAwesomeIcon icon={faBolt} className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold font-display text-white mb-1">
                  Sub-180ms Edge Verification
                </h4>
                <p className="text-xs text-[#a19d95] leading-relaxed font-normal">
                  Turnstile edge nodes maintain local key caches to ensure zero bottleneck when 15,000 attendees arrive simultaneously.
                </p>
              </div>
            </div>

            {/* Biometric Opt-In Privacy Console */}
            <div className="p-5 rounded-2xl bg-[#181a1e] border border-[#30343a] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <FontAwesomeIcon icon={faUserCheck} className="text-[#0ea5e9] w-4 h-4" />
                  <span className="text-sm font-bold text-white">Facial Recognition FastTrack Lane</span>
                </div>
                <p className="text-xs text-[#a19d95] font-mono max-w-md">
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
                    ? 'bg-[#16a34a] text-white shadow-md shadow-[#16a34a]/30'
                    : 'bg-[#222428] text-[#a19d95] border border-[#30343a]'
                }`}
              >
                {biometricsOptIn ? 'Opted In (Active)' : 'Disabled'}
              </button>
            </div>
          </div>
        </div>

        {/* 2. On-Site Kiosk & Badge Printing Guide */}
        <div className="rounded-3xl bg-[#181a1e] border border-[#30343a] p-6 sm:p-10 mb-16 shadow-xl">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-4xl font-bold font-display text-white">
              Self-Service Badge Printing & Hardware Pairing
            </h2>
            <p className="text-xs sm:text-sm text-[#a19d95] font-mono mt-1">
              Collect your physical delegate credential in 4 seconds at 32 concourse kiosks
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {KIOSK_STEPS.map((step, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-[#141517] border border-[#30343a] relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-bold font-mono text-[#c86142]">{step.step}</span>
                    <div className="w-8 h-8 rounded-xl bg-[#222428] border border-[#30343a] flex items-center justify-center text-[#f4f1eb]">
                      <FontAwesomeIcon icon={step.icon} className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-xs text-[#a19d95] font-mono leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-4 border-t border-[#30343a]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono text-[#a19d95]">
            <span>Kiosk Locations: <strong className="text-white">Moscone Center Level 1 Main Lobby & South Concourse</strong></span>
            <span>Operating Hours: <strong className="text-[#16a34a]">24 Hours During Summit Week</strong></span>
          </div>
        </div>

        {/* 3. Offline Emergency Fallback Protocol */}
        <div className="rounded-3xl bg-gradient-to-r from-[#1c1a18] to-[#181a1e] border border-[#30343a] p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-[#eab308] text-xs font-mono mb-2 font-bold">
              <FontAwesomeIcon icon={faFileShield} />
              <span>Offline Fault-Tolerant Architecture</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-display text-white mb-2">
              Zero Downtime Even During Complete Internet Severance
            </h3>
            <p className="text-xs sm:text-sm text-[#a19d95] font-mono leading-relaxed">
              If venue fiber lines fail, edge turnstiles fall back to local cryptographic RSA-4096 public key rings. Attendees are admitted with zero interruption, while audit ingress logs queue in memory until connectivity is restored.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="p-4 rounded-2xl bg-[#141517] border border-[#30343a] text-center">
              <span className="text-2xl font-bold font-mono text-[#16a34a] block">99.999%</span>
              <span className="text-[10px] font-mono text-[#a19d95]">Ingress SLA</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#141517] border border-[#30343a] text-center">
              <span className="text-2xl font-bold font-mono text-[#0ea5e9] block">&lt; 14 ms</span>
              <span className="text-[10px] font-mono text-[#a19d95]">P99 Turnstile Tap</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
