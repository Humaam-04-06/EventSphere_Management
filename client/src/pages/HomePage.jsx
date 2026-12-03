import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutTextFlip } from '../components/ui/layout-text-flip';
import { PointerHighlight } from '../components/ui/pointer-highlight';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLayerGroup,
  faArrowRight,
  faCompass,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getDevicePerformanceProfile } from '../lib/performance';
import { registerScrollSync } from '../lib/smoothScroll';

gsap.registerPlugin(ScrollTrigger);

const BackgroundCubesGrid = lazy(() =>
  import('../components/ui/background-cubes-grid').then((mod) => ({
    default: mod.BackgroundCubesGrid,
  }))
);

// Lazy-load heavy below-the-fold sections so the Hero renders & responds immediately on low-end hardware
const TelemetryAndPartnersSection = lazy(() => import('../components/sections/TelemetryAndPartnersSection'));
const HorizontalShowcaseSection = lazy(() => import('../components/sections/HorizontalShowcaseSection'));
const FloorPlanSection = lazy(() => import('../components/sections/FloorPlanSection'));
const PassportsAndBadgesSection = lazy(() => import('../components/sections/PassportsAndBadgesSection'));
const ConferenceAgendaSection = lazy(() => import('../components/sections/ConferenceAgendaSection'));
const ExhibitorHubSection = lazy(() => import('../components/sections/ExhibitorHubSection'));
const OrganizerCommandCenterSection = lazy(() => import('../components/sections/OrganizerCommandCenterSection'));
const ShowcaseAndCtaSection = lazy(() => import('../components/sections/ShowcaseAndCtaSection'));
const FaqSection = lazy(() => import('../components/sections/FaqSection'));

function BelowFoldScrollSync() {
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);
  return null;
}

