import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Carousel, AppleCard } from '@/components/ui/apple-cards-carousel';
import { WobbleCard } from '@/components/ui/wobble-card';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faStore,
  faBolt,
  faWifi,
  faTruckRampBox,
  faCircleCheck,
  faArrowRight,
  faQrcode,
  faUsers,
  faCalculator,
  faChartLine,
  faShieldHalved,
  faLayerGroup,
  faBoxesPacking,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

// 4 Signature Exhibitor Booth Packages
const BOOTH_PACKAGES = [
  {
    src: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80',
    category: 'Turnkey Startup Pod',
    title: 'Startup Launchpad Pod A-01',
    price: '$4,800',
    badge: 'High Demand',
    dimensions: '10 x 10 ft • 100 sq ft',
    features: [
      'Turnkey anodized aluminum structure',
      '1Gbps dedicated low-latency fiber drop',
      '120V / 20A single-phase power connection',
      '2 Full-Access Exhibitor Staff Passports',
      '1-Tap Lead Retrieval App license included',
    ],
    specs: {
      fiber: '1Gbps Symmetric',
      power: '120V / 20A',
      passes: '2 Staff Passes',
      freight: 'Loading Dock 01 Access',
    },
    content: (
      <div className="space-y-6 text-[#d1cec7] font-sans">
        <p className="text-base leading-relaxed">
          Designed specifically for seed-stage startups and emerging deep-tech teams. Includes pre-assembled modular furniture, high-resolution graphic banner print, and enterprise-grade Wi-Fi 6E connectivity.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            <div className="text-xs font-mono text-[#a19d95] uppercase">Utility Allocation</div>
            <div className="text-base font-bold font-display text-[#f4f1eb] mt-1">1Gbps Dedicated Fiber</div>
            <div className="text-xs text-[#16a34a] font-mono mt-0.5">Isolated VLAN • Zero throttling</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            <div className="text-xs font-mono text-[#a19d95] uppercase">Power Drop</div>
            <div className="text-base font-bold font-display text-[#f4f1eb] mt-1">120V / 20A Circuit</div>
            <div className="text-xs text-[#c86142] font-mono mt-0.5">Continuous load protected</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0e0f12] border border-white/[0.08]">
          <h4 className="text-sm font-bold font-mono text-[#f4f1eb] mb-2 uppercase tracking-wider">
            Included Turnkey Inclusions:
          </h4>
          <ul className="space-y-2 text-xs font-mono text-[#a19d95]">
            <li className="flex items-center gap-2 text-[#f4f1eb]">
              <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
              <span>Full-Color 10ft Fabric Tension Graphic Banner</span>
            </li>
            <li className="flex items-center gap-2 text-[#f4f1eb]">
              <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
              <span>1 Executive Counter with lockable storage drawer</span>
            </li>
            <li className="flex items-center gap-2 text-[#f4f1eb]">
              <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
              <span>2 High-Stool Conference Chairs & Wastebasket</span>
            </li>
          </ul>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/[0.08]">
          <div>
            <div className="text-xs font-mono text-[#a19d95]">Floor Plan Location:</div>
            <div className="text-sm font-bold font-display text-[#f4f1eb]">Hall C • Startup Launchpad Row 01</div>
          </div>
          <a
            href="#floorplan"
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#c86142] hover:bg-[#d87253] text-white text-xs font-mono font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#c86142]/30 active:scale-95"
          >
            <span>Select on 2D Floor Plan</span>
            <FontAwesomeIcon icon={faArrowRight} />
          </a>
        </div>
      </div>
    ),
  },
  {
    src: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
    category: 'Enterprise Inline Rig',
    title: 'Standard Inline Rig B-04',
    price: '$18,000',
    badge: 'Popular Choice',
    dimensions: '20 x 20 ft • 400 sq ft',
    features: [
      'Custom illuminated overhead truss rig',
      '10Gbps dedicated symmetric fiber drop',
      '208V / 30A 3-phase industrial power drop',
      '5 Full-Access Exhibitor Staff Passports',
      '3 Lead Retrieval licenses + Priority Freight',
    ],
    specs: {
      fiber: '10Gbps Symmetric',
      power: '208V / 30A 3-Phase',
      passes: '5 Staff Passes',
      freight: 'Loading Dock 02 Priority',
    },
    content: (
      <div className="space-y-6 text-[#d1cec7] font-sans">
        <p className="text-base leading-relaxed">
          The benchmark footprint for high-throughput product demos, enterprise software kiosks, and media interview lounges. Features 16ft overhead hanging sign rigging allowance and 3-phase high amperage wiring.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            <div className="text-xs font-mono text-[#a19d95] uppercase">Network Console</div>
            <div className="text-base font-bold font-display text-[#f4f1eb] mt-1">10Gbps Symmetric Fiber</div>
            <div className="text-xs text-[#16a34a] font-mono mt-0.5">Dual-redundant gateway drops</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            <div className="text-xs font-mono text-[#a19d95] uppercase">Power Infrastructure</div>
            <div className="text-base font-bold font-display text-[#f4f1eb] mt-1">208V / 30A 3-Phase</div>
            <div className="text-xs text-[#0ea5e9] font-mono mt-0.5">High-amperage server rack ready</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0e0f12] border border-white/[0.08]">
          <h4 className="text-sm font-bold font-mono text-[#f4f1eb] mb-2 uppercase tracking-wider">
            Premium Infrastructure Inclusions:
          </h4>
          <ul className="space-y-2 text-xs font-mono text-[#a19d95]">
            <li className="flex items-center gap-2 text-[#f4f1eb]">
              <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
              <span>Overhead Truss Rigging Anchor Points (up to 2,000 lbs)</span>
            </li>
            <li className="flex items-center gap-2 text-[#f4f1eb]">
              <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
              <span>Freight Dock 02 Direct Roll-in Clearance & Forklift Operator</span>
            </li>
            <li className="flex items-center gap-2 text-[#f4f1eb]">
              <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
              <span>Daily Overnight Booth Cleaning & Waste Disposal</span>
            </li>
          </ul>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/[0.08]">
          <div>
            <div className="text-xs font-mono text-[#a19d95]">Floor Plan Location:</div>
            <div className="text-sm font-bold font-display text-[#f4f1eb]">Hall B • Cloud & FinTech Corner B-04</div>
          </div>
          <a
            href="#floorplan"
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#c86142] hover:bg-[#d87253] text-white text-xs font-mono font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#c86142]/30 active:scale-95"
          >
            <span>Select on 2D Floor Plan</span>
            <FontAwesomeIcon icon={faArrowRight} />
          </a>
        </div>
      </div>
    ),
  },
  {
    src: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80',
    category: 'Centerpiece Island Pavilion',
    title: 'Centerpiece Pavilion Island A-02',
    price: '$45,000',
    badge: 'Flagship Rig',
    dimensions: '30 x 30 ft • 900 sq ft',
    features: [
      '4-Side Open Island Architecture with double-deck clearance',
      'Autonomous robotic arm rigging anchor points',
      '480V / 60A 3-Phase Industrial Power Feed',
      '10 Full-Access Executive Exhibitor Passports',
      'Unlimited 1-Tap Lead Retrieval licenses + Private VIP Lounge',
    ],
    specs: {
      fiber: '2x 10Gbps Redundant',
      power: '480V / 60A Industrial',
      passes: '10 Executive Passes',
      freight: 'Dedicated Bay 02 Freight',
    },
    content: (
      <div className="space-y-6 text-[#d1cec7] font-sans">
        <p className="text-base leading-relaxed">
          The crown jewel of Hall A. Designed for global technology leaders requiring high-clearance physical robotics demonstrations, live media broadcasts, and second-story executive meeting suites.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            <div className="text-xs font-mono text-[#a19d95] uppercase">Dual Fiber Trunk</div>
            <div className="text-base font-bold font-display text-[#f4f1eb] mt-1">20Gbps Aggregate Uplink</div>
            <div className="text-xs text-[#16a34a] font-mono mt-0.5">Dual-homed BGP routing • 0 packet drop</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            <div className="text-xs font-mono text-[#a19d95] uppercase">Heavy Power</div>
            <div className="text-base font-bold font-display text-[#f4f1eb] mt-1">480V Industrial 3-Phase</div>
            <div className="text-xs text-[#c86142] font-mono mt-0.5">Robotic manipulator rated</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0e0f12] border border-white/[0.08]">
          <h4 className="text-sm font-bold font-mono text-[#f4f1eb] mb-2 uppercase tracking-wider">
            Flagship Island Privileges:
          </h4>
          <ul className="space-y-2 text-xs font-mono text-[#a19d95]">
            <li className="flex items-center gap-2 text-[#f4f1eb]">
              <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
              <span>Full Double-Deck Structural Engineering Stamp & Approval</span>
            </li>
            <li className="flex items-center gap-2 text-[#f4f1eb]">
              <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
              <span>Direct Priority Feed to Live Broadcast & Streaming Hub</span>
            </li>
            <li className="flex items-center gap-2 text-[#f4f1eb]">
              <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
              <span>Private Turnstile Lane with direct access for VIP Guests</span>
            </li>
          </ul>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/[0.08]">
          <div>
            <div className="text-xs font-mono text-[#a19d95]">Floor Plan Location:</div>
            <div className="text-sm font-bold font-display text-[#f4f1eb]">Hall A • Centerpiece Rig A-02</div>
          </div>
          <a
            href="#floorplan"
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#c86142] hover:bg-[#d87253] text-white text-xs font-mono font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#c86142]/30 active:scale-95"
          >
            <span>Select on 2D Floor Plan</span>
            <FontAwesomeIcon icon={faArrowRight} />
          </a>
        </div>
      </div>
    ),
  },
  {
    src: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1000&q=80',
    category: 'Atrium Mega Pavilion',
    title: 'North Atrium Mega Pavilion',
    price: '$85,000',
    badge: 'Exclusive',
    dimensions: '40 x 40 ft • 1,600 sq ft',
    features: [
      'Prime North Entrance main concourse location (100% attendee traffic)',
      'Dedicated 40Gbps Multi-Fiber Backbone drop',
      '480V / 100A High-Voltage Industrial Power Connection',
      '15 Executive All-Access Passes + Keynote Session Sponsor',
      'Unlimited 1-Tap Lead Licenses + Custom CRM Integration Engineering',
    ],
    specs: {
      fiber: '40Gbps Multi-Fiber',
      power: '480V / 100A Industrial',
      passes: '15 VIP Passes',
      freight: 'Dedicated Loading Bay 01',
    },
    content: (
      <div className="space-y-6 text-[#d1cec7] font-sans">
        <p className="text-base leading-relaxed">
          The primary landmark pavilion located immediately past the North Atrium turnstiles. Every one of the 50,000+ registered expo attendees walks directly through this pavilion upon venue entry.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            <div className="text-xs font-mono text-[#a19d95] uppercase">Backbone Pipe</div>
            <div className="text-base font-bold font-display text-[#f4f1eb] mt-1">40Gbps Direct Pipe</div>
            <div className="text-xs text-[#16a34a] font-mono mt-0.5">Direct dark fiber connection</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            <div className="text-xs font-mono text-[#a19d95] uppercase">Concourse Footprint</div>
            <div className="text-base font-bold font-display text-[#f4f1eb] mt-1">1,600 sq ft Open Arena</div>
            <div className="text-xs text-[#c86142] font-mono mt-0.5">360-degree attendee visibility</div>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/[0.08]">
          <div>
            <div className="text-xs font-mono text-[#a19d95]">Floor Plan Location:</div>
            <div className="text-sm font-bold font-display text-[#f4f1eb]">North Atrium Concourse Main Centerpiece</div>
          </div>
          <a
            href="#floorplan"
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#c86142] hover:bg-[#d87253] text-white text-xs font-mono font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#c86142]/30 active:scale-95"
          >
            <span>Select on 2D Floor Plan</span>
            <FontAwesomeIcon icon={faArrowRight} />
          </a>
        </div>
      </div>
    ),
  },
];

