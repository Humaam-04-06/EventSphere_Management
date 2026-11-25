import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Highlight } from '@/components/ui/hero-highlight';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTags,
  faCircleCheck,
  faArrowRight,
  faChevronDown,
  faCalculator,
  faShieldHalved,
  faBolt,
  faServer,
  faCircleQuestion,
  faStar,
  faPhone,
  faLock,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

// Pricing Tiers Dataset
const PRICING_TIERS = [
  {
    id: 'regional',
    name: 'Regional Trade Summit',
    badge: 'Standard Single-Hall',
    highlighted: false,
    perExpoPrice: '$3,400',
    annualPrice: '$2,720',
    capacity: 'Up to 5,000 Registered Attendees',
    description: 'Perfect for specialized industrial forums, regional expos, and single-hall exhibitions.',
    features: [
      '1 Interactive 2D Hall Floor Plan',
      'Dynamic QR badge pass generation',
      'Up to 120 Exhibitor Portal accounts',
      'Local SQLite edge fallback cache',
      'Standard Email & Ticket Support (12h SLA)',
      'Basic Attendee Ingress Telemetry',
    ],
    ctaText: 'Deploy Regional Expo',
    ctaLink: '#floorplan',
  },
  {
    id: 'premier',
    name: 'Premier Global Expo',
    badge: 'Most Popular Choice',
    highlighted: true,
    perExpoPrice: '$8,900',
    annualPrice: '$7,120',
    capacity: 'Up to 35,000 Registered Attendees',
    description: 'The global benchmark for multi-hall trade shows, convention centers, and high-concurrency summits.',
    features: [
      'Unlimited 2D Multi-Hall Floor Plans',
      'Distributed Concurrency Mutex (Zero Double-Booking)',
      'Sub-180ms Hardware Anti-Passback Gate Verification',
      'Up to 500 Exhibitor Portals with 1-Tap CRM Sync',
      'Live Venue Crowd Density & Dwell Time Heatmaps',
      'Synchronized Multi-Track Agenda & Speaker Engine',
      '24/7 Dedicated On-Site Technical Engineer & Slack Bridge',
    ],
    ctaText: 'Launch Premier Expo OS',
    ctaLink: '#floorplan',
  },
  {
    id: 'sovereign',
    name: 'Sovereign Convention Center OS',
    badge: 'Enterprise Multi-Summit',
    highlighted: false,
    perExpoPrice: '$19,500',
    annualPrice: '$15,600',
    capacity: '50,000+ Attendees • Unlimited Scale',
    description: 'Built for international convention bureaus, multi-week global summits, and smart venue operators.',
    features: [
      'Dedicated 6-Node Redis Cluster & Private VPC',
      'Hardware DESFire EV3 Enclave Custom Key Custody',
      'Unlimited Exhibitor Portals & 1-Tap Lead Licenses',
      'Multi-Camera Stage Stream Transcoding CDN',
      'Custom ERP, SAP & Salesforce Integration Engineering',
      'Dedicated 99.999% SLA Guarantee with Financial Penalty Backing',
      'White-Glove Turnstile Turnkey Rigging Team on Venue Ground',
    ],
    ctaText: 'Contact Enterprise Sales',
    ctaLink: '#floorplan',
  },
];

