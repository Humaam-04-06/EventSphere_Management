import React, { useState, useEffect, useRef } from 'react';
import { GlareCard } from '@/components/ui/glare-card';
import { CardContainer, CardBody, CardItem } from '@/components/ui/3d-card';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faIdBadge,
  faFingerprint,
  faShieldHalved,
  faBolt,
  faQrcode,
  faWifi,
  faCircleCheck,
  faDoorOpen,
  faTowerBroadcast,
  faUsers,
  faRotateRight,
  faArrowRight,
  faLock,
  faAward,
  faChartLine,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

// 3 Signature Conference Passports
const PASSPORT_TIERS = [
  {
    id: 'vip',
    name: 'VIP Platinum All-Access',
    role: 'Executive & Investor Keynote',
    holder: 'Dr. Elena Vance',
    company: 'Google DeepMind',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    color: '#c86142',
    accentClass: 'border-[#c86142]/50 text-[#c86142]',
    bgGlow: 'bg-[#c86142]/15',
    qrSeed: '0x9E7F...3B1C',
    nfcEnclave: 'NFC-216 AES-GCM',
    perks: [
      'Main Stage Keynote Reserved Row',
      'Executive Hospitality & Private Suites',
      'Fast-Track Turnstiles (Gate 01-08)',
      'Press Briefing & Chatham House Lounge',
    ],
    stats: { speed: '14ms', clearances: 12, quota: 'Unlimited' },
  },
  {
    id: 'exhibitor',
    name: 'Exhibitor Lead-Capture Pass',
    role: 'Booth Staff & Pavilion Lead',
    holder: 'Marcus Sterling',
    company: 'NVIDIA Robotics Labs',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
    color: '#16a34a',
    accentClass: 'border-[#16a34a]/50 text-[#16a34a]',
    bgGlow: 'bg-[#16a34a]/15',
    qrSeed: '0x4A81...88F2',
    nfcEnclave: 'NFC-424 DESFire EV3',
    perks: [
      '1-Tap Exhibitor Lead Retrieval App',
      'Pavilion A-02 Centerpiece Rig Access',
      'Loading Dock 02 Freight Clearance',
      'Dedicated 10Gbps Fiber Console Drop',
    ],
    stats: { speed: '18ms', clearances: 8, quota: '500 Leads/day' },
  },
  {
    id: 'speaker',
    name: 'Keynote & Media Pass',
    role: 'Frontier AI Track Speaker',
    holder: 'Aria Chen',
    company: 'Frontier Intelligence Forum',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    color: '#0ea5e9',
    accentClass: 'border-[#0ea5e9]/50 text-[#0ea5e9]',
    bgGlow: 'bg-[#0ea5e9]/15',
    qrSeed: '0x1C99...55E4',
    nfcEnclave: 'NFC-216 SHA-256',
    perks: [
      'Speaker Green Room & AV Console',
      'Media Broadcast & Live Streaming Hub',
      'Speaker-Only VIP Network Lounge',
      'All Hall Access with Priority Entry',
    ],
    stats: { speed: '16ms', clearances: 10, quota: 'Full Stage Pass' },
  },
];

