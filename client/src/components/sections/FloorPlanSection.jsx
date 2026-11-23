import React, { useState, useEffect, useRef } from 'react';
import { Tabs } from '@/components/ui/tabs';
import { CardSpotlight } from '@/components/ui/card-spotlight';
import { BackgroundGradientAnimation } from '@/components/ui/background-gradient-animation';
import { CanvasText } from '@/components/ui/canvas-text';
import { LampContainer } from '@/components/ui/lamp';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLayerGroup,
  faCircleCheck,
  faLock,
  faClock,
  faBolt,
  faShieldHalved,
  faDoorOpen,
  faSquareCheck,
  faTowerBroadcast,
  faExpand,
  faTag,
  faArrowRight,
  faRotateLeft,
  faPlug,
  faWifi,
  faBuildingCircleCheck,
  faBuildingUser,
} from '@fortawesome/free-solid-svg-icons';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

// Booth Initial Dataset across 3 Premier Halls
const HALL_DATA = {
  'hall-a': {
    name: 'Hall A • AI & Robotics Arena',
    subtitle: 'Featuring Centerpiece Autonomous Pavilions & High-Throughput Power Rigs',
    capacity: '88% Allocated',
    booths: [
      {
        id: 'A-01',
        title: 'Corner Booth A-01',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Corner Island',
        price: 18000,
        status: 'available',
        amenities: ['3-Phase 60A Power Rig', '10Gbps Dedicated Fiber', 'Overhead Truss Mount'],
        colSpan: 'col-span-1 sm:col-span-2',
        rowSpan: 'row-span-1',
      },
      {
        id: 'A-02',
        title: 'Main Pavilion A-02',
        dimensions: '30 x 30 ft',
        sqft: 900,
        tier: 'Centerpiece Pavilion',
        price: 42000,
        status: 'booked',
        company: 'NVIDIA Robotics Labs',
        amenities: ['Dedicated Fiber Core', 'VIP Hospitality Lounge', 'Keynote Video Wall Rig'],
        colSpan: 'col-span-2 sm:col-span-3',
        rowSpan: 'row-span-2',
      },
      {
        id: 'A-03',
        title: 'Inline Booth A-03',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        price: 4800,
        status: 'available',
        amenities: ['Standard 20A Power', 'Gigabit WiFi Drop', 'Standard Fascia Signboard'],
        colSpan: 'col-span-1',
        rowSpan: 'row-span-1',
      },
      {
        id: 'A-04',
        title: 'Inline Booth A-04',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        price: 4800,
        status: 'held',
        holdExpiresIn: 94,
        company: 'Boston Dynamics Partner',
        amenities: ['Standard 20A Power', 'Gigabit WiFi Drop'],
        colSpan: 'col-span-1',
        rowSpan: 'row-span-1',
      },
      {
        id: 'A-05',
        title: 'Executive Pod A-05',
        dimensions: '15 x 15 ft',
        sqft: 225,
        tier: 'Executive Pod',
        price: 10500,
        status: 'booked',
        company: 'DeepMind Robotics',
        amenities: ['Private Meeting Pod', '2x 30A Power Drops', 'Acoustic Wall Panels'],
        colSpan: 'col-span-1 sm:col-span-2',
        rowSpan: 'row-span-1',
      },
      {
        id: 'A-06',
        title: 'Corner Booth A-06',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Corner Island',
        price: 18000,
        status: 'available',
        amenities: ['3-Phase 60A Power Rig', '10Gbps Dedicated Fiber', 'Dual Aisle Access'],
        colSpan: 'col-span-1 sm:col-span-2',
        rowSpan: 'row-span-1',
      },
      {
        id: 'A-07',
        title: 'Inline Booth A-07',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        price: 4800,
        status: 'available',
        amenities: ['Standard 20A Power', 'Gigabit WiFi Drop'],
        colSpan: 'col-span-1',
        rowSpan: 'row-span-1',
      },
      {
        id: 'A-08',
        title: 'Inline Booth A-08',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        price: 4800,
        status: 'booked',
        company: 'Agility Robotics',
        amenities: ['Standard 20A Power', 'Gigabit WiFi Drop'],
        colSpan: 'col-span-1',
        rowSpan: 'row-span-1',
      },
    ],
  },
  'hall-b': {
    name: 'Hall B • Cloud & Enterprise FinTech',
    subtitle: 'High-Density Corporate Showcases & Secure Demonstration Pavilions',
    capacity: '74% Allocated',
    booths: [
      {
        id: 'B-01',
        title: 'Cloud Pavilion B-01',
        dimensions: '25 x 25 ft',
        sqft: 625,
        tier: 'Centerpiece Pavilion',
        price: 28000,
        status: 'booked',
        company: 'Amazon Web Services',
        amenities: ['Redundant Dual Fiber', 'Server Rack Demo Feed', 'Executive Lounge'],
        colSpan: 'col-span-2 sm:col-span-3',
        rowSpan: 'row-span-2',
      },
      {
        id: 'B-02',
        title: 'Corner Booth B-02',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Corner Island',
        price: 16500,
        status: 'available',
        amenities: ['3-Phase 50A Power', 'Dedicated Fiber', 'Aisle-Front Position'],
        colSpan: 'col-span-1 sm:col-span-2',
        rowSpan: 'row-span-1',
      },
      {
        id: 'B-03',
        title: 'Standard Booth B-03',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        price: 4500,
        status: 'available',
        amenities: ['Standard 20A Power', 'WiFi Drop'],
        colSpan: 'col-span-1',
        rowSpan: 'row-span-1',
      },
      {
        id: 'B-04',
        title: 'FinTech Hub B-04',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Corner Island',
        price: 17500,
        status: 'held',
        holdExpiresIn: 112,
        company: 'Stripe Global Enterprise',
        amenities: ['Dedicated Fiber Line', 'Secure Card Terminal Feed'],
        colSpan: 'col-span-1 sm:col-span-2',
        rowSpan: 'row-span-1',
      },
      {
        id: 'B-05',
        title: 'Standard Booth B-05',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        price: 4500,
        status: 'available',
        amenities: ['Standard 20A Power', 'WiFi Drop'],
        colSpan: 'col-span-1',
        rowSpan: 'row-span-1',
      },
      {
        id: 'B-06',
        title: 'Standard Booth B-06',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Standard Inline',
        price: 4500,
        status: 'booked',
        company: 'Snowflake Data Cloud',
        amenities: ['Standard 20A Power', 'WiFi Drop'],
        colSpan: 'col-span-1',
        rowSpan: 'row-span-1',
      },
    ],
  },
  'hall-c': {
    name: 'Hall C • Global Startups & Innovation Alley',
    subtitle: 'Plug-and-Play Turnkey Pods for Accelerated Founder Demos',
    capacity: '62% Allocated',
    booths: [
      {
        id: 'C-01',
        title: 'Startup Pod C-01',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Turnkey Pod',
        price: 2900,
        status: 'available',
        amenities: ['Plug & Play Monitor Rig', '10A Power', 'Shared Pitch Lounge'],
        colSpan: 'col-span-1',
        rowSpan: 'row-span-1',
      },
      {
        id: 'C-02',
        title: 'Startup Pod C-02',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Turnkey Pod',
        price: 2900,
        status: 'booked',
        company: 'Krea AI Studio',
        amenities: ['Plug & Play Monitor Rig', '10A Power'],
        colSpan: 'col-span-1',
        rowSpan: 'row-span-1',
      },
      {
        id: 'C-03',
        title: 'Innovation Island C-03',
        dimensions: '20 x 20 ft',
        sqft: 400,
        tier: 'Accelerator Pavilion',
        price: 12000,
        status: 'available',
        amenities: ['Central Display Rig', 'Dual 30A Power Drops', 'Private Demo Room'],
        colSpan: 'col-span-2 sm:col-span-3',
        rowSpan: 'row-span-1',
      },
      {
        id: 'C-04',
        title: 'Startup Pod C-04',
        dimensions: '10 x 10 ft',
        sqft: 100,
        tier: 'Turnkey Pod',
        price: 2900,
        status: 'held',
        holdExpiresIn: 76,
        company: 'Cognition AI Labs',
        amenities: ['Plug & Play Monitor Rig', '10A Power'],
        colSpan: 'col-span-1',
        rowSpan: 'row-span-1',
      },
    ],
  },
};

