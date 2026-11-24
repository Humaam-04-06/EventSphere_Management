import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import TelemetryAndPartnersSection from '../components/sections/TelemetryAndPartnersSection';
import FloorPlanSection from '../components/sections/FloorPlanSection';
import PassportsAndBadgesSection from '../components/sections/PassportsAndBadgesSection';
import ConferenceAgendaSection from '../components/sections/ConferenceAgendaSection';
import ExhibitorHubSection from '../components/sections/ExhibitorHubSection';
import OrganizerCommandCenterSection from '../components/sections/OrganizerCommandCenterSection';
import PricingAndFaqSection from '../components/sections/PricingAndFaqSection';
import ShowcaseAndCtaSection from '../components/sections/ShowcaseAndCtaSection';
import FooterSection from '../components/sections/FooterSection';
import HeroSectionSkeleton from '../components/skeletons/HeroSectionSkeleton';
import TelemetrySectionSkeleton from '../components/skeletons/TelemetrySectionSkeleton';
import FloorPlanSectionSkeleton from '../components/skeletons/FloorPlanSectionSkeleton';
import PassportsSectionSkeleton from '../components/skeletons/PassportsSectionSkeleton';
import AgendaSectionSkeleton from '../components/skeletons/AgendaSectionSkeleton';
import ExhibitorHubSectionSkeleton from '../components/skeletons/ExhibitorHubSectionSkeleton';
import OrganizerCommandSectionSkeleton from '../components/skeletons/OrganizerCommandSectionSkeleton';
import PricingSectionSkeleton from '../components/skeletons/PricingSectionSkeleton';
import { BackgroundCubesGrid } from '../components/ui/background-cubes-grid';
import { LayoutTextFlip } from '../components/ui/layout-text-flip';
import { PointerHighlight } from '../components/ui/pointer-highlight';
import VenomButton from '../components/originkit/ui/venom-button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendarDays,
  faLayerGroup,
  faCircleCheck,
  faShieldHalved,
  faArrowRight,
  faWifi,
  faCompass,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { cn } from '../lib/utils';

