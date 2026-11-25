import React, { useRef, useState, useEffect } from 'react';
import { InfiniteSlider } from '@/components/motion-primitives/infinite-slider';
import KineticGrid from '@/components/originkit/ui/kineticgrid';
import { Cover } from '@/components/ui/cover';
import { TypewriterEffect } from '@/components/ui/typewriter-effect';
import { WobbleCard } from '@/components/ui/wobble-card';
import { FollowerPointerCard } from '@/components/ui/following-pointer';
import { AnimatedNumber } from '@/components/core/animated-number';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBuildingColumns,
  faLandmark,
  faCity,
  faGlobe,
  faLayerGroup,
  faCircleCheck,
  faQrcode,
  faBolt,
  faShieldHalved,
  faFingerprint,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function TelemetryAndPartnersSection() {
  const sectionRef = useRef(null);
  const marqueeRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef(null);

  const [scrollTriggerKey, setScrollTriggerKey] = useState(0);
  const [isSectionActive, setIsSectionActive] = useState(false);

  const venues = [
    { name: 'Dubai World Trade Centre', location: 'Dubai, UAE', icon: faBuildingColumns },
    { name: 'ExCeL London', location: 'London, UK', icon: faLandmark },
    { name: 'Javits Center New York', location: 'New York, USA', icon: faCity },
    { name: 'Messe Frankfurt', location: 'Frankfurt, Germany', icon: faBuildingColumns },
    { name: 'Singapore EXPO', location: 'Changi, Singapore', icon: faLandmark },
    { name: 'Paris Expo Porte de Versailles', location: 'Paris, France', icon: faCity },
    { name: 'Tokyo Big Sight', location: 'Tokyo, Japan', icon: faBuildingColumns },
    { name: 'Fira Barcelona', location: 'Barcelona, Spain', icon: faLandmark },
    { name: 'Koelnmesse', location: 'Cologne, Germany', icon: faCity },
    { name: 'Sands Expo & Convention', location: 'Marina Bay, Singapore', icon: faBuildingColumns },
  ];

  const typewriterWords = [
    { text: "Architected" },
    { text: "for" },
    { text: "high-volume" },
    { text: "trade" },
    { text: "shows," },
    { text: "where" },
    { text: "booth" },
    { text: "conflicts" },
    { text: "are", className: "text-brand-deep" },
    { text: "strictly", className: "text-brand-deep font-semibold" },
    { text: "zero.", className: "text-brand-deep font-bold" },
  ];

  // GSAP ScrollTrigger Integration: Animate when entering Section 2, and re-trigger on entry
  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 78%",
        end: "bottom 15%",
        onEnter: () => {
          setIsSectionActive(true);
          setScrollTriggerKey((prev) => prev + 1);

          if (marqueeRef.current) {
            gsap.fromTo(
              marqueeRef.current,
              { opacity: 0, y: 30 },
              { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }
            );
          }

          if (headerRef.current) {
            gsap.fromTo(
              headerRef.current,
              { opacity: 0, y: 35 },
              { opacity: 1, y: 0, duration: 0.9, delay: 0.1, ease: "power3.out" }
            );
          }

          if (cardsRef.current) {
            gsap.fromTo(
              cardsRef.current.children,
              { opacity: 0, y: 45, scale: 0.96 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.8,
                stagger: 0.15,
                delay: 0.25,
                ease: "back.out(1.2)",
              }
            );
          }
        },
        onEnterBack: () => {
          // Re-trigger animations when user scrolls back down into Section 2
          setIsSectionActive(true);
          setScrollTriggerKey((prev) => prev + 1);
        },
        onLeaveBack: () => {
          // Reset so scrolling back down triggers the animation again
          setIsSectionActive(false);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="telemetry"
      ref={sectionRef}
      className="relative w-full bg-app overflow-hidden border-t border-subtle/40 pt-16 sm:pt-24 pb-24 sm:pb-32"
    >
      {/* Originkit Kinetic Grid Background (Terracotta dots & grid tension physics, 0 trail) */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-85">
        <KineticGrid
          background="transparent"
          dotColor="var(--color-primary)"
          lineColor="var(--color-primary-deep)"
          trailColor="var(--color-primary)"
          spacing={42}
          radius={260}
          strength={4.8}
          trail={false}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
      </div>

      {/* Soft Ambient Radial Vignette so text & cards remain crisp and readable */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-app/50 to-app/90 pointer-events-none z-[1]" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* 1. Global Venues Infinite Marquee (Slows smoothly on Hover) */}
        <div ref={marqueeRef} className="w-full mb-14 sm:mb-20">
          <div className="text-center mb-6">
            <span className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.25em] text-ink-secondary">
              Trusted by Premier International Expo Centers & Trade Authorities
            </span>
          </div>

          <div className="relative w-full overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-r from-app to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-l from-app to-transparent z-10 pointer-events-none" />

            <InfiniteSlider gap={20} speed={45} speedOnHover={15} className="py-2">
              {venues.map((venue, idx) => (
                <div
                  key={idx}
                  className="group inline-flex items-center gap-3.5 px-5 py-3 rounded-xl bg-sidebar/50 hover:bg-surface/70 backdrop-blur-2xl border border-subtle/75 hover:border-brand/60 shadow-[0_8px_30px_rgb(var(--rgb-text-primary)/0.09),inset_0_1px_0_0_rgba(255,255,255,0.75)] transition-all duration-300 cursor-pointer select-none shrink-0"
                >
                  <div className="w-8 h-8 rounded-lg bg-surface/60 border border-subtle/75 flex items-center justify-center text-brand-deep group-hover:scale-105 transition-transform backdrop-blur-md">
                    <FontAwesomeIcon icon={venue.icon} className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs sm:text-sm font-semibold text-ink-primary tracking-tight group-hover:text-ink-primary transition-colors">
                      {venue.name}
                    </span>
                    <span className="text-[10px] text-ink-secondary font-mono -mt-0.5">
                      {venue.location}
                    </span>
                  </div>
                </div>
              ))}
            </InfiniteSlider>
          </div>
        </div>

        {/* 2. Section Header: Eyebrow + Aceternity Cover + Typewriter Paragraph */}
        <div ref={headerRef} className="flex flex-col items-center text-center max-w-4xl mx-auto mb-12 sm:mb-16">
          {/* Eyebrow Status Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface/90 border border-subtle backdrop-blur-md mb-6 shadow-lg shadow-ink-primary/10">
            <FontAwesomeIcon icon={faBolt} className="w-3 h-3 text-brand-deep" />
            <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-ink-secondary">
              High-Concurrency Telemetry
            </span>
          </div>

          {/* Section Heading with Aceternity Cover Component */}
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ink-primary text-center font-display leading-[1.15] max-w-4xl px-2">
            Enterprise Scale for Global Expos at{' '}
            <Cover className="text-ink-primary">
              Warp Speed
            </Cover>
          </h2>

          {/* 3. Typewriter Effect Paragraph (Driven by GSAP ScrollTrigger with Zero Layout Shift) */}
          <div className="mt-6 max-w-3xl w-full mx-auto px-4 flex flex-col items-center">
            <TypewriterEffect
              key={`typewriter-${scrollTriggerKey}`}
              words={typewriterWords}
              triggerKey={scrollTriggerKey}
              active={isSectionActive}
              className="text-base sm:text-lg md:text-xl text-ink-primary font-normal leading-relaxed text-center"
              cursorClassName="bg-brand h-4 sm:h-5 md:h-6"
            />
            <p className="mt-2 text-xs sm:text-sm text-ink-secondary text-center max-w-2xl leading-relaxed">
              Eliminating booth allocation latency and conflict disputes across 32 international convention centers.
            </p>
          </div>
        </div>

        {/* 4. Aceternity Wobble Cards Bento Grid with Following Pointer */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 w-full max-w-6xl mx-auto px-2 sm:px-4"
        >
          {/* Card 1: 14,250+ Booths & 128 Global Expos (Span 2 cols on lg) */}
          <div className="col-span-1 lg:col-span-2">
            <FollowerPointerCard
              title={
                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
                  <span>Real-Time Floor Sync</span>
                </div>
              }
              className="h-full w-full"
            >
              <WobbleCard
                containerClassName="h-full bg-sidebar/55 min-h-[340px] sm:min-h-[320px] backdrop-blur-2xl border border-subtle/75 hover:border-brand/60 shadow-[0_12px_40px_rgb(var(--rgb-text-primary)/0.09),inset_0_1px_0_0_rgba(255,255,255,0.75)] transition-all duration-300"
                className="flex flex-col justify-between py-6 px-6 sm:px-8"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface/60 border border-subtle/75 backdrop-blur-md text-xs font-mono text-ink-secondary">
                      <FontAwesomeIcon icon={faGlobe} className="w-3.5 h-3.5 text-brand-deep" />
                      <span>Global Telemetry OS</span>
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2.5 py-0.5 rounded-full bg-brand/15 text-brand-deep border border-brand/30">
                      +28% YoY Surge
                    </span>
                  </div>

                  <div className="text-4xl sm:text-5xl font-bold font-display text-ink-primary tracking-tight flex items-baseline gap-1">
                    <AnimatedNumber key={`num-booths-${scrollTriggerKey}`} value={14250} />
                    <span className="text-brand-deep">+</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-ink-primary mt-1 font-display">
                    Verified Booths Reserved Across 128 Global Expos
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-secondary mt-2.5 leading-relaxed max-w-xl">
                    Instant self-service exhibitor allocation with zero human intervention delay. Powered by Socket.io room broadcasts and live 2D interactive canvas floor plans.
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-subtle/75 grid grid-cols-3 gap-3 text-[11px] font-mono">
                  <div className="bg-surface/40 backdrop-blur-md p-2.5 rounded-xl border border-subtle/75">
                    <span className="text-ink-secondary block text-[10px]">HOSTED EXPOS</span>
                    <span className="text-ink-primary font-bold text-xs sm:text-sm">128 Summits</span>
                  </div>
                  <div className="bg-surface/40 backdrop-blur-md p-2.5 rounded-xl border border-subtle/75">
                    <span className="text-ink-secondary block text-[10px]">COVERAGE</span>
                    <span className="text-ink-primary font-bold text-xs sm:text-sm">32 Countries</span>
                  </div>
                  <div className="bg-surface/40 backdrop-blur-md p-2.5 rounded-xl border border-subtle/75">
                    <span className="text-ink-secondary block text-[10px]">SOCKET LATENCY</span>
                    <span className="text-brand-deep font-bold text-xs sm:text-sm">&lt; 18ms Ping</span>
                  </div>
                </div>
              </WobbleCard>
            </FollowerPointerCard>
          </div>

          {/* Card 2: Zero Double-Booking Guarantee (Span 1 col on lg) */}
          <div className="col-span-1">
            <FollowerPointerCard
              title={
                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <span className="w-2 h-2 rounded-full bg-status-available animate-ping" />
                  <span>100% ACID Mutex</span>
                </div>
              }
              className="h-full w-full"
            >
              <WobbleCard
                containerClassName="h-full bg-sidebar/55 min-h-[340px] sm:min-h-[320px] backdrop-blur-2xl border border-subtle/75 hover:border-status-available/60 shadow-[0_12px_40px_rgb(var(--rgb-text-primary)/0.09),inset_0_1px_0_0_rgba(255,255,255,0.75)] transition-all duration-300"
                className="flex flex-col justify-between py-6 px-6 sm:px-8"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-surface/60 border border-subtle/75 backdrop-blur-md flex items-center justify-center text-brand-deep">
                      <FontAwesomeIcon icon={faCircleCheck} className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2.5 py-0.5 rounded-full bg-status-available/15 text-brand-deep border border-status-available/30">
                      ACID Lock
                    </span>
                  </div>

                  <div className="text-4xl sm:text-5xl font-bold font-display text-brand-deep tracking-tight flex items-baseline gap-1">
                    <AnimatedNumber key={`num-zero-${scrollTriggerKey}`} value={0} />
                    <span className="text-xs font-mono text-ink-secondary uppercase tracking-wider ml-1">Conflicts</span>
                  </div>
                  <h3 className="text-lg font-bold text-ink-primary mt-1 font-display">
                    Zero Double-Booking Incidents
                  </h3>
                  <p className="text-xs text-ink-secondary mt-2 leading-relaxed">
                    Distributed Redis locks combined with MongoDB session transactions guarantee zero race conditions when thousands of exhibitors book simultaneously.
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-subtle/75 flex items-center justify-between text-xs font-mono">
                  <span className="text-ink-secondary">Lock Engine</span>
                  <span className="text-brand-deep font-semibold">100% Guaranteed</span>
                </div>
              </WobbleCard>
            </FollowerPointerCard>
          </div>

          {/* Card 3: 480K+ Digital QR Passes (Full Width Span 3 cols on lg) */}
          <div className="col-span-1 lg:col-span-3">
            <FollowerPointerCard
              title={
                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
                  <span>Sub-180ms Check-in</span>
                </div>
              }
              className="h-full w-full"
            >
              <WobbleCard
                containerClassName="h-full bg-sidebar/55 min-h-[300px] lg:min-h-[320px] backdrop-blur-2xl border border-subtle/75 hover:border-brand/60 shadow-[0_12px_40px_rgb(var(--rgb-text-primary)/0.09),inset_0_1px_0_0_rgba(255,255,255,0.75)] transition-all duration-300"
                className="py-6 px-6 sm:px-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  
                  {/* Left Column: Stat Details */}
                  <div className="lg:col-span-7">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface/60 border border-subtle/75 backdrop-blur-md text-xs font-mono text-ink-secondary mb-3">
                      <FontAwesomeIcon icon={faQrcode} className="w-3.5 h-3.5 text-brand-deep" />
                      <span>Cryptographic Gatekeeper Validation</span>
                    </div>

                    <div className="text-4xl sm:text-5xl font-bold font-display text-ink-primary tracking-tight flex items-baseline gap-1">
                      <AnimatedNumber key={`num-passes-${scrollTriggerKey}`} value={480000} />
                      <span className="text-brand-deep">+</span>
                    </div>
                    <h3 className="text-lg sm:text-2xl font-bold text-ink-primary mt-1 font-display">
                      Digital QR Passes Scanned with Sub-200ms Telemetry
                    </h3>
                    <p className="text-xs sm:text-sm text-ink-secondary mt-2.5 leading-relaxed max-w-xl">
                      High-throughput gatekeeper mobile scanner eliminates counterfeit tickets, unauthorized pass sharing, and entryway congestion for 50,000+ attendee summits.
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-mono text-ink-secondary">
                      <span className="inline-flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faShieldHalved} className="text-brand-deep" />
                        HMAC-SHA256 Encrypted
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faFingerprint} className="text-brand-deep" />
                        Anti-Passback Protected
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faBolt} className="text-bronze-ink" />
                        &lt; 180ms Verification Speed
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Interactive Digital Pass Preview Widget */}
                  <div className="lg:col-span-5 flex justify-center lg:justify-end">
                    <div className="w-full max-w-xs p-4 rounded-xl bg-surface/55 backdrop-blur-2xl border border-subtle shadow-2xl shadow-ink-primary/10 relative overflow-hidden group/badge">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-brand/10 rounded-full blur-xl pointer-events-none" />
                      
                      <div className="flex items-center justify-between pb-3 border-b border-subtle/75">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-md bg-sidebar/80 border border-subtle/75 backdrop-blur-md flex items-center justify-center text-brand-deep text-[10px] font-bold font-mono">
                            ES
                          </div>
                          <span className="text-xs font-bold text-ink-primary font-display">VIP ACCESS PASS</span>
                        </div>
                        <span className="flex items-center gap-1 text-[9px] font-mono text-brand-deep bg-status-available/15 px-2 py-0.5 rounded-full border border-status-available/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-status-available animate-ping" />
                          VERIFIED
                        </span>
                      </div>

                      <div className="py-3 flex items-center gap-3.5">
                        <div className="w-16 h-16 rounded-lg bg-app/80 backdrop-blur-md border border-subtle/75 flex items-center justify-center text-ink-primary p-1.5 shrink-0 group-hover/badge:border-brand transition-colors">
                          <FontAwesomeIcon icon={faQrcode} className="w-11 h-11 text-ink-primary" />
                        </div>
                        <div className="flex flex-col text-left font-mono">
                          <span className="text-[10px] text-ink-secondary">PASS NUMBER</span>
                          <span className="text-xs font-bold text-ink-primary">#ES-2026-9041</span>
                          <span className="text-[10px] text-ink-secondary mt-1">HALL ENTRY</span>
                          <span className="text-[11px] font-medium text-brand-deep">Hall 4 • Keynote VIP</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-subtle/75 flex items-center justify-between text-[9px] font-mono text-ink-secondary">
                        <span>SCAN LATENCY</span>
                        <span className="text-brand-deep font-bold">142ms • CLEARED</span>
                      </div>
                    </div>
                  </div>

                </div>
              </WobbleCard>
            </FollowerPointerCard>
          </div>

        </div>

      </div>
    </section>
  );
}