// Enterprise FAQ Dataset
const FAQ_ITEMS = [
  {
    question: 'How does EventSphereOS strictly guarantee zero double-booking on popular corner booths?',
    answer:
      'When an exhibitor clicks "Hold Booth", our distributed Redis consensus cluster locks that coordinate with a distributed mutex and issues a real-time WebSocket state change to all 48,000+ active client sockets within 4.2ms. The booth is held for 120 seconds for checkout. If payment completes, the reservation is permanently signed; if abandoned, the lock auto-expires with zero manual intervention.',
  },
  {
    question: 'Can our venue turnstiles continue verifying badges if the primary internet fiber fails?',
    answer:
      'Yes. Every turnstile gate operates an edge SQLite replica running in a dedicated hardware container. Cryptographic signatures (revolving HMAC-SHA256) are validated locally in sub-18ms without contacting the cloud. Once WAN fiber connectivity is restored, all offline ingress logs seamlessly synchronize to the primary PostgreSQL cluster.',
  },
  {
    question: 'What hardware is required for the sub-180ms NFC turnstile gates?',
    answer:
      'EventSphereOS is hardware-agnostic and interfaces directly with industry-standard turnstiles (Gunnebo, Boon Edam, Alvarado) using Ethernet/RS-485 relays or Raspberry Pi / NUC edge nodes. We also provide turnkey pre-configured RFID/NFC-424 readers for fast on-site mounting.',
  },
  {
    question: 'How does the 1-Tap Lead Retrieval sync with CRM systems like Salesforce and HubSpot?',
    answer:
      'Exhibitors simply tap attendee badges with our mobile scanner app. Verified attendee contact details, company profiles, and voice-to-text qualification notes are automatically enriched and piped via outbound webhooks directly into the exhibitor’s CRM within 500ms.',
  },
  {
    question: 'Is attendee credential data fully compliant with GDPR, CCPA, and SAIF regulations?',
    answer:
      'Absolutely. EventSphereOS employs hardware-level cryptographic isolation (AES-GCM encryption at rest and in transit). Attendee personal data is never shared without explicit 1-tap consent at exhibitor booths, and all data adheres strictly to ISO-27001 and GDPR right-to-be-forgotten protocols.',
  },
];