export default function PassportsAndBadgesSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef(null);

  const [activeTierId, setActiveTierId] = useState('vip');
  const [qrRefreshCountdown, setQrRefreshCountdown] = useState(28);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);

  // Revolving QR Hash Countdown simulation (every 30s)
  useEffect(() => {
    const timer = setInterval(() => {
      setQrRefreshCountdown((prev) => (prev <= 1 ? 30 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // GSAP ScrollTrigger Integration
  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );
      }
      if (cardsRef.current) {
        gsap.fromTo(
          cardsRef.current,
          { opacity: 0, y: 40, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            delay: 0.2,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 75%',
              toggleActions: 'play none none none',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Simulate NFC Turnstile Tap
  const handleSimulateTurnstileTap = (tier) => {
    setIsVerifying(true);
    setVerificationResult(null);

    setTimeout(() => {
      setIsVerifying(false);
      setVerificationResult({
        tierName: tier.name,
        holder: tier.holder,
        gate: 'Turnstile Gate 04 (North Atrium)',
        latency: tier.stats.speed,
        timestamp: new Date().toLocaleTimeString(),
        status: 'GRANTED',
        antiPassback: 'VERIFIED (0 duplicates)',
      });
    }, 450);
  };

  const activeTier = PASSPORT_TIERS.find((t) => t.id === activeTierId) || PASSPORT_TIERS[0];

  return (
    <section
      id="passports"
      ref={sectionRef}
      className="relative w-full bg-[#121316] text-[#f4f1eb] overflow-hidden border-t border-[#30343a]/40 pt-16 sm:pt-24 pb-24 sm:pb-32"
    >
      {/* Background Architectural Grid & Subtle Radial Sheen */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[42rem] h-[22rem] bg-[#c86142]/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* 1. Section Header: Eyebrow + Title + Paragraph */}
        <div ref={headerRef} className="flex flex-col items-center text-center max-w-4xl mx-auto mb-12 sm:mb-16">
          
          {/* Eyebrow Status Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1e2025]/90 border border-white/[0.08] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
            <FontAwesomeIcon icon={faFingerprint} className="w-3.5 h-3.5 text-[#c86142]" />
            <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[#a19d95]">
              Cryptographic Credentials • Sub-180ms Turnstiles
            </span>
          </div>

          {/* Section Main Heading */}
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight font-display text-center leading-[1.15] text-[#f4f1eb]">
            Multi-Tier Smart Passports &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c86142] via-[#e27d5d] to-[#f4f1eb]">
              Zero-Fraud Turnstiles
            </span>
          </h2>

          {/* Description Paragraph */}
          <p className="mt-4 text-xs sm:text-sm md:text-base text-[#a19d95] max-w-2xl leading-relaxed text-center">
            Zero-counterfeit digital NFC passes, 30-second revolving dynamic QR cryptography, and instant 1-tap exhibitor lead capture across 50,000+ convention attendees.
          </p>

          {/* Interactive Tier Switcher Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-full bg-[#181a1e]/85 backdrop-blur-xl border border-white/[0.08] shadow-2xl">
            {PASSPORT_TIERS.map((tier) => {
              const isSelected = activeTierId === tier.id;
              return (
                <button
                  key={tier.id}
                  onClick={() => setActiveTierId(tier.id)}
                  className={cn(
                    "px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer select-none flex items-center gap-2",
                    isSelected
                      ? "bg-[#c86142] text-white shadow-lg shadow-[#c86142]/30"
                      : "text-[#a19d95] hover:text-[#f4f1eb] hover:bg-white/[0.04]"
                  )}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: tier.color }}
                  />
                  <span>{tier.name}</span>
                </button>
              );
            })}
          </div>

        </div>

        {/* 2. Three 3D Holographic Glare Smart Passports */}
        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-stretch mb-14 sm:mb-20">
          {PASSPORT_TIERS.map((tier) => {
            const isHighlight = activeTierId === tier.id;

            return (
              <div
                key={tier.id}
                onClick={() => setActiveTierId(tier.id)}
                className={cn(
                  "transition-all duration-300 rounded-3xl",
                  isHighlight ? "ring-2 ring-[#c86142]/80 scale-[1.01]" : "opacity-80 hover:opacity-100"
                )}
              >
                <GlareCard className="w-full h-full min-h-[490px] sm:min-h-[520px]">
                  <div className="w-full h-full p-6 sm:p-7 flex flex-col justify-between relative bg-gradient-to-b from-[#181a1e]/90 via-[#151619]/95 to-[#101114]">
                    
                    {/* Top Bar: EventSphere Logo, NFC Chip, & Tier Badge */}
                    <div>
                      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#c86142]" />
                          <span className="font-display font-bold text-sm tracking-tight text-[#f4f1eb]">
                            EventSphere<span className="text-[#c86142]">OS</span>
                          </span>
                        </div>
                        
                        {/* NFC Enclave Security Pill */}
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.1] text-[10px] font-mono text-[#a19d95]">
                          <FontAwesomeIcon icon={faWifi} className="text-[#c86142] text-[9px]" />
                          <span>{tier.nfcEnclave}</span>
                        </div>
                      </div>

                      {/* Attendee Profile Section with Avatar & Credentials */}
                      <div className="flex items-center gap-4 mt-6">
                        <div className="relative shrink-0">
                          <img
                            src={tier.avatar}
                            alt={tier.holder}
                            className="w-14 h-14 rounded-2xl object-cover border-2 border-white/[0.12] shadow-xl"
                          />
                          <span
                            className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#121316] flex items-center justify-center text-[8px] text-white"
                            style={{ backgroundColor: tier.color }}
                          >
                            <FontAwesomeIcon icon={faCircleCheck} />
                          </span>
                        </div>

                        <div className="overflow-hidden">
                          <h4 className="text-base sm:text-lg font-bold font-display text-[#f4f1eb] truncate">
                            {tier.holder}
                          </h4>
                          <span className="block text-xs font-mono font-medium text-[#c86142] truncate">
                            {tier.role}
                          </span>
                          <span className="block text-[11px] text-[#a19d95] font-mono truncate">
                            {tier.company}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Middle: Revolving Dynamic Cryptographic QR Code */}
                    <div className="my-5 p-4 rounded-2xl bg-[#0e0f12]/90 border border-white/[0.06] flex items-center justify-between gap-4">
                      <div className="shrink-0 p-2 rounded-xl bg-white flex items-center justify-center shadow-lg">
                        <FontAwesomeIcon icon={faQrcode} className="w-14 h-14 text-[#121316]" />
                      </div>

                      <div className="flex flex-col justify-between text-left text-xs font-mono">
                        <div className="flex items-center gap-1.5 text-[10px] text-[#a19d95]">
                          <FontAwesomeIcon icon={faLock} className="text-[#c86142] text-[9px]" />
                          <span>REVOLVING TOKEN</span>
                        </div>
                        <span className="text-[#f4f1eb] font-bold text-xs truncate">
                          {tier.qrSeed}
                        </span>
                        <div className="flex items-center gap-1 text-[10px] text-[#16a34a] font-semibold mt-1">
                          <FontAwesomeIcon icon={faRotateRight} className="animate-spin text-[9px]" />
                          <span>Rotates in {qrRefreshCountdown}s</span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom: Clearances & Verified Access Perks */}
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-wider text-[#a19d95] mb-2 font-semibold">
                        Zone Clearances:
                      </div>
                      <div className="space-y-1.5 text-[11px] font-mono">
                        {tier.perks.slice(0, 3).map((perk, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-[#f4f1eb]/90">
                            <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a] text-[10px] shrink-0" />
                            <span className="truncate">{perk}</span>
                          </div>
                        ))}
                      </div>

                      {/* Barcode & Security Watermark Footer */}
                      <div className="mt-5 pt-3 border-t border-white/[0.08] flex items-center justify-between text-[10px] font-mono text-[#a19d95]">
                        <span className="tracking-widest">||| |||| | ||||| ||</span>
                        <span className="text-white font-bold" style={{ color: tier.color }}>
                          {tier.stats.speed} Turnstile
                        </span>
                      </div>
                    </div>

                  </div>
                </GlareCard>
              </div>
            );
          })}
        </div>

        {/* 3. Interactive Turnstile Gate Simulation Testbench */}
        <div className="w-full max-w-4xl mx-auto p-5 sm:p-7 rounded-2xl bg-[#16181b]/70 backdrop-blur-2xl border border-white/[0.08] shadow-2xl mb-14 sm:mb-20">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            
            <div className="flex items-center gap-4 text-left">
              <div className="w-12 h-12 rounded-2xl bg-[#c86142]/15 border border-[#c86142]/30 flex items-center justify-center shrink-0 shadow-lg shadow-[#c86142]/20">
                <FontAwesomeIcon icon={faDoorOpen} className="text-[#c86142] text-xl" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold font-display text-[#f4f1eb]">
                  Live Turnstile Gate Simulator
                </h3>
                <p className="text-xs text-[#a19d95] font-mono mt-0.5">
                  Tap active passport ({activeTier.name}) to test sub-180ms anti-passback turnstile verification.
                </p>
              </div>
            </div>

            <button
              onClick={() => handleSimulateTurnstileTap(activeTier)}
              disabled={isVerifying}
              className={cn(
                "w-full sm:w-auto px-6 py-3.5 rounded-full font-semibold text-xs sm:text-sm font-mono tracking-wide transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5 shadow-xl shrink-0 select-none",
                isVerifying
                  ? "bg-[#222428] text-[#a19d95]"
                  : "bg-[#c86142] hover:bg-[#d87253] active:scale-95 text-white shadow-[#c86142]/30"
              )}
            >
              <FontAwesomeIcon icon={isVerifying ? faRotateRight : faWifi} className={cn(isVerifying && "animate-spin")} />
              <span>{isVerifying ? "Verifying Token..." : "Tap NFC to Turnstile Gate"}</span>
            </button>
          </div>

          {/* Verification Result Display */}
          {verificationResult && (
            <div className="mt-5 p-4 rounded-xl bg-[#16a34a]/10 border border-[#16a34a]/40 text-xs font-mono text-[#f4f1eb] animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#16a34a]/20 mb-2">
                <span className="text-[#16a34a] font-bold flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faCircleCheck} />
                  TURNSTILE GATE CLEARANCE {verificationResult.status}
                </span>
                <span className="text-[11px] text-[#a19d95]">
                  Turnaround: <strong className="text-[#f4f1eb]">{verificationResult.latency}</strong> • {verificationResult.timestamp}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-[#a19d95]">
                <div>Holder: <span className="text-[#f4f1eb] font-semibold">{verificationResult.holder}</span></div>
                <div>Gate: <span className="text-[#f4f1eb] font-semibold">{verificationResult.gate}</span></div>
                <div>Anti-Passback: <span className="text-[#16a34a] font-semibold">{verificationResult.antiPassback}</span></div>
              </div>
            </div>
          )}
        </div>

        {/* 4. Three High-Impact Security Architecture Bento Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          
          {/* Bento Card 1: Sub-180ms Gate Turnstiles */}
          <div className="p-6 rounded-2xl bg-[#16181b]/55 backdrop-blur-2xl border border-white/[0.08] hover:border-white/[0.16] transition-all flex flex-col justify-between shadow-lg">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#c86142]/15 border border-[#c86142]/30 flex items-center justify-center text-[#c86142] mb-4">
                <FontAwesomeIcon icon={faBolt} />
              </div>
              <h4 className="text-base font-bold font-display text-[#f4f1eb] mb-1.5">
                Sub-180ms Turnstile Edge Verification
              </h4>
              <p className="text-xs text-[#a19d95] font-mono leading-relaxed">
                Dedicated local turnstile edge nodes maintain sub-second verification even when 15,000 attendees arrive at morning keynote rush.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-[#c86142]">
              <span>Zero Queue Backlog</span>
              <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
            </div>
          </div>

          {/* Bento Card 2: Revolving Cryptographic QR & Anti-Passback */}
          <div className="p-6 rounded-2xl bg-[#16181b]/55 backdrop-blur-2xl border border-white/[0.08] hover:border-white/[0.16] transition-all flex flex-col justify-between shadow-lg">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#16a34a]/15 border border-[#16a34a]/30 flex items-center justify-center text-[#16a34a] mb-4">
                <FontAwesomeIcon icon={faShieldHalved} />
              </div>
              <h4 className="text-base font-bold font-display text-[#f4f1eb] mb-1.5">
                Revolving QR & Hardware Anti-Passback
              </h4>
              <p className="text-xs text-[#a19d95] font-mono leading-relaxed">
                Cryptographic signatures rotate every 30 seconds. Screenshots and credential sharing are blocked across all venue entrance gates.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-[#16a34a]">
              <span>Hardware AES-GCM Enclave</span>
              <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
            </div>
          </div>

          {/* Bento Card 3: 1-Tap Exhibitor Lead Retrieval */}
          <div className="p-6 rounded-2xl bg-[#16181b]/55 backdrop-blur-2xl border border-white/[0.08] hover:border-white/[0.16] transition-all flex flex-col justify-between shadow-lg">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#0ea5e9]/15 border border-[#0ea5e9]/30 flex items-center justify-center text-[#0ea5e9] mb-4">
                <FontAwesomeIcon icon={faChartLine} />
              </div>
              <h4 className="text-base font-bold font-display text-[#f4f1eb] mb-1.5">
                1-Tap Instant CRM Lead Retrieval
              </h4>
              <p className="text-xs text-[#a19d95] font-mono leading-relaxed">
                Exhibitors tap attendee badges to capture verified business cards, qualification notes, and direct pipelines piped to Salesforce & HubSpot.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-[#0ea5e9]">
              <span>Real-Time Webhook Dispatch</span>
              <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