export default function ExhibitorHubSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);

  // Interactive Lead ROI Calculator State
  const [attendeesPerDay, setAttendeesPerDay] = useState(250);
  const [conversionRate, setConversionRate] = useState(35);
  const [avgDealValue, setAvgDealValue] = useState(12000);

  // Calculated values
  const totalLeads = useMemo(() => {
    return Math.round(attendeesPerDay * 3 * (conversionRate / 100));
  }, [attendeesPerDay, conversionRate]);

  const pipelineGenerated = useMemo(() => {
    return totalLeads * avgDealValue;
  }, [totalLeads, avgDealValue]);

  const hoursSaved = useMemo(() => {
    return (attendeesPerDay * 3 * 2.5) / 60; // 2.5 mins per paper lead saved
  }, [attendeesPerDay]);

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

  // Map Carousel items
  const carouselItems = BOOTH_PACKAGES.map((card, index) => (
    <AppleCard key={card.title} card={card} index={index} />
  ));

  return (
    <section
      id="exhibitors"
      ref={sectionRef}
      className="relative w-full bg-[#121316] text-[#f4f1eb] overflow-hidden border-t border-[#30343a]/40 pt-16 sm:pt-24 pb-20 sm:pb-32"
    >
      {/* Background Architectural Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />
      <div className="absolute top-1/4 right-1/4 w-[40rem] h-[22rem] bg-[#c86142]/08 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* 1. Header Area: Eyebrow + Title + Paragraph */}
        <div ref={headerRef} className="flex flex-col items-center text-center max-w-4xl mx-auto mb-10 sm:mb-14">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1e2025]/90 border border-white/[0.08] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
            <FontAwesomeIcon icon={faStore} className="w-3.5 h-3.5 text-[#c86142]" />
            <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[#a19d95]">
              Exhibitor Enterprise OS • Turnkey Booth Infrastructure
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight font-display text-center leading-[1.16] text-[#f4f1eb]">
            Exhibitor Portal &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c86142] via-[#e27d5d] to-[#f4f1eb]">
              B2B Matchmaking Hub
            </span>
          </h2>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-[#a19d95] max-w-2xl leading-relaxed text-center font-normal">
            Turnkey booth spaces, dedicated 10Gbps fiber drops, scheduled freight dock logistics, and instant 1-tap CRM lead capture for 800+ exhibiting trade show brands.
          </p>

        </div>

        {/* 2. Apple Cards Carousel: 4 Flagship Exhibitor Booth Packages */}
        <div className="w-full mb-16 sm:mb-24">
          <Carousel items={carouselItems} />
        </div>

        {/* 3. Three High-Impact Wobble Cards for Exhibitor Infrastructure */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16 sm:mb-24">
          
          {/* Wobble Card 1: 1-Tap CRM Retrieval (Spans 2 cols on lg) */}
          <WobbleCard containerClassName="lg:col-span-2 bg-[#16181b]/70 min-h-[340px]">
            <div className="max-w-md">
              <div className="w-10 h-10 rounded-xl bg-[#c86142]/15 border border-[#c86142]/30 flex items-center justify-center text-[#c86142] mb-4">
                <FontAwesomeIcon icon={faQrcode} className="text-lg" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-display text-[#f4f1eb] mb-2">
                1-Tap Instant CRM Lead Capture Engine
              </h3>
              <p className="text-xs sm:text-sm text-[#a19d95] font-mono leading-relaxed mb-6">
                Tap attendee NFC badges to capture verified business credentials, record voice-to-text qualification notes, and trigger instant webhooks directly to Salesforce, HubSpot, and Marketo.
              </p>
              
              <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/[0.08] text-[#16a34a] font-semibold">
                  Sub-180ms Verification
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/[0.08] text-[#c86142] font-semibold">
                  Offline SQLite Cache
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/[0.08] text-[#f4f1eb] font-semibold">
                  Zero Paper Cards
                </span>
              </div>
            </div>
          </WobbleCard>

          {/* Wobble Card 2: Freight Loading Dock Logistics (Spans 1 col) */}
          <WobbleCard containerClassName="bg-[#16181b]/70 min-h-[340px]">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#16a34a]/15 border border-[#16a34a]/30 flex items-center justify-center text-[#16a34a] mb-4">
                <FontAwesomeIcon icon={faTruckRampBox} className="text-lg" />
              </div>
              <h3 className="text-xl font-bold font-display text-[#f4f1eb] mb-2">
                Loading Dock Logistics
              </h3>
              <p className="text-xs text-[#a19d95] font-mono leading-relaxed mb-6">
                Scheduled freight dock passes with automated bay assignment and 18-minute robotic truss assembly assistance.
              </p>

              <div className="space-y-2 text-xs font-mono text-[#d1cec7]">
                <div className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
                  <span>Loading Bay 01 & 02 Priority</span>
                </div>
                <div className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
                  <span>Direct Roll-in Freight Ramp</span>
                </div>
              </div>
            </div>
          </WobbleCard>

          {/* Wobble Card 3: Dual-Redundant Fiber & Power (Spans 3 cols) */}
          <WobbleCard containerClassName="lg:col-span-3 bg-[#16181b]/70 min-h-[220px]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-[#0ea5e9] mb-2">
                  <FontAwesomeIcon icon={faBolt} />
                  <span>99.999% SLA UPTIME GUARANTEE</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold font-display text-[#f4f1eb] mb-2">
                  Dual-Redundant 10Gbps Fiber & 3-Phase Industrial Power
                </h3>
                <p className="text-xs sm:text-sm text-[#a19d95] font-mono leading-relaxed">
                  Every inline and island booth receives dedicated multi-gigabit drops, isolated VLAN security, and continuous battery-backed UPS circuits to prevent demonstration outages.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
                <div className="p-3 rounded-xl bg-black/40 border border-white/[0.08] text-center">
                  <div className="text-base font-bold font-mono text-[#16a34a]">10Gbps</div>
                  <div className="text-[10px] font-mono text-[#a19d95]">Symmetric Fiber</div>
                </div>
                <div className="p-3 rounded-xl bg-black/40 border border-white/[0.08] text-center">
                  <div className="text-base font-bold font-mono text-[#c86142]">480V / 3Φ</div>
                  <div className="text-[10px] font-mono text-[#a19d95]">Industrial Feed</div>
                </div>
                <div className="p-3 rounded-xl bg-black/40 border border-white/[0.08] text-center col-span-2 sm:col-span-1">
                  <div className="text-base font-bold font-mono text-[#f4f1eb]">0ms</div>
                  <div className="text-[10px] font-mono text-[#a19d95]">Failover Latency</div>
                </div>
              </div>
            </div>
          </WobbleCard>

        </div>

        {/* 4. Interactive Lead ROI & Revenue Pipeline Calculator */}
        <div className="p-6 sm:p-10 rounded-3xl bg-[#16181b]/80 border border-white/[0.08] shadow-2xl backdrop-blur-2xl">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/[0.08]">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#c86142]/15 border border-[#c86142]/30 flex items-center justify-center text-[#c86142] text-xl">
                <FontAwesomeIcon icon={faCalculator} />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold font-display text-[#f4f1eb]">
                  Exhibitor Lead Pipeline & ROI Calculator
                </h3>
                <p className="text-xs text-[#a19d95] font-mono mt-0.5">
                  Calculate expected pipeline generation and hours saved with 1-tap badge retrieval.
                </p>
              </div>
            </div>

            <a
              href="#floorplan"
              className="px-5 py-2.5 rounded-full bg-[#c86142] hover:bg-[#d87253] text-white text-xs font-mono font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#c86142]/30 shrink-0 w-full md:w-auto"
            >
              <span>Book Your Booth Now</span>
              <FontAwesomeIcon icon={faArrowRight} />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-8">
            
            {/* Left Controls: Sliders */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Slider 1: Attendees Scanned Per Day */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-[#a19d95]">Attendees Scanned Per Day:</span>
                  <span className="text-[#f4f1eb] font-bold">{attendeesPerDay} Attendees / day</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="600"
                  step="25"
                  value={attendeesPerDay}
                  onChange={(e) => setAttendeesPerDay(Number(e.target.value))}
                  className="w-full accent-[#c86142] bg-white/[0.1] h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Slider 2: Lead Qualification Rate */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-[#a19d95]">Lead Qualification Rate (%):</span>
                  <span className="text-[#16a34a] font-bold">{conversionRate}% Qualified</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="80"
                  step="5"
                  value={conversionRate}
                  onChange={(e) => setConversionRate(Number(e.target.value))}
                  className="w-full accent-[#16a34a] bg-white/[0.1] h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Slider 3: Average ACV / Deal Size */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-[#a19d95]">Average Deal Size (ACV):</span>
                  <span className="text-[#c86142] font-bold">${avgDealValue.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="2000"
                  max="50000"
                  step="1000"
                  value={avgDealValue}
                  onChange={(e) => setAvgDealValue(Number(e.target.value))}
                  className="w-full accent-[#c86142] bg-white/[0.1] h-1.5 rounded-lg cursor-pointer"
                />
              </div>

            </div>

            {/* Right Results Dashboard */}
            <div className="p-6 rounded-2xl bg-[#0e0f12] border border-white/[0.08] flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono uppercase text-[#a19d95] mb-1">
                  Projected 3-Day Expo Pipeline
                </div>
                <div className="text-3xl sm:text-4xl font-bold font-mono text-[#f4f1eb] tracking-tight">
                  ${pipelineGenerated.toLocaleString()}
                </div>
                <div className="text-xs text-[#16a34a] font-mono mt-1 font-semibold flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faChartLine} />
                  <span>{totalLeads} Qualified Enterprise Leads</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.08] mt-6 text-xs font-mono text-[#a19d95]">
                <div>Time saved over paper business cards:</div>
                <div className="text-base font-bold text-[#c86142] mt-0.5">
                  ~{hoursSaved.toFixed(1)} Hours
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
