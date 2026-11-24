import React, { useState, useEffect } from 'react';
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
      'Main Stage Keynote Front Reserved Row',
      'VIP Founders & Investors Private Lounge',
      'Executive Dining & Private Hospitality Suites',
      'Fast-Track Biometric Ingress Turnstiles',
      'Access to Exhibitor Floor 30 Mins Before General Public',
    ],
  },
  {
    id: 'exhibitor',
    name: 'Exhibitor Lead-Capture Pass',
    tag: 'BOOTH STAFF & PAVILION LEAD',
    attendee: 'Marcus Sterling',
    role: 'Robotics Product Lead',
    company: 'NVIDIA Robotics Labs',
    nfcSpec: 'NFC-216 Fast-Scan Lead Retrieval',
    accent: '#16a34a',
    zones: [
      'Exhibitor Pavilion Hall A & B Freight Doors',
      '1-Tap Digital Lead Retrieval App Activated',
      'Overnight Rigging & Power Access',
      'Exhibitor Briefing & Media Green Room',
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
      'Live Broadcast & Media Press Center',
      'VIP Networking Evening Reception',
    ],
  },
];

export default function PassportsPage() {
  const [selectedTier, setSelectedTier] = useState(TIERS[0]);
  const [secondsRemaining, setSecondsRemaining] = useState(24);
  const [currentToken, setCurrentToken] = useState('0x9E7F4A2B');
  const [turnstileTesting, setTurnstileTesting] = useState(false);
  const [turnstileVerified, setTurnstileVerified] = useState(false);

  // 30-Second Revolving Cryptographic Token simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          // Generate new token hash
          const randomHash = '0x' + Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase().padStart(8, '0');
          setCurrentToken(randomHash);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const simulateTurnstileTap = () => {
    setTurnstileTesting(true);
    setTurnstileVerified(false);
    setTimeout(() => {
      setTurnstileTesting(false);
      setTurnstileVerified(true);
      setTimeout(() => setTurnstileVerified(false), 3000);
    }, 140); // 140ms edge verification speed!
  };

  return (
    <div className="min-h-screen w-full bg-[#141517] text-[#f4f1eb] pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-[#c86142]/10 blur-[160px] pointer-events-none rounded-full" />

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#222428] border border-[#30343a] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
            <FontAwesomeIcon icon={faIdBadge} className="w-3.5 h-3.5 text-[#c86142]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#a19d95]">
              Dynamic Digital Credentials • Zero-Counterfeit NFC
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-display text-[#f4f1eb] tracking-tight">
            Multi-Tier Smart Passports &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c86142] via-[#e27d5d] to-[#f4f1eb]">
              Edge Turnstiles
            </span>
          </h1>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-[#a19d95] max-w-2xl mx-auto font-normal">
            Every ticket carries a 30-second revolving cryptographic seed and hardware NFC tag to prevent ticket scalping and credential duplication across 50,000+ convention attendees.
          </p>

          {/* Tier Switcher Pills */}
          <div className="mt-8 flex items-center gap-2 p-1.5 rounded-full bg-[#1c1e22] border border-[#30343a]">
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

        {/* Passport Showcase Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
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
            <div className="w-full max-w-sm mt-4 flex gap-3">
              <button
                onClick={simulateTurnstileTap}
                disabled={turnstileTesting}
                className="flex-1 py-3 rounded-xl bg-[#222428] hover:bg-[#2c2f35] border border-[#30343a] hover:border-[#c86142] text-xs font-mono text-white font-semibold transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                <FontAwesomeIcon icon={faWifi} className="text-[#16a34a]" />
                <span>Simulate NFC Tap</span>
              </button>

              <button
                onClick={() => alert('Digital PKPASS file downloaded for Apple Wallet & Google Wallet!')}
                className="py-3 px-4 rounded-xl bg-[#222428] hover:bg-[#2c2f35] border border-[#30343a] text-xs font-mono text-white transition-all shadow-md cursor-pointer"
                title="Add to Apple Wallet"
              >
                <FontAwesomeIcon icon={faDownload} />
              </button>
            </div>

            {/* Turnstile Verification Toast */}
            {turnstileVerified && (
              <div className="w-full max-w-sm mt-3 p-3 rounded-xl bg-[#16a34a]/20 border border-[#16a34a] text-[#16a34a] text-xs font-mono flex items-center gap-2 animate-bounce">
                <FontAwesomeIcon icon={faCircleCheck} className="text-base" />
                <span>Turnstile Gate 04: ACCESS GRANTED (14ms Edge Response)</span>
              </div>
            )}
          </div>

          {/* Right Column: Clearance Details & Security Architecture (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Tier Clearance Box */}
            <div className="rounded-2xl bg-[#181a1e] border border-[#30343a]/80 p-6 sm:p-8 shadow-xl">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#c86142] font-semibold block mb-2">
                Clearance Matrix & Zone Authorizations
              </span>
              <h2 className="text-2xl font-bold font-display text-white mb-4">
                {selectedTier.name}
              </h2>
              <p className="text-xs sm:text-sm text-[#a19d95] leading-relaxed mb-6">
                Hardware-enforced permissions verified locally at entrance turnstiles. Even during a complete venue internet outage, edge cryptographic validation admits verified attendees without delays.
              </p>

              <div className="space-y-3 pt-4 border-t border-[#30343a]/50">
                {selectedTier.zones.map((zone, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm font-mono text-[#f4f1eb]">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a] mt-0.5 shrink-0" />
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
          </div>
        </div>
      </div>
    </div>
  );
}