export default function FloorPlanSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const mainGridRef = useRef(null);

  const [activeHallKey, setActiveHallKey] = useState('hall-a');
  const [hallsState, setHallsState] = useState(HALL_DATA);
  const [selectedBooth, setSelectedBooth] = useState(HALL_DATA['hall-a'].booths[0]);
  const [isHolding, setIsHolding] = useState(false);
  const [countdown, setCountdown] = useState(120);

  // Live Simulated Concurrency Ticker
  const [liveEvents, setLiveEvents] = useState([
    { id: 1, company: 'Google DeepMind', booth: 'Pavilion A-02', time: '18s ago', action: 'Confirmed Booking' },
    { id: 2, company: 'Databricks', booth: 'Booth B-04', time: '42s ago', action: '120s Mutex Acquired' },
    { id: 3, company: 'Stripe', booth: 'Booth B-02', time: '1m ago', action: 'Booth Selected' },
    { id: 4, company: 'Anthropic', booth: 'Pavilion P-01', time: '2m ago', action: 'Contract Signed' },
  ]);

  // Countdown Timer for Mutex Hold
  useEffect(() => {
    let timer = null;
    if (isHolding && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((c) => c - 1);
      }, 1000);
    } else if (isHolding && countdown === 0) {
      setIsHolding(false);
      setCountdown(120);
      // Auto release hold back to available
      setHallsState((prev) => {
        const currentHall = prev[activeHallKey];
        const updatedBooths = currentHall.booths.map((b) =>
          b.id === selectedBooth.id ? { ...b, status: 'available', company: undefined } : b
        );
        return {
          ...prev,
          [activeHallKey]: { ...currentHall, booths: updatedBooths },
        };
      });
      setSelectedBooth((prev) => ({ ...prev, status: 'available' }));
    }
    return () => clearInterval(timer);
  }, [isHolding, countdown, activeHallKey, selectedBooth.id]);

  // Handle Mutex Hold Simulation
  const handleHoldBooth = () => {
    if (selectedBooth.status !== 'available') return;
    setIsHolding(true);
    setCountdown(120);

    // Update Hall State
    setHallsState((prev) => {
      const currentHall = prev[activeHallKey];
      const updatedBooths = currentHall.booths.map((b) =>
        b.id === selectedBooth.id ? { ...b, status: 'held', company: 'Your Organization (Active Hold)' } : b
      );
      return {
        ...prev,
        [activeHallKey]: { ...currentHall, booths: updatedBooths },
      };
    });

    setSelectedBooth((prev) => ({
      ...prev,
      status: 'held',
      company: 'Your Organization (Active Hold)',
    }));

    // Prepend event to ticker
    setLiveEvents((prev) => [
      {
        id: Date.now(),
        company: 'Your Organization',
        booth: selectedBooth.id,
        time: 'Just now',
        action: '120s Mutex Lock Active',
      },
      ...prev.slice(0, 4),
    ]);
  };

  // Release Mutex Hold
  const handleReleaseHold = () => {
    setIsHolding(false);
    setCountdown(120);
    setHallsState((prev) => {
      const currentHall = prev[activeHallKey];
      const updatedBooths = currentHall.booths.map((b) =>
        b.id === selectedBooth.id ? { ...b, status: 'available', company: undefined } : b
      );
      return {
        ...prev,
        [activeHallKey]: { ...currentHall, booths: updatedBooths },
      };
    });
    setSelectedBooth((prev) => ({ ...prev, status: 'available', company: undefined }));
  };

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
      if (mainGridRef.current) {
        gsap.fromTo(
          mainGridRef.current,
          { opacity: 0, y: 40, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            delay: 0.15,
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

  const currentHall = hallsState[activeHallKey];

  const hallTabs = [
    {
      title: 'Hall A • AI & Robotics',
      value: 'hall-a',
      badge: '88% Full',
    },
    {
      title: 'Hall B • Cloud & FinTech',
      value: 'hall-b',
      badge: '74% Full',
    },
    {
      title: 'Hall C • Global Startups',
      value: 'hall-c',
      badge: '62% Full',
    },
  ];

  return (
    <section
      id="floorplan"
      ref={sectionRef}
      className="relative w-full bg-[#141517] overflow-hidden border-t border-[#30343a]/40 pt-10 sm:pt-16 pb-24 sm:pb-32"
    >
      {/* 1. Aceternity Background Gradient Animation (Dynamic Shifting Ambience) */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-40">
        <BackgroundGradientAnimation
          gradientBackgroundStart="rgb(20, 21, 23)"
          gradientBackgroundEnd="rgb(26, 28, 32)"
          firstColor="200, 97, 66"
          secondColor="14, 165, 233"
          thirdColor="140, 59, 36"
          fourthColor="99, 102, 241"
          fifthColor="44, 47, 53"
          pointerColor="200, 97, 66"
          size="65%"
          blendingValue="screen"
          containerClassName="w-full h-full absolute inset-0"
        />
      </div>

      {/* Soft Vignette Overlay for Crisp Contrast */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#141517]/40 to-[#141517]/90 pointer-events-none z-[1]" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-3 sm:px-6">
        
        {/* 2. Aceternity Lamp Effect (Downwards Overhead Radiance over Canvas Text Heading) */}
        <LampContainer className="pt-2 sm:pt-6 pb-2 sm:pb-4 bg-transparent">
          <div ref={headerRef} className="flex flex-col items-center text-center max-w-4xl mx-auto px-4">
            
            {/* Eyebrow Status Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#222428]/90 border border-white/[0.08] backdrop-blur-md mb-4 shadow-lg shadow-black/40">
              <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse" />
              <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[#a19d95]">
                Real-Time Concurrency Engine • Zero Race Conditions
              </span>
            </div>

            {/* Aceternity Canvas Text Heading (Flowing Gradient Curves inside Letters) */}
            <div className="my-2 max-w-4xl flex justify-center w-full overflow-hidden">
              <CanvasText
                text="Interactive 2D Visual Floor Plan"
                className="text-2xl xs:text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight font-display text-center leading-[1.15]"
                backgroundClassName="bg-[#141517]"
                colors={["#c86142", "#e27d5d", "#38bdf8", "#f4f1eb", "#8c3b24", "#16a34a"]}
                animationDuration={6}
                curveIntensity={45}
                lineWidth={2}
                lineGap={8}
              />
            </div>

            {/* Descriptive Paragraph below Heading under the Lamp Beam */}
            <p className="mt-4 text-xs sm:text-sm md:text-base text-[#a19d95] max-w-2xl leading-relaxed">
              Live hall map with sub-second distributed Redis mutex locks. Select any booth to inspect square footage, power feeds, and lock reservations in real time.
            </p>

          </div>
        </LampContainer>

        {/* 3. Aceternity Animated Hall Switcher Tabs (Spacious, Fully Responsive matching tabs-demo) */}
        <div className="mt-4 mb-10 sm:mb-14 w-full flex justify-center px-4 sm:px-6">
          <Tabs
            tabs={hallTabs}
            onTabChange={(tab) => {
              setActiveHallKey(tab.value);
              const firstBooth = hallsState[tab.value].booths[0];
              setSelectedBooth(firstBooth);
              setIsHolding(false);
              setCountdown(120);
            }}
          />
        </div>

        {/* 2. Main Floor Plan Architecture: Side-by-side Map Canvas & Reservation Drawer */}
        <div ref={mainGridRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* Left Canvas: Interactive 2D Floor Plan Map (Span 8 Cols) */}
          <div className="lg:col-span-8 bg-[#16181b]/55 backdrop-blur-2xl rounded-2xl border border-white/[0.08] p-4 sm:p-6 shadow-[0_16px_48px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.08)]">
            
            {/* Floor Plan Architectural Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08] mb-5">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#f4f1eb] font-display flex items-center gap-2">
                  <FontAwesomeIcon icon={faLayerGroup} className="text-[#c86142] w-4 h-4" />
                  {currentHall.name}
                </h3>
                <span className="text-xs text-[#a19d95] font-mono block mt-0.5">
                  {currentHall.subtitle}
                </span>
              </div>

              {/* Status Legend Pills */}
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#16a34a]/15 text-[#16a34a] border border-[#16a34a]/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
                  Available
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#c86142]/15 text-[#c86142] border border-[#c86142]/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#c86142] animate-pulse" />
                  Mutex Held
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#2c2f35] text-[#a19d95] border border-white/[0.06]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#a19d95]" />
                  Booked
                </span>
              </div>
            </div>

            {/* North Entrance Archway Indicator */}
            <div className="w-full flex items-center justify-center gap-2 py-2 mb-4 rounded-lg bg-[#141517]/60 border border-dashed border-white/[0.1] text-[11px] font-mono text-[#a19d95]">
              <FontAwesomeIcon icon={faDoorOpen} className="text-[#c86142]" />
              <span>NORTH MAIN ATRIUM & REGISTRATION ENTRANCE</span>
            </div>

            {/* 2D Booths Interactive Architectural Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 min-h-[380px] p-2 sm:p-3 rounded-xl bg-[#141517]/70 border border-white/[0.04]">
              {currentHall.booths.map((booth) => {
                const isSelected = selectedBooth.id === booth.id;
                const isAvail = booth.status === 'available';
                const isHeld = booth.status === 'held';
                const isBooked = booth.status === 'booked';

                return (
                  <button
                    key={booth.id}
                    onClick={() => {
                      setSelectedBooth(booth);
                      if (booth.status !== 'held') {
                        setIsHolding(false);
                        setCountdown(120);
                      }
                    }}
                    className={cn(
                      'group relative rounded-xl p-3 sm:p-4 transition-all duration-300 text-left flex flex-col justify-between cursor-pointer border select-none',
                      booth.colSpan,
                      booth.rowSpan,
                      isSelected
                        ? 'ring-2 ring-[#c86142] shadow-xl shadow-[#c86142]/20 scale-[1.01]'
                        : 'hover:scale-[1.01]',
                      isAvail &&
                        'bg-[#16a34a]/10 hover:bg-[#16a34a]/20 border-[#16a34a]/40 hover:border-[#16a34a]',
                      isHeld &&
                        'bg-[#c86142]/15 hover:bg-[#c86142]/25 border-[#c86142]/50 hover:border-[#c86142] animate-pulse',
                      isBooked &&
                        'bg-[#1f2227]/70 hover:bg-[#25282f] border-white/[0.08] opacity-75'
                    )}
                  >
                    {/* Top Row: Booth ID & Status Icon */}
                    <div className="flex items-center justify-between w-full mb-2">
                      <span className="font-mono font-bold text-xs sm:text-sm text-[#f4f1eb] tracking-tight">
                        {booth.id}
                      </span>
                      {isAvail && (
                        <FontAwesomeIcon
                          icon={faCircleCheck}
                          className="w-3.5 h-3.5 text-[#16a34a]"
                        />
                      )}
                      {isHeld && (
                        <div className="flex items-center gap-1 text-[10px] font-mono text-[#c86142] font-bold">
                          <FontAwesomeIcon icon={faLock} className="w-3 h-3 text-[#c86142]" />
                          <span>{countdown}s</span>
                        </div>
                      )}
                      {isBooked && (
                        <FontAwesomeIcon
                          icon={faShieldHalved}
                          className="w-3.5 h-3.5 text-[#a19d95]"
                        />
                      )}
                    </div>

                    {/* Middle: Tier & Dimensions */}
                    <div className="my-1">
                      <span className="block text-[11px] sm:text-xs font-semibold text-[#f4f1eb] truncate">
                        {booth.tier}
                      </span>
                      <span className="block text-[10px] text-[#a19d95] font-mono">
                        {booth.dimensions} • {booth.sqft} sq ft
                      </span>
                      {isBooked && (
                        <span className="block text-[10px] text-[#c86142] font-semibold truncate mt-1">
                          {booth.company}
                        </span>
                      )}
                    </div>

                    {/* Bottom Row: Price or Reserved Tag */}
                    <div className="mt-2 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono">
                      {isBooked ? (
                        <span className="text-[10px] text-[#a19d95] uppercase">Reserved</span>
                      ) : (
                        <span className="font-bold text-[#f4f1eb]">
                          ${booth.price.toLocaleString()}
                        </span>
                      )}
                      <span className="text-[10px] text-[#a19d95] group-hover:text-[#c86142] transition-colors">
                        Inspect →
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom Emergency & South Boulevard Indicator */}
            <div className="mt-4 flex flex-wrap items-center justify-between text-[10px] font-mono text-[#a19d95] pt-3 border-t border-white/[0.08]">
              <span className="flex items-center gap-1.5">
                <FontAwesomeIcon icon={faTowerBroadcast} className="text-[#16a34a]" />
                Live Socket.io Synced • 18ms latency
              </span>
              <span>SOUTH EXHIBITOR LOADING DOCK 02</span>
            </div>
          </div>

          {/* Right Canvas: Aceternity Card Spotlight Interactive Booth Drawer (Span 4 Cols) */}
          <div className="lg:col-span-4 h-full">
            <CardSpotlight color="#c86142" className="h-full flex flex-col justify-between min-h-[460px]">
              <div>
                {/* Drawer Top Header Badge */}
                <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#c86142] animate-pulse" />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#a19d95]">
                      Booth Inspector
                    </span>
                  </div>
                  <span
                    className={cn(
                      'text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full uppercase',
                      selectedBooth.status === 'available' &&
                        'bg-[#16a34a]/15 text-[#16a34a] border border-[#16a34a]/30',
                      selectedBooth.status === 'held' &&
                        'bg-[#c86142]/15 text-[#c86142] border border-[#c86142]/30',
                      selectedBooth.status === 'booked' &&
                        'bg-[#2c2f35] text-[#a19d95] border border-white/[0.08]'
                    )}
                  >
                    {selectedBooth.status === 'available' && 'Ready to Reserve'}
                    {selectedBooth.status === 'held' && 'Mutex Held'}
                    {selectedBooth.status === 'booked' && 'Occupied'}
                  </span>
                </div>

                {/* Booth Title & Specs */}
                <div>
                  <div className="flex items-baseline justify-between mb-1">
                    <h3 className="text-2xl sm:text-3xl font-bold font-display text-[#f4f1eb]">
                      {selectedBooth.id}
                    </h3>
                    <span className="text-xl sm:text-2xl font-bold text-[#c86142] font-mono">
                      ${selectedBooth.price.toLocaleString()}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-[#f4f1eb]">
                    {selectedBooth.title}
                  </span>
                  <div className="flex items-center gap-3 text-xs text-[#a19d95] font-mono mt-2 pb-4 border-b border-white/[0.08]">
                    <span>Dimensions: {selectedBooth.dimensions}</span>
                    <span>•</span>
                    <span>Total: {selectedBooth.sqft} sq ft</span>
                  </div>
                </div>

                {/* Occupant Info if Booked or Held */}
                {selectedBooth.company && (
                  <div className="my-4 p-3.5 rounded-xl bg-[#222428]/70 border border-white/[0.08]">
                    <span className="text-[10px] font-mono text-[#a19d95] block mb-1">
                      ASSIGNED EXHIBITOR ENTITY
                    </span>
                    <span className="text-sm font-bold text-[#f4f1eb] flex items-center gap-2">
                      <FontAwesomeIcon icon={faBuildingUser} className="text-[#c86142] w-3.5 h-3.5" />
                      {selectedBooth.company}
                    </span>
                  </div>
                )}

                {/* Included Infrastructure Amenities */}
                <div className="my-5">
                  <span className="text-[11px] font-mono text-[#a19d95] uppercase block mb-3">
                    Provisioned Hall Infrastructure
                  </span>
                  <ul className="space-y-2 text-xs text-[#f4f1eb]">
                    {selectedBooth.amenities.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2.5">
                        <FontAwesomeIcon icon={faSquareCheck} className="text-[#16a34a] w-3.5 h-3.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                    <li className="flex items-center gap-2.5">
                      <FontAwesomeIcon icon={faPlug} className="text-[#c86142] w-3.5 h-3.5 shrink-0" />
                      <span>Zero Interruption Guaranteed Power Grid</span>
                    </li>
                  </ul>
                </div>

                {/* Active Mutex Countdown Banner if Holding */}
                {isHolding && (
                  <div className="p-3.5 rounded-xl bg-[#c86142]/15 border border-[#c86142]/40 text-xs text-[#f4f1eb] mb-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold flex items-center gap-1.5 text-[#c86142]">
                        <FontAwesomeIcon icon={faLock} />
                        Distributed Mutex Active
                      </span>
                      <span className="font-mono font-bold text-sm text-[#f4f1eb]">
                        {Math.floor(countdown / 60)}:
                        {countdown % 60 < 10 ? `0${countdown % 60}` : countdown % 60}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#a19d95] block">
                      Guaranteed race-condition immunity. Complete checkout before timer lapses.
                    </span>
                  </div>
                )}
              </div>

              {/* Actions Area */}
              <div className="pt-4 border-t border-white/[0.08]">
                {selectedBooth.status === 'available' && !isHolding && (
                  <button
                    onClick={handleHoldBooth}
                    className="w-full py-3.5 px-5 rounded-full bg-[#c86142] hover:bg-[#d87253] active:scale-95 text-white font-semibold text-xs sm:text-sm transition-all shadow-xl shadow-[#c86142]/30 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faBolt} />
                    <span>Simulate 120s Mutex Hold</span>
                    <FontAwesomeIcon icon={faArrowRight} className="ml-1 text-xs" />
                  </button>
                )}

                {isHolding && (
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => alert(`Proceeding to exhibitor contract for ${selectedBooth.id}...`)}
                      className="w-full py-3 px-5 rounded-full bg-[#16a34a] hover:bg-[#18b853] active:scale-95 text-white font-semibold text-xs sm:text-sm transition-all shadow-lg shadow-[#16a34a]/30 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faBuildingCircleCheck} />
                      <span>Proceed to Instant Checkout</span>
                    </button>
                    <button
                      onClick={handleReleaseHold}
                      className="w-full py-2 px-4 rounded-full bg-[#222428] hover:bg-[#2c2f35] text-[#a19d95] hover:text-[#f4f1eb] font-mono text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer border border-white/[0.06]"
                    >
                      <FontAwesomeIcon icon={faRotateLeft} />
                      <span>Release Mutex Lock Early</span>
                    </button>
                  </div>
                )}

                {selectedBooth.status === 'booked' && (
                  <div className="w-full py-3 px-4 rounded-full bg-[#1f2227] text-[#a19d95] font-mono text-xs text-center border border-white/[0.06]">
                    Allocation Confirmed by Exhibitor
                  </div>
                )}

                {selectedBooth.status === 'held' && !isHolding && (
                  <div className="w-full py-3 px-4 rounded-full bg-[#c86142]/20 text-[#c86142] font-mono text-xs text-center border border-[#c86142]/30">
                    Currently Locked by another Concurrent Client
                  </div>
                )}
              </div>
            </CardSpotlight>
          </div>

        </div>

        {/* 3. Real-Time Concurrency Event Stream Ticker (Bottom Bar) */}
        <div className="mt-8 sm:mt-12 p-3 sm:p-4 rounded-xl bg-[#16181b]/55 backdrop-blur-2xl border border-white/[0.08] shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-ping" />
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#f4f1eb]">
                Live Concurrency Stream
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar">
              {liveEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#222428]/70 border border-white/[0.06] text-xs font-mono shrink-0"
                >
                  <span className="text-[#f4f1eb] font-semibold">{evt.company}</span>
                  <span className="text-[#c86142]">[{evt.booth}]</span>
                  <span className="text-[#a19d95] text-[10px]">{evt.action}</span>
                  <span className="text-[#a19d95]/70 text-[9px]">• {evt.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