export default function HomePage() {
  const heroRef = useRef(null);
  const heroTitleRef = useRef(null);
  const heroSubtitleRef = useRef(null);
  const heroCtaRef = useRef(null);
  const perf = getDevicePerformanceProfile();
  const shouldLoadCubes = perf.enableWebGL && !perf.prefersReducedMotion;
  const [canMountWebGL, setCanMountWebGL] = useState(false);

  useEffect(() => {
    if (!shouldLoadCubes) return undefined;
    let cancelled = false;
    const activate = () => {
      if (!cancelled) setCanMountWebGL(true);
    };
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(activate, { timeout: 220 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(idleId);
      };
    }
    const timer = window.setTimeout(activate, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [shouldLoadCubes]);

  // GSAP Entrance Timeline for the Hero Section (zero artificial blocking delay)
  useEffect(() => {
    const unregisterSync = registerScrollSync(() => {
      ScrollTrigger.update();
    });

    const perf = getDevicePerformanceProfile();
    if (!heroRef.current || perf.isLowSpec || perf.prefersReducedMotion) {
      return unregisterSync;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        heroTitleRef.current,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55 }
      )
        .fromTo(
          heroSubtitleRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5 },
          '-=0.3'
        )
        .fromTo(
          heroCtaRef.current,
          { y: 18, opacity: 0, scale: 0.97 },
          { y: 0, opacity: 1, scale: 1, duration: 0.45 },
          '-=0.25'
        );
    }, heroRef);

    return () => {
      unregisterSync();
      ctx.revert();
    };
  }, []);

  return (
    <div className="relative w-full">
      {/* 1. Full-Screen Responsive Hero Section (Immediate First Paint) */}
      <section
        id="home"
        ref={heroRef}
        className="relative w-full min-h-screen flex items-center justify-center overflow-hidden py-24 sm:py-0 px-3 sm:px-6"
      >
            {/* Instant CSS-First Hero Grid Backdrop (zero JS blocking; swaps smoothly into WebGL on capable devices) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 z-0 overflow-hidden"
              style={{
                backgroundColor: 'var(--bg-app)',
                backgroundImage:
                  'radial-gradient(circle at 50% 42%, rgba(210, 255, 0, 0.14), transparent 60%), linear-gradient(to right, rgba(221, 225, 210, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(221, 225, 210, 0.05) 1px, transparent 1px)',
                backgroundSize: '100% 100%, 44px 44px, 44px 44px',
              }}
            />

            {/* Aceternity 3D Perspective Cubes Grid (deferred & WebGL-gated so low-spec devices skip 547KB Three.js) */}
            {shouldLoadCubes && canMountWebGL && (
              <Suspense fallback={null}>
                <BackgroundCubesGrid
                  variant="perspective"
                  cubeSize={0.36}
                  gridSize={76}
                  gap={0.04}
                  backgroundColor="var(--bg-app)"
                  baseColor="var(--bg-sidebar)"
                  waveColor="var(--color-salmon)"
                  glow={0.25}
                  amplitude={0.38}
                  tilt={0.65}
                  idleRipples={true}
                  className="z-0"
                />
              </Suspense>
            )}

            {/* Soft Radial Ambient Vignette for visual depth */}
            <div className="absolute inset-0 bg-radial-gradient from-transparent via-app/40 to-app pointer-events-none z-10" />

            {/* Hero Content (Centered, 100% responsive on all screen sizes) */}
            <div className="relative z-20 max-w-5xl mx-auto text-center flex flex-col items-center w-full px-2 sm:px-4">
              {/* Main Headline with Aceternity Layout Text Flip */}
              <h1
                ref={heroTitleRef}
                className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-ink-primary font-display leading-[1.14] sm:leading-[1.1] max-w-5xl flex flex-col items-center justify-center gap-2 sm:gap-4 text-center px-1"
              >
                <span className="text-ink-primary">The Modern Operating System for</span>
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
                className="mt-4 sm:mt-6 text-sm sm:text-base md:text-lg lg:text-xl text-ink-secondary max-w-3xl font-normal leading-relaxed text-center px-2 sm:px-4"
              >
                Unifying organizers, exhibitors, and attendees with interactive 2D floor plans,{' '}
                <PointerHighlight
                  rectangleClassName="border-brand bg-brand/15 rounded-md"
                  pointerClassName="text-brand-deep fill-brand"
                  containerClassName="inline-block mx-0.5 sm:mx-1 font-semibold text-ink-primary"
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
                  className="relative z-30 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-brand hover:bg-brand-hover text-on-brand font-semibold text-xs sm:text-sm transition-all shadow-sm active:scale-95 h-[52px] sm:h-[54px] w-[260px] sm:w-auto border border-subtle"
                >
                  <FontAwesomeIcon icon={faCompass} className="w-4 h-4 text-on-brand" />
                  <span>Explore Active Expos</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3 text-on-brand/85 ml-1" />
                </Link>

                {/* Secondary Action: Interactive Floor Plan */}
                <Link
                  to="/floor-plan"
                  className="relative z-30 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-surface/90 hover:bg-surface-hover text-ink-primary font-semibold text-xs sm:text-sm transition-all border border-subtle hover:border-brand/60 shadow-lg shadow-ink-primary/10 active:scale-95 h-[52px] sm:h-[54px] w-[260px] sm:w-auto"
                >
                  <FontAwesomeIcon icon={faLayerGroup} className="w-3.5 h-3.5 text-brand-deep" />
                  <span>Interactive Floor Plan</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3 text-ink-secondary ml-1" />
                </Link>
              </div>
            </div>
          </section>

      {/* Below-the-fold Lazy Sections (stable layout heights for smooth fast scrolling) */}
      <Suspense fallback={<div className="min-h-[420px] w-full bg-app" />}>
        <BelowFoldScrollSync />
        <TelemetryAndPartnersSection />
        <HorizontalShowcaseSection />
        <FloorPlanSection />
        <PassportsAndBadgesSection />
        <ConferenceAgendaSection />
        <ExhibitorHubSection />
        <OrganizerCommandCenterSection />
        <ShowcaseAndCtaSection />
        <FaqSection />
      </Suspense>
    </div>
  );
}
