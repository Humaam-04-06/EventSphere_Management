import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Tabs } from '@/components/ui/tabs';
import { BackgroundGradientAnimation } from '@/components/ui/background-gradient-animation';
import { LampContainer } from '@/components/ui/lamp';
import EntityModalCard from '@/components/common/EntityModalCard';
import { useTheme } from '@/lib/theme';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLayerGroup,
  faLock,
  faBolt,
  faSquareCheck,
  faArrowRight,
  faRotateLeft,
  faPlug,
  faBuildingUser,
  faMapLocationDot,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

// Booth Preview Dataset aligned with the 3 Live Moscone Expo Halls
const HALL_DATA = {
  'hall-a': {
    name: 'Hall A • Robotics',
    queryHall: 'Hall A (Robotics)',
    capacity: '88% Allocated',
    booths: [
      {
        id: 'A-01',
        title: 'Corner Pavilion A-01',
        dimensions: '15 x 15 ft',
        sqft: 225,
        tier: 'Corner Pavilion',
        status: 'available',
        amenities: ['50A 208V Dual Drop + Fiber', '10Gbps Dedicated Fiber', 'Corner Aisle Exposure'],
      },
      {
        id: 'A-03',
        title: 'Unitree Showcase A-03',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Grand Island',
        status: 'booked',
        company: 'Unitree Robotics Inc.',
        amenities: ['100A 3-Phase Power Rig', 'Live Quadruped Demo Cage', 'Overhead Truss Mount'],
      },
      {
        id: 'A-05',
        title: 'Corner Pavilion A-05',
        dimensions: '15 x 15 ft',
        sqft: 225,
        tier: 'Corner Pavilion',
        status: 'held',
        company: 'Agility Robotics',
        amenities: ['50A 208V Dual Drop', 'Dual GigE Telemetry'],
      },
      {
        id: 'A-14',
        title: 'Centerpiece Island A-14',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Grand Island',
        status: 'held',
        company: 'NVIDIA Robotics Labs',
        amenities: ['100A 3-Phase + Dedicated Fiber', 'Jetson Thor Demo Spine'],
      },
      {
        id: 'A-22',
        title: 'Island Pavilion A-22',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Grand Island',
        status: 'booked',
        company: 'Boston Dynamics',
        amenities: ['100A 3-Phase Power Rig', 'Acoustic Safety Perimeter', 'Arena Floor Access'],
      },
      {
        id: 'A-04',
        title: 'Inline Booth A-04',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        status: 'available',
        amenities: ['30A 120V Power Drop', 'Dual GigE Drops'],
      },
    ],
  },
  'hall-b': {
    name: 'Hall B • Autonomous Mobility',
    queryHall: 'Hall B (Autonomous Mobility)',
    capacity: '74% Allocated',
    booths: [
      {
        id: 'B-04',
        title: 'Heavy Industrial B-04',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Grand Island',
        status: 'booked',
        company: 'KUKA Robotics AG',
        amenities: ['150A 480V Industrial Power', '12-Ton Gantry Crane Zone', 'Dedicated Fiber'],
      },
      {
        id: 'B-01',
        title: 'Corner Pavilion B-01',
        dimensions: '15 x 15 ft',
        sqft: 225,
        tier: 'Corner Pavilion',
        status: 'available',
        amenities: ['60A 208V Drop', 'Fleet Telemetry Drop', 'Wide Freight Aisle'],
      },
      {
        id: 'B-11',
        title: 'Mobility Island B-11',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Grand Island',
        status: 'held',
        company: 'Zoox Mobility',
        amenities: ['150A 480V Charging Bay', 'Direct Proving Track Access'],
      },
      {
        id: 'B-12',
        title: 'Corner Pavilion B-12',
        dimensions: '15 x 15 ft',
        sqft: 225,
        tier: 'Corner Pavilion',
        status: 'booked',
        company: '1X Technologies',
        amenities: ['60A Clean Power', 'Bio-Inspired Actuation Rig'],
      },
      {
        id: 'B-03',
        title: 'Inline Booth B-03',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        status: 'available',
        amenities: ['50A 208V Dual Drop', 'Telemetry Fiber Feed'],
      },
      {
        id: 'B-22',
        title: 'Standard Booth B-22',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        status: 'booked',
        company: 'Sanctuary Cognitive Systems',
        amenities: ['50A Clean Power', 'Sub-15ms Haptics Link'],
      },
    ],
  },
  'hall-c': {
    name: 'Hall C • Edge AI',
    queryHall: 'Hall C (Edge AI)',
    capacity: '62% Allocated',
    booths: [
      {
        id: 'C-01',
        title: 'Corner Pavilion C-01',
        dimensions: '15 x 15 ft',
        sqft: 225,
        tier: 'Corner Pavilion',
        status: 'available',
        amenities: ['50A Clean UPS Power', 'Dual 10GbE Fiber', 'South Atrium Access'],
      },
      {
        id: 'C-02',
        title: 'Silicon Inline C-02',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        status: 'booked',
        company: 'Tenstorrent Silicon',
        amenities: ['30A Clean UPS Drop', '10Gbps Optical Spine'],
      },
      {
        id: 'C-10',
        title: 'Compute Pod C-10',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        status: 'held',
        company: 'SiFive Compute',
        amenities: ['30A Clean UPS Drop', 'Acoustic Demo Enclosure'],
      },
      {
        id: 'C-13',
        title: 'Inference Island C-13',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Grand Island',
        status: 'booked',
        company: 'Groq Inference Labs',
        amenities: ['Liquid-Cooled 100A CDU', '10Gbps Dark Fiber Vault'],
      },
      {
        id: 'C-04',
        title: 'Edge Booth C-04',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        status: 'available',
        amenities: ['30A Clean UPS Drop', 'Dual 10GbE Links'],
      },
    ],
  },
  'hall-d': {
    name: 'Hall D • Other Sectors',
    queryHall: 'Hall D (Other)',
    capacity: 'Open Sectors',
    booths: [
      {
        id: 'D-03',
        title: 'Gaming & XR Studio D-03',
        dimensions: '15 x 15 ft',
        sqft: 225,
        tier: 'Corner Pavilion',
        status: 'booked',
        company: 'Unity Spatial Studio',
        amenities: ['50A Clean Drop', 'Low-Latency Fiber'],
      },
      {
        id: 'D-12',
        title: 'CleanTech Island D-12',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Grand Island',
        status: 'booked',
        company: 'QuantumBio Analytics',
        amenities: ['100A Dual-Voltage', '10Gbps Fiber Uplink'],
      },
      {
        id: 'D-04',
        title: 'Open Custom Booth D-04',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        status: 'available',
        amenities: ['30A Standard Drop', 'Dual GigE Ports'],
      },
      {
        id: 'D-13',
        title: 'XR Media Hold D-13',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Grand Island',
        status: 'held',
        company: 'Horizon XR Media',
        amenities: ['100A Dual-Voltage', 'East Arena Stage Front'],
      },
    ],
  },
};

