import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { InfiniteSlider } from '@/components/motion-primitives/infinite-slider';
import KineticGrid from '@/components/originkit/ui/kineticgrid';
import { Cover } from '@/components/ui/cover';
import { TypewriterEffect } from '@/components/ui/typewriter-effect';
import { WobbleCard } from '@/components/ui/wobble-card';
import { FollowerPointerCard } from '@/components/ui/following-pointer';
import { LiquidGlass } from '@/components/ui/liquid-glass';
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
    { text: "are", className: "text-[#c86142]" },
    { text: "strictly", className: "text-[#c86142] font-semibold" },
    { text: "zero.", className: "text-[#c86142] font-bold" },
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
      className="relative w-full bg-[#141517] overflow-hidden border-t border-[#30343a]/40 pt-16 sm:pt-24 pb-24 sm:pb-32"
    >
      {/* Originkit Kinetic Grid Background (Terracotta dots & grid tension physics, 0 trail) */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-85">
        <KineticGrid
          background="transparent"
          dotColor="#c86142"
          lineColor="#8c3b24"
          trailColor="#c86142"
          spacing={42}
          radius={260}
          strength={4.8}
          trail={false}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
      </div>

      {/* Soft Ambient Radial Vignette so text & cards remain crisp and readable */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#141517]/50 to-[#141517]/90 pointer-events-none z-[1]" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* 1. Global Venues Infinite Marquee (Slows smoothly on Hover) */}
        <div ref={marqueeRef} className="w-full mb-14 sm:mb-20">
          <div className="text-center mb-6">
            <span className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#a19d95]">
              Trusted by Premier International Expo Centers & Trade Authorities
            </span>
          </div>

          <div className="relative w-full overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-r from-[#141517] to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-l from-[#141517] to-transparent z-10 pointer-events-none" />

            <InfiniteSlider gap={20} speed={45} speedOnHover={15} className="py-2">
              {venues.map((venue, idx) => (
                <div
                  key={idx}
                  className="group inline-flex items-center gap-3.5 px-5 py-3 rounded-xl bg-[#16181b]/50 hover:bg-[#1f2227]/70 backdrop-blur-2xl border border-white/[0.08] hover:border-[#c86142]/60 shadow-[0_8px_30px_rgba(0,0,0,0.45),inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all duration-300 cursor-pointer select-none shrink-0"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#222428]/60 border border-white/[0.08] flex items-center justify-center text-[#c86142] group-hover:scale-105 transition-transform backdrop-blur-md">
                    <FontAwesomeIcon icon={venue.icon} className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs sm:text-sm font-semibold text-[#f4f1eb] tracking-tight group-hover:text-white transition-colors">
                      {venue.name}
                    </span>
                    <span className="text-[10px] text-[#a19d95] font-mono -mt-0.5">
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
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#222428]/90 border border-[#30343a] backdrop-blur-md mb-6 shadow-lg shadow-black/40">
            <FontAwesomeIcon icon={faBolt} className="w-3 h-3 text-[#c86142]" />
            <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[#a19d95]">
              High-Concurrency Telemetry
            </span>
          </div>

          {/* Section Heading with Aceternity Cover Component */}
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#f4f1eb] text-center font-display leading-[1.15] max-w-4xl px-2">
            Enterprise Scale for Global Expos at{' '}
            <Cover className="text-[#f4f1eb]">
              Warp Speed
            </Cover>
          </h2>

          {/* 3. Typewriter Effect Paragraph (Driven by GSAP ScrollTrigger) */}
          <div className="mt-6 max-w-3xl mx-auto px-4 flex flex-col items-center">
            <TypewriterEffect
              key={`typewriter-${scrollTriggerKey}`}
              words={typewriterWords}
              triggerKey={scrollTriggerKey}
              active={isSectionActive}
              className="text-base sm:text-lg md:text-xl text-[#f4f1eb] font-normal leading-relaxed text-center"
              cursorClassName="bg-[#c86142] h-4 sm:h-5 md:h-6"
            />
            <p className="mt-2 text-xs sm:text-sm text-[#a19d95] text-center max-w-2xl leading-relaxed">
              Eliminating booth allocation latency and conflict disputes across 32 international convention centers.
            </p>
          </div>
        </div>

        {/* 3.5 Aceternity Liquid Glass Refraction Lens ("The Circle" from demo - draggable to bend light) */}
        <motion.div
          drag
          dragConstraints={sectionRef}
          dragElastic={0.08}
          whileHover={{ scale: 1.05 }}
          whileDrag={{ scale: 1.1 }}
          className="absolute z-30 cursor-grab active:cursor-grabbing touch-none select-none hidden lg:block"
          style={{
            width: 190,
            height: 190,
            top: '32%',
            right: '6%',
          }}
          title="Drag this Liquid Glass circle to refract the text and Kinetic Grid!"
        >
          <LiquidGlass
            radius={95}
            scale={48}
            aberration={14}
            bevelDepth={37}
            frost={0.4}
            tint={0.12}
            className="w-full h-full rounded-full shadow-[0_16px_48px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.4)] border border-white/20 flex flex-col items-center justify-center p-3 pointer-events-auto"
          >
            <div className="flex flex-col items-center pointer-events-none select-none text-center">
              <span className="w-2 h-2 rounded-full bg-[#c86142] animate-ping mb-1.5" />
              <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-[#f4f1eb]">
                Liquid Glass
              </span>
              <span className="text-[9px] font-mono text-[#a19d95]">
                Drag to Refract
              </span>
            </div>
          </LiquidGlass>
        </motion.div>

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
                  <span className="w-2 h-2 rounded-full bg-[#c86142] animate-pulse" />
                  <span>Real-Time Floor Sync</span>
                </div>
              }
              className="h-full w-full"
            >
              <WobbleCard
                containerClassName="h-full bg-[#16181b]/55 min-h-[340px] sm:min-h-[320px] backdrop-blur-2xl border border-white/[0.08] hover:border-[#c86142]/60 shadow-[0_12px_40px_rgba(0,0,0,0.55),inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all duration-300"
                className="flex flex-col justify-between py-6 px-6 sm:px-8"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#222428]/60 border border-white/[0.08] backdrop-blur-md text-xs font-mono text-[#a19d95]">
                      <FontAwesomeIcon icon={faGlobe} className="w-3.5 h-3.5 text-[#c86142]" />
                      <span>Global Telemetry OS</span>
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2.5 py-0.5 rounded-full bg-[#c86142]/15 text-[#c86142] border border-[#c86142]/30">
                      +28% YoY Surge
                    </span>
                  </div>

                  <div className="text-4xl sm:text-5xl font-bold font-display text-[#f4f1eb] tracking-tight flex items-baseline gap-1">
                    <AnimatedNumber key={`num-booths-${scrollTriggerKey}`} value={14250} />
                    <span className="text-[#c86142]">+</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#f4f1eb] mt-1 font-display">
                    Verified Booths Reserved Across 128 Global Expos
                  </h3>
                  <p className="text-xs sm:text-sm text-[#a19d95] mt-2.5 leading-relaxed max-w-xl">
                    Instant self-service exhibitor allocation with zero human intervention delay. Powered by Socket.io room broadcasts and live 2D interactive canvas floor plans.
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/[0.08] grid grid-cols-3 gap-3 text-[11px] font-mono">
                  <div className="bg-[#1f2227]/40 backdrop-blur-md p-2.5 rounded-xl border border-white/[0.06]">
                    <span className="text-[#a19d95] block text-[10px]">HOSTED EXPOS</span>
                    <span className="text-[#f4f1eb] font-bold text-xs sm:text-sm">128 Summits</span>
                  </div>
                  <div className="bg-[#1f2227]/40 backdrop-blur-md p-2.5 rounded-xl border border-white/[0.06]">
                    <span className="text-[#a19d95] block text-[10px]">COVERAGE</span>
                    <span className="text-[#f4f1eb] font-bold text-xs sm:text-sm">32 Countries</span>
                  </div>
                  <div className="bg-[#1f2227]/40 backdrop-blur-md p-2.5 rounded-xl border border-white/[0.06]">
                    <span className="text-[#a19d95] block text-[10px]">SOCKET LATENCY</span>
                    <span className="text-[#16a34a] font-bold text-xs sm:text-sm">&lt; 18ms Ping</span>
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
                  <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-ping" />
                  <span>100% ACID Mutex</span>
                </div>
              }
              className="h-full w-full"
            >
              <WobbleCard
                containerClassName="h-full bg-[#16181b]/55 min-h-[340px] sm:min-h-[320px] backdrop-blur-2xl border border-white/[0.08] hover:border-[#16a34a]/60 shadow-[0_12px_40px_rgba(0,0,0,0.55),inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all duration-300"
                className="flex flex-col justify-between py-6 px-6 sm:px-8"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#222428]/60 border border-white/[0.08] backdrop-blur-md flex items-center justify-center text-[#16a34a]">
                      <FontAwesomeIcon icon={faCircleCheck} className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2.5 py-0.5 rounded-full bg-[#16a34a]/15 text-[#16a34a] border border-[#16a34a]/30">
                      ACID Lock
                    </span>
                  </div>

                  <div className="text-4xl sm:text-5xl font-bold font-display text-[#16a34a] tracking-tight flex items-baseline gap-1">
                    <AnimatedNumber key={`num-zero-${scrollTriggerKey}`} value={0} />
                    <span className="text-xs font-mono text-[#a19d95] uppercase tracking-wider ml-1">Conflicts</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#f4f1eb] mt-1 font-display">
                    Zero Double-Booking Incidents
                  </h3>
                  <p className="text-xs text-[#a19d95] mt-2 leading-relaxed">
                    Distributed Redis locks combined with MongoDB session transactions guarantee zero race conditions when thousands of exhibitors book simultaneously.
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono">
                  <span className="text-[#a19d95]">Lock Engine</span>
                  <span className="text-[#16a34a] font-semibold">100% Guaranteed</span>
                </div>
              </WobbleCard>
            </FollowerPointerCard>
          </div>

          {/* Card 3: 480K+ Digital QR Passes (Full Width Span 3 cols on lg) */}
          <div className="col-span-1 lg:col-span-3">
            <FollowerPointerCard
              title={
                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <span className="w-2 h-2 rounded-full bg-[#c86142] animate-pulse" />
                  <span>Sub-180ms Check-in</span>
                </div>
              }
              className="h-full w-full"
            >
              <WobbleCard
                containerClassName="h-full bg-[#16181b]/55 min-h-[300px] lg:min-h-[320px] backdrop-blur-2xl border border-white/[0.08] hover:border-[#c86142]/60 shadow-[0_12px_40px_rgba(0,0,0,0.55),inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all duration-300"
                className="py-6 px-6 sm:px-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  
                  {/* Left Column: Stat Details */}
                  <div className="lg:col-span-7">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#222428]/60 border border-white/[0.08] backdrop-blur-md text-xs font-mono text-[#a19d95] mb-3">
                      <FontAwesomeIcon icon={faQrcode} className="w-3.5 h-3.5 text-[#c86142]" />
                      <span>Cryptographic Gatekeeper Validation</span>
                    </div>

                    <div className="text-4xl sm:text-5xl font-bold font-display text-[#f4f1eb] tracking-tight flex items-baseline gap-1">
                      <AnimatedNumber key={`num-passes-${scrollTriggerKey}`} value={480000} />
                      <span className="text-[#c86142]">+</span>
                    </div>
                    <h3 className="text-lg sm:text-2xl font-bold text-[#f4f1eb] mt-1 font-display">
                      Digital QR Passes Scanned with Sub-200ms Telemetry
                    </h3>
                    <p className="text-xs sm:text-sm text-[#a19d95] mt-2.5 leading-relaxed max-w-xl">
                      High-throughput gatekeeper mobile scanner eliminates counterfeit tickets, unauthorized pass sharing, and entryway congestion for 50,000+ attendee summits.
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-mono text-[#a19d95]">
                      <span className="inline-flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faShieldHalved} className="text-[#16a34a]" />
                        HMAC-SHA256 Encrypted
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faFingerprint} className="text-[#c86142]" />
                        Anti-Passback Protected
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faBolt} className="text-[#d87253]" />
                        &lt; 180ms Verification Speed
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Interactive Digital Pass Preview Widget */}
                  <div className="lg:col-span-5 flex justify-center lg:justify-end">
                    <div className="w-full max-w-xs p-4 rounded-xl bg-[#1f2227]/55 backdrop-blur-2xl border border-white/[0.1] shadow-2xl shadow-black/80 relative overflow-hidden group/badge">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-[#c86142]/10 rounded-full blur-xl pointer-events-none" />
                      
                      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-md bg-[#16181b]/80 border border-white/[0.08] backdrop-blur-md flex items-center justify-center text-[#c86142] text-[10px] font-bold font-mono">
                            ES
                          </div>
                          <span className="text-xs font-bold text-[#f4f1eb] font-display">VIP ACCESS PASS</span>
                        </div>
                        <span className="flex items-center gap-1 text-[9px] font-mono text-[#16a34a] bg-[#16a34a]/15 px-2 py-0.5 rounded-full border border-[#16a34a]/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-ping" />
                          VERIFIED
                        </span>
                      </div>

                      <div className="py-3 flex items-center gap-3.5">
                        <div className="w-16 h-16 rounded-lg bg-[#141517]/80 backdrop-blur-md border border-white/[0.08] flex items-center justify-center text-[#f4f1eb] p-1.5 shrink-0 group-hover/badge:border-[#c86142] transition-colors">
                          <FontAwesomeIcon icon={faQrcode} className="w-11 h-11 text-[#f4f1eb]" />
                        </div>
                        <div className="flex flex-col text-left font-mono">
                          <span className="text-[10px] text-[#a19d95]">PASS NUMBER</span>
                          <span className="text-xs font-bold text-[#f4f1eb]">#ES-2026-9041</span>
                          <span className="text-[10px] text-[#a19d95] mt-1">HALL ENTRY</span>
                          <span className="text-[11px] font-medium text-[#c86142]">Hall 4 • Keynote VIP</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-[9px] font-mono text-[#a19d95]">
                        <span>SCAN LATENCY</span>
                        <span className="text-[#16a34a] font-bold">142ms • CLEARED</span>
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