export default function PricingAndFaqSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);

  // Billing Toggle: 'per-expo' | 'annual'
  const [billingCycle, setBillingCycle] = useState('per-expo');

  // Calculator State
  const [attendeeCount, setAttendeeCount] = useState(15000);
  const [exhibitorCount, setExhibitorCount] = useState(180);

  // Expanded FAQ Index
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Calculated Cost Comparison
  const calculatedCost = useMemo(() => {
    let basePrice = 3400;
    if (attendeeCount > 5000 && attendeeCount <= 35000) basePrice = 8900;
    if (attendeeCount > 35000) basePrice = 19500;
    const effectivePrice = billingCycle === 'annual' ? basePrice * 0.8 : basePrice;
    const perAttendeeRate = (effectivePrice / attendeeCount).toFixed(2);
    const legacyCost = attendeeCount * 3.5 + 2500; // Legacy ticketing vendors: $3.50/attendee + fees
    const savings = legacyCost - effectivePrice;

    return {
      effectivePrice,
      perAttendeeRate,
      legacyCost,
      savings,
    };
  }, [attendeeCount, billingCycle]);

  // GSAP Entrance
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
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="pricing"
      ref={sectionRef}
      className="relative w-full bg-surface-deep text-ink-primary overflow-hidden border-t border-subtle/40 pt-16 sm:pt-24 pb-20 sm:pb-32"
    >
      {/* Background Architectural Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[46rem] h-[22rem] bg-brand/08 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* 1. Header Area: Eyebrow + Title + Paragraph + Billing Cycle Switcher */}
        <div ref={headerRef} className="flex flex-col items-center text-center max-w-4xl mx-auto mb-12 sm:mb-16">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface/90 border border-subtle/75 backdrop-blur-md mb-4 shadow-lg shadow-ink-primary/10">
            <FontAwesomeIcon icon={faTags} className="w-3.5 h-3.5 text-brand-deep" />
            <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-ink-secondary">
              Transparent Enterprise Licensing • Guaranteed 99.99% SLA
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight font-display text-center leading-[1.16] text-ink-primary">
            Predictable Pricing for{' '}
            <Highlight className="text-ink-primary">
              Global Conventions
            </Highlight>
          </h2>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-ink-secondary max-w-2xl leading-relaxed text-center font-normal">
            No surprise per-ticket percentage cuts. Transparent licensing built for high-throughput trade shows, multi-hall expos, and convention bureaus.
          </p>

          {/* Billing Cycle Toggle */}
          <div className="mt-8 flex items-center justify-center p-1.5 rounded-full bg-sidebar/85 backdrop-blur-xl border border-subtle/75 shadow-2xl">
            <button
              onClick={() => setBillingCycle('per-expo')}
              className={cn(
                "px-5 py-2 rounded-full text-xs font-mono font-semibold transition-all duration-200 cursor-pointer select-none",
                billingCycle === 'per-expo'
                  ? "bg-brand text-on-brand font-semibold shadow-lg shadow-brand/30"
                  : "text-ink-secondary hover:text-ink-primary"
              )}
            >
              Single Expo License
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={cn(
                "px-5 py-2 rounded-full text-xs font-mono font-semibold transition-all duration-200 cursor-pointer select-none flex items-center gap-2",
                billingCycle === 'annual'
                  ? "bg-brand text-on-brand font-semibold shadow-lg shadow-brand/30"
                  : "text-ink-secondary hover:text-ink-primary"
              )}
            >
              <span>Annual Multi-Summit</span>
              <span className="px-2 py-0.5 rounded-full bg-status-available text-on-status text-[10px] font-bold">
                Save 20%
              </span>
            </button>
          </div>

        </div>

        {/* 2. Three Enterprise Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mb-16 sm:mb-24 items-stretch">
          {PRICING_TIERS.map((tier) => {
            const displayPrice = billingCycle === 'annual' ? tier.annualPrice : tier.perExpoPrice;

            return (
              <div
                key={tier.id}
                className={cn(
                  "relative rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 shadow-2xl",
                  tier.highlighted
                    ? "bg-sidebar border-2 border-brand shadow-[0_20px_50px_rgb(var(--rgb-color-primary)/0.18)] lg:-translate-y-2"
                    : "bg-sidebar/70 border border-subtle/75 hover:border-subtle"
                )}
              >
                {/* Highlighted Banner */}
                {tier.highlighted && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-brand text-on-brand text-[11px] font-mono font-bold uppercase tracking-wider shadow-lg flex items-center gap-1.5">
                    <FontAwesomeIcon icon={faStar} className="text-[10px]" />
                    <span>{tier.badge}</span>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-subtle/75">
                    <span className="text-xs font-mono uppercase tracking-wider text-ink-secondary">
                      {tier.name}
                    </span>
                    {!tier.highlighted && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-ink-primary/[0.05] text-ink-secondary">
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <div className="mt-6 mb-2 flex items-baseline gap-2">
                    <span className="text-3xl sm:text-5xl font-bold font-mono text-ink-primary tracking-tight">
                      {displayPrice}
                    </span>
                    <span className="text-xs font-mono text-ink-secondary">
                      {billingCycle === 'annual' ? '/ expo (billed annually)' : '/ expo event'}
                    </span>
                  </div>

                  <div className="text-xs font-mono text-brand-deep font-semibold mb-3">
                    {tier.capacity}
                  </div>

                  <p className="text-xs text-ink-secondary font-mono leading-relaxed mb-6">
                    {tier.description}
                  </p>

                  <div className="space-y-3 pt-4 border-t border-subtle/75 text-xs font-mono text-ink-primary">
                    {tier.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-2.5">
                        <FontAwesomeIcon icon={faCircleCheck} className="text-brand-deep text-xs mt-0.5 shrink-0" />
                        <span className="leading-snug">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-subtle/75">
                  <a
                    href={tier.ctaLink}
                    className={cn(
                      "w-full py-3.5 rounded-xl font-mono text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 shadow-lg",
                      tier.highlighted
                        ? "bg-brand hover:bg-brand-hover text-on-brand font-semibold shadow-brand/30"
                        : "bg-ink-primary/[0.09] hover:bg-ink-primary/[0.09] text-ink-primary border border-subtle"
                    )}
                  >
                    <span>{tier.ctaText}</span>
                    <FontAwesomeIcon icon={faArrowRight} className="text-[11px]" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* 3. Interactive Attendee Fee & Cost Calculator */}
        <div className="p-6 sm:p-10 rounded-3xl bg-sidebar/80 border border-subtle/75 shadow-2xl backdrop-blur-2xl mb-16 sm:mb-24">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-subtle/75">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-brand/15 border border-brand/30 flex items-center justify-center text-brand-deep text-xl">
                <FontAwesomeIcon icon={faCalculator} />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold font-display text-ink-primary">
                  Interactive Per-Attendee Cost Calculator
                </h3>
                <p className="text-xs text-ink-secondary font-mono mt-0.5">
                  See how predictable flat licensing saves tens of thousands over legacy ticketing fees.
                </p>
              </div>
            </div>

            <div className="px-3.5 py-1.5 rounded-full bg-status-available/15 text-brand-deep text-xs font-mono font-semibold border border-status-available/30">
              0% Ticket Commission
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-8">
            <div className="lg:col-span-2 space-y-6">
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-ink-secondary">Estimated Convention Attendees:</span>
                  <span className="text-ink-primary font-bold">{attendeeCount.toLocaleString()} Attendees</span>
                </div>
                <input
                  type="range"
                  min="2000"
                  max="60000"
                  step="1000"
                  value={attendeeCount}
                  onChange={(e) => setAttendeeCount(Number(e.target.value))}
                  className="w-full accent-brand bg-ink-primary/[0.09] h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-ink-secondary">Participating Exhibitors:</span>
                  <span className="text-brand-deep font-bold">{exhibitorCount} Exhibiting Brands</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="600"
                  step="10"
                  value={exhibitorCount}
                  onChange={(e) => setExhibitorCount(Number(e.target.value))}
                  className="w-full accent-status-available bg-ink-primary/[0.09] h-1.5 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-surface-deep border border-subtle/75 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono uppercase text-ink-secondary mb-1">
                  Effective Software Cost Per Attendee
                </div>
                <div className="text-3xl sm:text-4xl font-bold font-mono text-brand-deep tracking-tight">
                  ${calculatedCost.perAttendeeRate} <span className="text-xs text-ink-secondary font-normal">/ attendee</span>
                </div>
                <div className="text-xs font-mono text-ink-secondary mt-1">
                  Flat Event Fee: <strong className="text-ink-primary">${calculatedCost.effectivePrice.toLocaleString()}</strong>
                </div>
              </div>

              <div className="pt-4 border-t border-subtle/75 mt-6 text-xs font-mono text-ink-secondary">
                <div>Estimated savings vs legacy vendors ($3.50/tkt):</div>
                <div className="text-base font-bold text-brand-deep mt-0.5">
                  Save ~${Math.max(0, calculatedCost.savings).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Enterprise Frequently Asked Questions (Accordion) */}
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-brand-deep uppercase tracking-wider mb-2 font-semibold">
              <FontAwesomeIcon icon={faCircleQuestion} />
              <span>FREQUENTLY ASKED QUESTIONS</span>
            </div>
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display text-ink-primary">
              Technical & Architecture Inquiries
            </h3>
          </div>

          <div className="space-y-3.5">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openFaqIndex === index;

              return (
                <div
                  key={index}
                  className="rounded-2xl border border-subtle/75 bg-sidebar/70 overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer select-none"
                  >
                    <span className="text-sm sm:text-base font-bold font-display text-ink-primary hover:text-brand-deep transition-colors">
                      {item.question}
                    </span>
                    <FontAwesomeIcon
                      icon={faChevronDown}
                      className={cn(
                        "text-xs text-ink-secondary transition-transform duration-300 shrink-0",
                        isOpen && "rotate-180 text-brand-deep"
                      )}
                    />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm font-mono text-ink-secondary leading-relaxed border-t border-subtle/75">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