export default function FloorPlanSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const gridRef = useRef(null);

  const [activeHallKey, setActiveHallKey] = useState('hall-a');
  const [hallsState, setHallsState] = useState(HALL_DATA);
  // Explicit Hold FSM: { status: 'idle' } | { status: 'held', boothId, hallKey, secondsRemaining }
  // Storing hallKey directly prevents cross-hall timer leaks when the user switches hall tabs.
  const [holdState, setHoldState] = useState({
    status: 'idle',
    boothId: null,
    hallKey: null,
    secondsRemaining: 120,
  });

  const heldBoothId = holdState.status === 'held' && holdState.hallKey === activeHallKey ? holdState.boothId : null;
  const countdown = holdState.secondsRemaining;

  // Countdown Timer for Active Session Mutex Hold
  useEffect(() => {
    if (holdState.status !== 'held' || !holdState.boothId || !holdState.hallKey) return;

    const expiredHall = holdState.hallKey;
    const expiredBooth = holdState.boothId;

    const timer = setInterval(() => {
      setHoldState((prev) => {
        if (prev.status !== 'held') return prev;
        if (prev.secondsRemaining <= 1) {
          queueMicrotask(() => {
            setHallsState((state) => {
              const hall = state[expiredHall];
              if (!hall) return state;
              return {
                ...state,
                [expiredHall]: {
                  ...hall,
                  booths: hall.booths.map((b) =>
                    b.id === expiredBooth ? { ...b, status: 'available', company: undefined } : b
                  ),
                },
              };
            });
          });
          return { status: 'idle', boothId: null, hallKey: null, secondsRemaining: 120 };
        }
        return { ...prev, secondsRemaining: prev.secondsRemaining - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [holdState.status, holdState.boothId, holdState.hallKey]);

  const handleHoldBooth = (boothId) => {
    const prevHeldId = holdState.status === 'held' ? holdState.boothId : null;
    const prevHeldHall = holdState.status === 'held' ? holdState.hallKey : null;

    setHallsState((prev) => {
      const next = { ...prev };
      if (prevHeldHall && prevHeldId && next[prevHeldHall]) {
        next[prevHeldHall] = {
          ...next[prevHeldHall],
          booths: next[prevHeldHall].booths.map((b) =>
            b.id === prevHeldId ? { ...b, status: 'available', company: undefined } : b
          ),
        };
      }
      const activeHall = next[activeHallKey];
      next[activeHallKey] = {
        ...activeHall,
        booths: activeHall.booths.map((b) =>
          b.id === boothId && b.status === 'available'
            ? { ...b, status: 'held', company: 'Your Organization (Active Hold)' }
            : b
        ),
      };
      return next;
    });
    setHoldState({ status: 'held', boothId, hallKey: activeHallKey, secondsRemaining: 120 });
  };

  const handleReleaseHold = (boothId) => {
    setHallsState((prev) => {
      const hall = prev[activeHallKey];
      return {
        ...prev,
        [activeHallKey]: {
          ...hall,
          booths: hall.booths.map((b) =>
            b.id === boothId ? { ...b, status: 'available', company: undefined } : b
          ),
        },
      };
    });
    setHoldState({ status: 'idle', boothId: null, hallKey: null, secondsRemaining: 120 });
  };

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
      if (gridRef.current) {
        gsap.fromTo(
          gridRef.current,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            delay: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              toggleActions: 'play none none none',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const { isDark } = useTheme();
  const currentHall = hallsState[activeHallKey];

  const hallTabs = [
    { title: 'Hall A • Robotics', value: 'hall-a', badge: '88% Full' },
    { title: 'Hall B • Autonomous Mobility', value: 'hall-b', badge: '74% Full' },
    { title: 'Hall C • Edge AI', value: 'hall-c', badge: '62% Full' },
    { title: 'Hall D • Other', value: 'hall-d', badge: 'Open Sectors' },
  ];

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem < 10 ? `0${rem}` : rem}`;
  };

  return (
    <section
      id="floorplan"
      ref={sectionRef}
      className="relative w-full bg-app overflow-hidden border-t border-subtle/40 pt-10 sm:pt-16 pb-20 sm:pb-28"
    >
      {/* Ambient Background Gradient Animation */}
      <div
        className={`absolute inset-0 pointer-events-none z-0 overflow-hidden ${
          isDark ? 'opacity-35' : 'opacity-20'
        }`}
      >
        <BackgroundGradientAnimation
          gradientBackgroundStart="var(--bg-app)"
          gradientBackgroundEnd="var(--bg-sidebar)"
          firstColor="var(--rgb-color-primary)"
          secondColor="var(--rgb-color-sage)"
          thirdColor="var(--rgb-color-camel)"
          fourthColor="var(--rgb-color-salmon)"
          fifthColor="var(--rgb-bg-surface-deep)"
          pointerColor="var(--rgb-color-salmon)"
          size="65%"
          blendingValue={isDark ? 'screen' : 'multiply'}
          containerClassName="w-full h-full absolute inset-0"
        />
      </div>

      <div className="absolute inset-0 bg-radial-gradient from-transparent via-app/45 to-app/90 pointer-events-none z-[1]" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6">
        {/* Heading + Overhead Lamp Beam */}
        <LampContainer className="pt-2 sm:pt-6 pb-2 sm:pb-4 bg-transparent">
          <div ref={headerRef} className="flex flex-col items-center text-center max-w-4xl mx-auto px-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface/90 border border-subtle/75 backdrop-blur-md mb-4 shadow-lg shadow-ink-primary/10">
              <span className="w-2 h-2 rounded-full bg-status-available animate-pulse" />
              <span className="text-xs font-sans font-medium tracking-wide text-ink-secondary">
                Live Floor Allocation
              </span>
            </div>

            <h2 className="my-2 max-w-4xl text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight font-display text-center leading-[1.15] text-ink-primary">
              Interactive 2D Visual{' '}
              <span className="text-brand-deep">Floor Plan</span>
            </h2>

            <p className="mt-4 text-sm md:text-base text-ink-secondary max-w-xl leading-relaxed font-sans">
              Select any booth card to inspect power feeds, dimensions, and hold a slot.
            </p>
          </div>
        </LampContainer>

        {/* Hall Switcher Tabs */}
        <div className="mt-4 mb-8 sm:mb-10 w-full flex justify-center px-2 sm:px-6">
          <Tabs
            tabs={hallTabs}
            onTabChange={(tab) => {
              setActiveHallKey(tab.value);
            }}
          />
        </div>

        {/* Minimal Hall Header Strip */}
        <div ref={gridRef} className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 px-1">
            <div className="flex items-center gap-2.5 text-xs font-sans text-ink-secondary">
              <FontAwesomeIcon icon={faLayerGroup} className="text-brand-deep w-3.5 h-3.5" />
              <span className="font-semibold text-ink-primary">{currentHall.name}</span>
              <span>•</span>
              <span className="font-mono">{currentHall.capacity}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-sans">
              <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                <span className="w-2 h-2 rounded-full bg-status-available" />
                Available
              </span>
              <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
                Held
              </span>
              <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                <span className="w-2 h-2 rounded-full bg-ink-secondary/60" />
                Booked
              </span>
              <Link
                to={`/floor-plan?hall=${encodeURIComponent(currentHall.queryHall)}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface/90 hover:border-brand border border-subtle text-xs font-semibold text-ink-primary hover:text-brand-deep transition-colors"
              >
                <FontAwesomeIcon icon={faMapLocationDot} className="w-3 h-3 text-brand-deep" />
                <span>Full 2D Map</span>
              </Link>
            </div>
          </div>

          {/* Minimal 3-Column Booth Directory -> Click Opens Animated Modal */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
            {currentHall.booths.map((booth) => {
              const isAvail = booth.status === 'available';
              const isHeld = booth.status === 'held';
              const isBooked = booth.status === 'booked';
              const isHoldingThis = heldBoothId === booth.id;

              return (
                <EntityModalCard
                  key={booth.id}
                  title={booth.title}
                  leading={
                    <div className="px-2.5 h-9 rounded-xl bg-surface border border-subtle/75 flex items-center justify-center font-bold font-mono text-xs text-ink-primary shrink-0">
                      {booth.id}
                    </div>
                  }
                  indicatorClassName={cn(
                    isAvail && 'bg-status-available',
                    isHeld && 'bg-brand animate-pulse',
                    isBooked && 'bg-ink-secondary/50'
                  )}
                  cardClassName="bg-sidebar/90 hover:border-brand/60 p-4 shadow-lg"
                  modalClassName="md:max-w-lg"
                  renderContent={() => (
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-lg bg-app border border-subtle text-ink-primary">
                          {booth.id} • {booth.tier}
                        </span>
                        <span
                          className={cn(
                            'text-[11px] font-sans font-semibold px-2.5 py-0.5 rounded-full border',
                            isAvail &&
                              'bg-status-available/15 text-brand-deep border-status-available/30',
                            isHeld && 'bg-brand/15 text-brand-deep border-brand/30',
                            isBooked && 'bg-surface text-ink-secondary border-subtle'
                          )}
                        >
                          {isAvail
                            ? 'Available'
                            : isHoldingThis
                            ? `Held (${formatTimer(countdown)})`
                            : isHeld
                            ? 'Held'
                            : 'Booked'}
                        </span>
                      </div>

                      <h3 className="text-xl sm:text-2xl font-bold font-display text-ink-primary mb-1">
                        {booth.title}
                      </h3>
                      <p className="text-xs font-mono text-ink-secondary mb-5">
                        {booth.dimensions} • {booth.sqft} sq ft • {currentHall.name}
                      </p>

                      {booth.company && (
                        <div className="mb-5 p-3.5 rounded-2xl bg-app border border-subtle">
                          <span className="text-[11px] font-sans text-ink-secondary block mb-1">
                            Allocated Exhibitor
                          </span>
                          <span className="text-sm font-bold text-ink-primary flex items-center gap-2 font-sans">
                            <FontAwesomeIcon
                              icon={faBuildingUser}
                              className="text-brand-deep w-3.5 h-3.5"
                            />
                            {booth.company}
                          </span>
                        </div>
                      )}

                      {isHoldingThis && (
                        <div className="mb-5 p-3.5 rounded-2xl bg-brand/15 border border-brand/40 text-xs font-sans text-ink-primary">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold flex items-center gap-1.5 text-brand-deep">
                              <FontAwesomeIcon icon={faLock} />
                              Active Session Hold
                            </span>
                            <span className="font-mono font-bold text-sm">
                              {formatTimer(countdown)}
                            </span>
                          </div>
                          <span className="text-ink-secondary block">
                            Booth reserved exclusively for your session until timer expires.
                          </span>
                        </div>
                      )}

                      <div className="p-4 rounded-2xl bg-app border border-subtle">
                        <span className="text-xs font-sans font-semibold text-ink-secondary uppercase tracking-wide block mb-3">
                          Included Utilities
                        </span>
                        <ul className="space-y-2 text-xs font-sans text-ink-primary">
                          {booth.amenities.map((item, idx) => (
                            <li key={idx} className="flex items-center gap-2.5">
                              <FontAwesomeIcon
                                icon={faSquareCheck}
                                className="text-brand-deep w-3.5 h-3.5 shrink-0"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                          <li className="flex items-center gap-2.5">
                            <FontAwesomeIcon
                              icon={faPlug}
                              className="text-brand-deep w-3.5 h-3.5 shrink-0"
                            />
                            <span>Backup Power Grid</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  )}
                  renderFooter={(close) => (
                    <>
                      {isAvail && (
                        <button
                          type="button"
                          onClick={() => handleHoldBooth(booth.id)}
                          className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-sans font-semibold transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <FontAwesomeIcon icon={faBolt} className="w-3 h-3" />
                          <span>Hold Booth (120s)</span>
                        </button>
                      )}

                      {isHoldingThis && (
                        <button
                          type="button"
                          onClick={() => handleReleaseHold(booth.id)}
                          className="px-3.5 py-2 rounded-xl bg-surface hover:bg-surface-hover text-ink-secondary hover:text-ink-primary border border-subtle text-xs font-sans font-medium cursor-pointer flex items-center gap-1.5"
                        >
                          <FontAwesomeIcon icon={faRotateLeft} className="w-3 h-3" />
                          <span>Release Hold</span>
                        </button>
                      )}

                      <Link
                        to={`/floor-plan?hall=${encodeURIComponent(currentHall.queryHall)}`}
                        onClick={close}
                        className="px-4 py-2 rounded-xl bg-status-available hover:bg-status-available-hover text-on-status text-xs font-sans font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <span>Open 2D Map</span>
                        <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
                      </Link>

                      <button
                        type="button"
                        onClick={close}
                        className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-hover text-ink-primary border border-subtle text-xs font-sans font-medium cursor-pointer"
                      >
                        Close
                      </button>
                    </>
                  )}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