export default function HomePage() {
  // Skeleton Loading State: Initial simulated loading so skeleton appears on reload/slow speed
  const [isLoading, setIsLoading] = useState(true);

  const heroRef = useRef(null);
  const heroEyebrowRef = useRef(null);
  const heroTitleRef = useRef(null);
  const heroSubtitleRef = useRef(null);
  const heroCtaRef = useRef(null);
  const heroBadgesRef = useRef(null);

  // Realistic initial load delay so skeleton screen displays when network is slow
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 700);
    return () => clearTimeout(timer);
  }, []);

  // GSAP Entrance Timeline for the Hero Section when loaded
  useEffect(() => {
    if (isLoading || !heroRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        heroEyebrowRef.current,
        { y: 25, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6 }
      )
        .fromTo(
          heroTitleRef.current,
          { y: 35, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8 },
          '-=0.3'
        )
        .fromTo(
          heroSubtitleRef.current,
          { y: 25, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          '-=0.4'
        )
        .fromTo(
          heroCtaRef.current,
          { y: 30, opacity: 0, scale: 0.96 },
          { y: 0, opacity: 1, scale: 1, duration: 0.7 },
          '-=0.3'
        )
        .fromTo(
          heroBadgesRef.current?.children || [],
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.1 },
          '-=0.3'
        );
    }, heroRef);

    return () => ctx.revert();
  }, [isLoading]);

  return (
    <div className="relative w-full">
      {/* Network Simulator Toggle (Allows toggling skeleton screen anytime to verify slow net) */}
      <div className="fixed bottom-20 sm:bottom-6 right-3 sm:right-6 z-50">
        <button
          onClick={() => setIsLoading((prev) => !prev)}
          className="group flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1c1e22]/95 hover:bg-[#222428] border border-[#30343a] hover:border-[#c86142] text-[11px] font-mono text-[#a19d95] hover:text-[#f4f1eb] shadow-xl shadow-black/60 transition-all cursor-pointer backdrop-blur-md"
          title="Toggle slow network skeleton screen simulation"
        >
          <FontAwesomeIcon
            icon={faWifi}
            className={cn("w-3 h-3", isLoading ? "text-[#c86142] animate-pulse" : "text-[#16a34a]")}
          />
          <span className="hidden xs:inline">
            {isLoading ? "Slow 3G Simulation" : "Fast Connection"}
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#2b2e34] text-[#c86142] font-semibold">
            {isLoading ? "Skeleton ON" : "Test Skeleton"}
          </span>
        </button>
      </div>

      {isLoading ? (
        /* SKELETON SCREENS WHEN LOADING / SLOW NETWORK */
        <div className="w-full">
          <HeroSectionSkeleton />
          <TelemetrySectionSkeleton />
          <FloorPlanSectionSkeleton />
          <PassportsSectionSkeleton />
          <AgendaSectionSkeleton />
          <ExhibitorHubSectionSkeleton />
          <OrganizerCommandSectionSkeleton />
          <PricingSectionSkeleton />
        </div>
      ) : (
        /* LIVE APP SECTIONS WITH GSAP & INTERACTIVE PARTICLES */
        <>
          {/* 1. Full-Screen Responsive Hero Section */}
          <section
            id="home"
            ref={heroRef}
            className="relative w-full min-h-screen flex items-center justify-center overflow-hidden py-24 sm:py-0 px-3 sm:px-6"
          >
            {/* Aceternity 3D Perspective Cubes Grid (Half-size boxes, darkened terracotta wave, soothing ember glow) */}
            <BackgroundCubesGrid
              variant="perspective"
              cubeSize={0.36}
              gridSize={76}
              gap={0.04}
              backgroundColor="#141517"
              baseColor="#1c1e22"
              waveColor="#8c3b24"
              glow={0.25}
              amplitude={0.38}
              tilt={0.65}
              idleRipples={true}
              className="z-0"
            />

            {/* Soft Radial Ambient Vignette for visual depth */}
            <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#141517]/40 to-[#141517] pointer-events-none z-10" />

            {/* Hero Content (Centered, 100% responsive on all screen sizes) */}
            <div className="relative z-20 max-w-5xl mx-auto text-center flex flex-col items-center w-full px-2 sm:px-4">
              {/* Eyebrow Status Pill */}
              <div
                ref={heroEyebrowRef}
                className="inline-flex items-center gap-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-[#222428]/85 border border-[#30343a] backdrop-blur-md mb-4 sm:mb-6 shadow-lg shadow-black/30 max-w-[92vw]"
              >
                <span className="inline-block w-2 h-2 rounded-full bg-[#16a34a] animate-pulse shrink-0" />
                <span className="text-[11px] sm:text-xs font-mono text-[#a19d95] truncate">
                  Real-Time Concurrency OS • Socket.io Engine Live
                </span>
              </div>

              {/* Main Headline with Aceternity Layout Text Flip */}
              <h1
                ref={heroTitleRef}
                className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-[#f4f1eb] font-display leading-[1.14] sm:leading-[1.1] max-w-5xl flex flex-col items-center justify-center gap-2 sm:gap-4 text-center px-1"
              >
                <span className="text-[#f4f1eb]">The Modern Operating System for</span>
                <LayoutTextFlip
                  words={[
                    "Global Expos",
                    "Trade Shows",
                    "B2B Summits",
                    "Industry Pavilions",
                  ]}
                  duration={2800}
                />
              </h1>

              {/* Subtitle with Aceternity Pointer Highlight */}
              <p
                ref={heroSubtitleRef}
                className="mt-4 sm:mt-6 text-sm sm:text-base md:text-lg lg:text-xl text-[#a19d95] max-w-3xl font-normal leading-relaxed text-center px-2 sm:px-4"
              >
                Unifying organizers, exhibitors, and attendees with interactive 2D floor plans,{' '}
                <PointerHighlight
                  rectangleClassName="border-[#c86142] bg-[#c86142]/15 rounded-md"
                  pointerClassName="text-[#c86142] fill-[#c86142]"
                  containerClassName="inline-block mx-0.5 sm:mx-1 font-semibold text-[#f4f1eb]"
                >
                  conflict-free booth reservations
                </PointerHighlight>
                , and synchronized multi-track agendas.
              </p>

              {/* CTA Area with Originkit Venom Button and Secondary Action */}
              <div
                ref={heroCtaRef}
                className="relative z-20 mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 w-full max-w-xs sm:max-w-none"
              >
                {/* Explore Active Expos Button */}
                <Link
                  to="/expos"
                  className="relative z-30 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#c86142] to-[#b34f32] hover:from-[#d97253] hover:to-[#c86142] text-[#f4f1eb] font-semibold text-xs sm:text-sm transition-all shadow-xl shadow-[#c86142]/25 active:scale-95 h-[52px] sm:h-[54px] w-[260px] sm:w-auto border border-white/[0.12]"
                >
                  <FontAwesomeIcon icon={faCompass} className="w-4 h-4 text-white" />
                  <span>Explore Active Expos</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3 text-white/80 ml-1" />
                </Link>

                {/* Secondary Action: Interactive Floor Plan */}
                <Link
                  to="/floor-plan"
                  className="relative z-30 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-[#222428]/90 hover:bg-[#2c2f35] text-[#f4f1eb] font-semibold text-xs sm:text-sm transition-all border border-[#30343a] hover:border-[#c86142]/60 shadow-lg shadow-black/40 active:scale-95 h-[52px] sm:h-[54px] w-[260px] sm:w-auto"
                >
                  <FontAwesomeIcon icon={faLayerGroup} className="w-3.5 h-3.5 text-[#c86142]" />
                  <span>Interactive Floor Plan</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3 text-[#a19d95] ml-1" />
                </Link>
              </div>

              {/* Feature Micro-Badges */}
              <div
                ref={heroBadgesRef}
                className="relative z-10 mt-12 sm:mt-16 md:mt-20 flex flex-wrap items-center justify-center gap-2.5 sm:gap-6 text-[11px] sm:text-xs text-[#a19d95] font-mono px-2"
              >
                <span className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-[#1a1c1e]/60 border border-[#30343a]/50 sm:bg-transparent sm:border-transparent sm:px-0 sm:py-0">
                  <FontAwesomeIcon icon={faCircleCheck} className="text-[#16a34a]" />
                  Zero Double-Booking Guarantee
                </span>
                <span className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-[#1a1c1e]/60 border border-[#30343a]/50 sm:bg-transparent sm:border-transparent sm:px-0 sm:py-0">
                  <FontAwesomeIcon icon={faShieldHalved} className="text-[#c86142]" />
                  18-Point Security Hardening
                </span>
                <span className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-[#1a1c1e]/60 border border-[#30343a]/50 sm:bg-transparent sm:border-transparent sm:px-0 sm:py-0">
                  <FontAwesomeIcon icon={faCalendarDays} className="text-[#d87253]" />
                  QR Digital Attendee Badges
                </span>
              </div>
            </div>
          </section>

          {/* 2. Live Platform Telemetry & Partner Marquee */}
          <TelemetryAndPartnersSection />

          {/* 3. Interactive 2D Visual Floor Plan Simulator */}
          <FloorPlanSection />

          {/* 4. Multi-Tier Smart Passports & Turnstiles */}
          <PassportsAndBadgesSection />

          {/* 5. Synchronized Multi-Track Conference Agenda & Speaker Engine */}
          <ConferenceAgendaSection />

          {/* 6. Exhibitor Portal & B2B Matchmaking Hub */}
          <ExhibitorHubSection />

          {/* 7. Organizer Command Center & Real-Time Analytics */}
          <OrganizerCommandCenterSection />

          {/* 8. Enterprise Pricing & Expo Tier Calculator / FAQ */}
          <PricingAndFaqSection />

          {/* 9. Showcase & Hardware Architecture: Aceternity Macbook Scroll & Google Gemini Effect */}
          <ShowcaseAndCtaSection />

          {/* 10. Modern Footer with Originkit Morphing Glyph Cloud ("EventSpahre") */}
          <FooterSection />
        </>
      )}
    </div>
  );
}
