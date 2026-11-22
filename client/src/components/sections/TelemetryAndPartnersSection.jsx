import React from 'react';
import { InfiniteSlider } from '@/components/motion-primitives/infinite-slider';
import { LampContainer } from '@/components/ui/lamp';
import { Cover } from '@/components/ui/cover';
import { AnimatedNumber } from '@/components/core/animated-number';
import { InView } from '@/components/core/in-view';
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
} from '@fortawesome/free-solid-svg-icons';

export default function TelemetryAndPartnersSection() {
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

  return (
    <section id="telemetry" className="relative w-full bg-[#141517] overflow-hidden border-t border-[#30343a]/40 pt-16 sm:pt-20">
      {/* 1. Global Venues Infinite Marquee (Slows on Hover) */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 mb-12 sm:mb-16">
        <div className="text-center mb-6">
          <span className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#a19d95]">
            Trusted by Premier International Expo Centers & Trade Authorities
          </span>
        </div>

        {/* Infinite Slider: speed 45, speedOnHover 15 (Slows down smoothly on hover) */}
        <div className="relative w-full overflow-hidden mask-fade-edges">
          {/* Subtle lateral gradient edge masks */}
          <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-r from-[#141517] to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-28 bg-gradient-to-l from-[#141517] to-transparent z-10 pointer-events-none" />

          <InfiniteSlider
            gap={20}
            speed={45}
            speedOnHover={15}
            className="py-2"
          >
            {venues.map((venue, idx) => (
              <div
                key={idx}
                className="group inline-flex items-center gap-3.5 px-5 py-3 rounded-xl bg-[#1a1c1e]/90 hover:bg-[#222428] border border-[#30343a] hover:border-[#c86142]/60 shadow-lg shadow-black/40 transition-all duration-300 cursor-pointer select-none shrink-0"
              >
                <div className="w-8 h-8 rounded-lg bg-[#222428] border border-[#30343a] flex items-center justify-center text-[#c86142] group-hover:scale-105 transition-transform">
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

      {/* 2. Aceternity Lamp Section Header (Terracotta Glow + Cover Highlight) */}
      <LampContainer className="pt-6 sm:pt-10 pb-16 sm:pb-24">
        {/* Eyebrow Pill */}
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

        {/* Subtitle */}
        <p className="mt-6 text-sm sm:text-base md:text-lg text-[#a19d95] max-w-2xl text-center leading-relaxed font-normal px-4">
          Architected specifically for high-volume trade shows, multi-hall industrial summits, and mega-pavilions where booth allocation latency and conflict disputes are completely unacceptable.
        </p>

        {/* 3. The 4 Enterprise Stats Bento Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 w-full max-w-6xl mx-auto mt-12 sm:mt-16 px-2">
          {/* Card 1: Global Expos */}
          <InView
            variants={{
              hidden: { opacity: 0, y: 25 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="group relative p-6 rounded-2xl bg-[#1a1c1e]/90 hover:bg-[#222428] border border-[#30343a] hover:border-[#c86142]/60 shadow-xl shadow-black/50 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#222428] border border-[#30343a] flex items-center justify-center text-[#c86142] group-hover:scale-110 transition-transform">
                  <FontAwesomeIcon icon={faGlobe} className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-[#c86142]/15 text-[#c86142] border border-[#c86142]/30">
                  +28% YoY
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-bold font-display text-[#f4f1eb] tracking-tight flex items-baseline gap-1">
                <AnimatedNumber value={128} />
                <span className="text-[#c86142]">+</span>
              </div>
              <h3 className="text-sm font-semibold text-[#f4f1eb] mt-1">Global Expos & Summits</h3>
              <p className="text-xs text-[#a19d95] mt-2 leading-relaxed">
                Organized across 32 international convention centers with automated multi-hall floor synchronization.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#30343a]/60 flex items-center justify-between text-[11px] font-mono text-[#a19d95]">
              <span>Coverage</span>
              <span className="text-[#f4f1eb] font-medium">32 Countries</span>
            </div>
          </InView>

          {/* Card 2: Booths Allocated */}
          <InView
            variants={{
              hidden: { opacity: 0, y: 25 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="group relative p-6 rounded-2xl bg-[#1a1c1e]/90 hover:bg-[#222428] border border-[#30343a] hover:border-[#c86142]/60 shadow-xl shadow-black/50 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#222428] border border-[#30343a] flex items-center justify-center text-[#d87253] group-hover:scale-110 transition-transform">
                  <FontAwesomeIcon icon={faLayerGroup} className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-[#16a34a]/15 text-[#16a34a] border border-[#16a34a]/30">
                  99.98% Filled
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-bold font-display text-[#f4f1eb] tracking-tight flex items-baseline gap-1">
                <AnimatedNumber value={14250} />
                <span className="text-[#c86142]">+</span>
              </div>
              <h3 className="text-sm font-semibold text-[#f4f1eb] mt-1">Verified Booths Reserved</h3>
              <p className="text-xs text-[#a19d95] mt-2 leading-relaxed">
                Self-service exhibitor allocation with instant invoice clearance and real-time floor plan updates.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#30343a]/60 flex items-center justify-between text-[11px] font-mono text-[#a19d95]">
              <span>Latency</span>
              <span className="text-[#f4f1eb] font-medium">&lt; 0.2s Booking</span>
            </div>
          </InView>

          {/* Card 3: Zero Double Bookings */}
          <InView
            variants={{
              hidden: { opacity: 0, y: 25 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="group relative p-6 rounded-2xl bg-[#1a1c1e]/90 hover:bg-[#222428] border border-[#30343a] hover:border-[#16a34a]/60 shadow-xl shadow-black/50 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#222428] border border-[#30343a] flex items-center justify-center text-[#16a34a] group-hover:scale-110 transition-transform">
                  <FontAwesomeIcon icon={faCircleCheck} className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-[#16a34a]/15 text-[#16a34a] border border-[#16a34a]/30">
                  ACID Mutex
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-bold font-display text-[#f4f1eb] tracking-tight flex items-baseline gap-1">
                <AnimatedNumber value={0} />
                <span className="text-[#16a34a] text-lg font-mono ml-1">COLLISIONS</span>
              </div>
              <h3 className="text-sm font-semibold text-[#f4f1eb] mt-1">Double-Booking Incidents</h3>
              <p className="text-xs text-[#a19d95] mt-2 leading-relaxed">
                Zero race conditions guaranteed by Redis distributed temporary locks and MongoDB ACID session transactions.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#30343a]/60 flex items-center justify-between text-[11px] font-mono text-[#a19d95]">
              <span>Guarantee</span>
              <span className="text-[#16a34a] font-medium">100% Conflict-Free</span>
            </div>
          </InView>

          {/* Card 4: QR Badges Scanned */}
          <InView
            variants={{
              hidden: { opacity: 0, y: 25 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="group relative p-6 rounded-2xl bg-[#1a1c1e]/90 hover:bg-[#222428] border border-[#30343a] hover:border-[#c86142]/60 shadow-xl shadow-black/50 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#222428] border border-[#30343a] flex items-center justify-center text-[#c86142] group-hover:scale-110 transition-transform">
                  <FontAwesomeIcon icon={faQrcode} className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-[#c86142]/15 text-[#c86142] border border-[#c86142]/30">
                  HMAC Secured
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-bold font-display text-[#f4f1eb] tracking-tight flex items-baseline gap-1">
                <AnimatedNumber value={480000} />
                <span className="text-[#c86142]">+</span>
              </div>
              <h3 className="text-sm font-semibold text-[#f4f1eb] mt-1">Digital QR Passes Scanned</h3>
              <p className="text-xs text-[#a19d95] mt-2 leading-relaxed">
                Sub-200ms cryptographic gatekeeper verification with anti-passback and dynamic occupancy telemetry.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#30343a]/60 flex items-center justify-between text-[11px] font-mono text-[#a19d95]">
              <span>Validation Speed</span>
              <span className="text-[#f4f1eb] font-medium">&lt; 180ms</span>
            </div>
          </InView>
        </div>
      </LampContainer>
    </section>
  );
}
