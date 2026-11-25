import React, { useState, useEffect, useRef } from 'react';
import { HeroHighlight, Highlight } from '@/components/ui/hero-highlight';
import { FocusCards } from '@/components/ui/focus-cards';
import { CardSpotlight } from '@/components/ui/card-spotlight';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFingerprint,
  faBolt,
  faShieldHalved,
  faChartLine,
  faCircleCheck,
  faArrowRight,
  faLock,
  faTowerBroadcast,
  faQrcode,
  faWifi,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

// 3 Signature Conference Passports
const PASSPORT_TIERS = [
  {
    id: 'vip',
    title: 'VIP Platinum All-Access',
    role: 'Executive & Investor Keynote',
    holder: 'Dr. Elena Vance',
    company: 'Google DeepMind',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    src: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
    color: 'var(--color-primary)',
    qrSeed: '0x9E7F...3B1C',
    nfcEnclave: 'NFC-216 AES-GCM',
    perks: [
      'Main Stage Keynote Reserved Row',
      'Executive Hospitality & Private Suites',
      'Fast-Track Turnstiles (Gate 01-08)',
      'Chatham House Executive Lounge',
    ],
    stats: { speed: '14ms', clearances: 12, quota: 'Unlimited' },
  },
  {
    id: 'exhibitor',
    title: 'Exhibitor Lead-Capture Pass',
    role: 'Booth Staff & Pavilion Lead',
    holder: 'Marcus Sterling',
    company: 'NVIDIA Robotics Labs',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
    src: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
    color: 'var(--status-available)',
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
    title: 'Keynote & Media Pass',
    role: 'Frontier AI Track Speaker',
    holder: 'Aria Chen',
    company: 'Frontier Intelligence Forum',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    src: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80',
    color: 'var(--color-sage)',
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

  return (
    <section id="passports" ref={sectionRef} className="relative w-full">
      {/* Aceternity HeroHighlight Background with Cursor-Tracking Glowing Radial Spotlight */}
      <HeroHighlight containerClassName="w-full py-16 sm:py-24 border-t border-subtle/40 bg-surface-deep">
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6">
          
          {/* 1. Section Header: Eyebrow + Hero Highlight Heading + Paragraph */}
          <div ref={headerRef} className="flex flex-col items-center text-center max-w-4xl mx-auto mb-12 sm:mb-16">
            
            {/* Eyebrow Status Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface/90 border border-subtle/75 backdrop-blur-md mb-5 shadow-lg shadow-ink-primary/10">
              <FontAwesomeIcon icon={faFingerprint} className="w-3.5 h-3.5 text-brand-deep" />
              <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-ink-secondary">
                Cryptographic Credentials • Sub-180ms Turnstiles
              </span>
            </div>

            {/* Section Main Heading with Aceternity Highlight */}
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight font-display text-center leading-[1.18] sm:leading-[1.15] text-ink-primary">
              Multi-Tier Smart Passports &{' '}
              <Highlight className="text-ink-primary">
                Zero-Counterfeit Turnstiles
              </Highlight>
            </h2>

            {/* Description Paragraph */}
            <p className="mt-5 text-xs sm:text-sm md:text-base text-ink-secondary max-w-2xl leading-relaxed text-center font-normal">
              Zero-counterfeit digital NFC credentials, 30-second revolving dynamic QR cryptography, and instant 1-tap exhibitor lead capture across 50,000+ convention attendees.
            </p>

          </div>

          {/* 2. Aceternity Focus Cards (Focus on hovered card, blurring the rest) */}
          <div ref={cardsRef} className="w-full mb-16 sm:mb-24">
            <FocusCards cards={PASSPORT_TIERS} />
          </div>

          {/* 3. Bottom High-Impact Security Cards with Aceternity CardSpotlight */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            
            {/* CardSpotlight 1: Sub-180ms Turnstiles */}
            <CardSpotlight
              color="var(--color-primary)"
              radius={350}
              className="border-subtle/75 bg-sidebar/70 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-brand/15 border border-brand/30 flex items-center justify-center text-brand-deep shadow-md shadow-brand/20">
                    <FontAwesomeIcon icon={faBolt} className="text-base" />
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-brand/15 text-brand-deep font-semibold border border-brand/25">
                    14ms Verified
                  </span>
                </div>

                <h4 className="text-lg font-bold font-display text-ink-primary mb-1.5">
                  Sub-180ms Turnstile Edge Verification
                </h4>
                <p className="text-xs text-ink-secondary font-mono mb-4 leading-relaxed">
                  Follow these protocols for high-throughput gate clearance:
                </p>

                <div className="space-y-2.5 text-xs text-ink-primary font-mono">
                  <div className="flex items-start gap-2.5">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-xs mt-0.5 shrink-0" />
                    <span>Local offline fallback edge nodes at every turnstile gate</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-xs mt-0.5 shrink-0" />
                    <span>Sub-180ms biometric and encrypted NFC-216 token handshake</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-xs mt-0.5 shrink-0" />
                    <span>Continuous latency telemetry broadcast across 32 entry lanes</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-xs mt-0.5 shrink-0" />
                    <span>Zero queue backpressure during 15,000+ attendee morning rush</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-subtle/75 text-[11px] text-ink-secondary font-mono leading-relaxed">
                Ensuring seamless venue throughput without bottlenecks or latency spikes across all international halls.
              </div>
            </CardSpotlight>

            {/* CardSpotlight 2: Cryptographic Anti-Passback */}
            <CardSpotlight
              color="var(--status-available)"
              radius={350}
              className="border-subtle/75 bg-sidebar/70 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-status-available/15 border border-status-available/30 flex items-center justify-center text-brand-deep shadow-md shadow-status-available/20">
                    <FontAwesomeIcon icon={faShieldHalved} className="text-base" />
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-status-available/15 text-brand-deep font-semibold border border-status-available/25">
                    AES-GCM Enclave
                  </span>
                </div>

                <h4 className="text-lg font-bold font-display text-ink-primary mb-1.5">
                  Cryptographic Anti-Passback Defense
                </h4>
                <p className="text-xs text-ink-secondary font-mono mb-4 leading-relaxed">
                  Multi-layered verification protocols preventing credential fraud:
                </p>

                <div className="space-y-2.5 text-xs text-ink-primary font-mono">
                  <div className="flex items-start gap-2.5">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-xs mt-0.5 shrink-0" />
                    <span>Revolving dynamic HMAC-SHA256 tokens refresh every 30 seconds</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-xs mt-0.5 shrink-0" />
                    <span>NFC-424 DESFire EV3 hardware enclave with encrypted challenges</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-xs mt-0.5 shrink-0" />
                    <span>Instant anti-passback rule blocks simultaneous or duplicate scans</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-xs mt-0.5 shrink-0" />
                    <span>Automatic credential invalidation on unauthorized transfer attempts</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-subtle/75 text-[11px] text-ink-secondary font-mono leading-relaxed">
                Strict cryptographic isolation guarantees passes cannot be shared, cloned, or screenshotted.
              </div>
            </CardSpotlight>

            {/* CardSpotlight 3: 1-Tap CRM Lead Retrieval */}
            <CardSpotlight
              color="var(--color-sage)"
              radius={350}
              className="border-subtle/75 bg-sidebar/70 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-sage/15 border border-sage/30 flex items-center justify-center text-bronze-ink shadow-md shadow-sage/20">
                    <FontAwesomeIcon icon={faChartLine} className="text-base" />
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sage/15 text-bronze-ink font-semibold border border-sage/25">
                    Real-Time CRM
                  </span>
                </div>

                <h4 className="text-lg font-bold font-display text-ink-primary mb-1.5">
                  1-Tap Instant CRM Lead Retrieval
                </h4>
                <p className="text-xs text-ink-secondary font-mono mb-4 leading-relaxed">
                  Instant capture workflow connecting attendees directly to sales pipelines:
                </p>

                <div className="space-y-2.5 text-xs text-ink-primary font-mono">
                  <div className="flex items-start gap-2.5">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-bronze-ink text-xs mt-0.5 shrink-0" />
                    <span>1-tap NFC badge scan with instant contact verification</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-bronze-ink text-xs mt-0.5 shrink-0" />
                    <span>Voice-to-text qualification tagging & custom buyer notes</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-bronze-ink text-xs mt-0.5 shrink-0" />
                    <span>Real-time webhook sync to Salesforce, HubSpot, and Marketo</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FontAwesomeIcon icon={faCircleCheck} className="text-bronze-ink text-xs mt-0.5 shrink-0" />
                    <span>Offline SQLite sync with automated cloud reconciliation</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-subtle/75 text-[11px] text-ink-secondary font-mono leading-relaxed">
                Exhibitors capture verified attendee data instantly with zero paper business cards or manual data entry.
              </div>
            </CardSpotlight>

          </div>

        </div>
      </HeroHighlight>
    </section>
  );
}
