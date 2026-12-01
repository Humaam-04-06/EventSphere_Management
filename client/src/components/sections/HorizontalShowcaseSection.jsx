import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { useTheme } from '@/lib/theme';
import { getDevicePerformanceProfile } from '@/lib/performance';

const SHOWCASE_TILES = {
  keynote: {
    id: 'keynote',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
    caption: 'Keynote Arena • Hall A',
  },
  robotics: {
    id: 'robotics',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=900&q=80',
    caption: 'Robotics Pavilion • Bay B12',
  },
  concourse: {
    id: 'concourse',
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80',
    caption: 'Concourse Ops • 24 Live Gates',
  },
  builders: {
    id: 'builders',
    image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=80',
    caption: 'Developer Summit • Stage 02',
  },
  turnstile: {
    id: 'turnstile',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80',
    caption: 'Turnstile Ingress • NFC EV3',
    badgeText: '12MS SLA',
  },
  centerpiece: {
    id: 'centerpiece',
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80',
    caption: 'World Robotics • Moscone Center',
  },
  launchpad: {
    id: 'launchpad',
    image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1000&q=80',
    caption: 'Seed Launchpad • Hall C',
  },
  networking: {
    id: 'networking',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
    caption: 'B2B Lounge • Executive Forum',
  },
  reception: {
    id: 'reception',
    image: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=900&q=80',
    caption: 'Global Closing • North Atrium',
  },
};

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80';

function PhotoTile({
  image,
  caption,
  badgeText,
  aspectClass = 'aspect-[3/4]',
  widthClass = 'w-[17rem] md:w-[22rem]',
}) {
  return (
    <div className={`group relative flex flex-col gap-2.5 ${widthClass} shrink-0`}>
      <div className={`relative w-full ${aspectClass} overflow-hidden rounded-xl bg-[#3b3c38]/25 shadow-lg`}>
        <img
          src={image}
          alt={caption}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        {badgeText && (
          <div className="absolute top-3 left-3 bg-[#d2ff00] text-[#282c20] rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 shadow-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#282c20] animate-pulse" />
            <span className="font-mona font-black text-xs leading-none tracking-tight">{badgeText}</span>
          </div>
        )}
      </div>
      <span className="text-[11px] font-mona font-bold uppercase tracking-[0.12em] opacity-80">
        {caption}
      </span>
    </div>
  );
}

export default function HorizontalShowcaseSection() {
  const trackRef = useRef(null);
  const { isDark } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const perf = getDevicePerformanceProfile();
  const useCompactCarousel = shouldReduceMotion || perf.isLowSpec || perf.isCoarsePointer;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  // Smooth horizontal scrub tied directly to vertical scroll
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-66%']);

  // Lando Norris signature scroll-driven color inversion (#282c20 <-> #f4f4ed)
  const bgColor = useTransform(
    scrollYProgress,
    [0, 0.25, 0.58, 1],
    isDark
      ? ['#282c20', '#282c20', '#f4f4ed', '#f4f4ed']
      : ['#f4f4ed', '#f4f4ed', '#282c20', '#282c20']
  );
  const textColor = useTransform(
    scrollYProgress,
    [0, 0.25, 0.58, 1],
    isDark
      ? ['#dde1d2', '#dde1d2', '#282c20', '#282c20']
      : ['#282c20', '#282c20', '#f4f4ed', '#f4f4ed']
  );

  if (useCompactCarousel) {
    return (
      <section className="relative z-10 w-full bg-surface-deep text-ink-primary py-14 px-4 sm:px-5 border-t border-subtle/30">
        <div className="max-w-7xl mx-auto flex flex-col gap-6">
          <div className="max-w-xl">
            <p className="font-mona font-bold text-2xl sm:text-3xl leading-[1.1] tracking-tight">
              Every{' '}
              <span className="font-brier text-[#b2c73a] font-bold">hall</span>,{' '}
              <span className="font-brier text-[#b2c73a] font-bold">stage</span>, and exhibitor zone connected live.
            </p>
          </div>
          <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory">
            {Object.values(SHOWCASE_TILES).map((item) => (
              <div key={item.id} className="snap-start shrink-0">
                <PhotoTile
                  image={item.image}
                  caption={item.caption}
                  badgeText={item.badgeText}
                  aspectClass="aspect-[4/5]"
                  widthClass="w-[72vw] sm:w-[20rem]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <motion.section
      id="expo-reel"
      ref={trackRef}
      style={{ backgroundColor: bgColor, color: textColor }}
      className="relative z-10 w-full md:h-[320vh] overflow-x-clip border-t border-subtle/30"
    >
      {/* Desktop Sticky Horizontal Viewport */}
      <div className="hidden md:flex sticky top-0 h-screen w-full overflow-hidden flex-col justify-center">
        {/* Top Track Indicator */}
        <div className="w-full max-w-7xl mx-auto px-8 mb-6 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-mona font-bold uppercase tracking-[0.18em] opacity-80">
            <span className="w-2 h-2 rounded-full bg-[#d2ff00] ring-2 ring-[#282c20]/20" />
            <span>Expo Venue Showcase</span>
          </div>
          <div className="w-40 h-[3px] rounded-full bg-current/15 overflow-hidden">
            <motion.div
              style={{ scaleX: scrollYProgress }}
              className="h-full w-full origin-left bg-[#d2ff00]"
            />
          </div>
        </div>

        <motion.div
          style={{ x }}
          className="flex items-stretch gap-16 lg:gap-24 pl-[10vw] pr-[12vw] h-[74vh] will-change-transform"
        >
          {/* Column 1: Keynote top, Robotics bottom */}
          <div className="flex flex-col justify-between h-full py-2">
            <PhotoTile
              image={SHOWCASE_TILES.keynote.image}
              caption={SHOWCASE_TILES.keynote.caption}
              aspectClass="aspect-[4/5]"
              widthClass="w-[17rem] lg:w-[20rem]"
            />
            <div className="ml-20">
              <PhotoTile
                image={SHOWCASE_TILES.robotics.image}
                caption={SHOWCASE_TILES.robotics.caption}
                aspectClass="aspect-[4/3]"
                widthClass="w-[16rem] lg:w-[19rem]"
              />
            </div>
          </div>

          {/* Column 2: Signature Mona+Brier Quote top, Concourse bottom */}
          <div className="flex flex-col justify-between h-full py-4">
            <div className="max-w-[22rem] flex flex-col gap-3">
              <p className="font-mona font-bold text-2xl lg:text-[2.1rem] leading-[1.06] tracking-tight">
                Every{' '}
                <span className="font-brier text-[#b2c73a] font-bold">hall</span>,{' '}
                <span className="font-brier text-[#b2c73a] font-bold">stage</span>, and exhibitor zone connected live.
              </p>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] opacity-65">
                EventSphere Architecture
              </span>
            </div>
            <PhotoTile
              image={SHOWCASE_TILES.concourse.image}
              caption={SHOWCASE_TILES.concourse.caption}
              aspectClass="aspect-[16/10]"
              widthClass="w-[23rem] lg:w-[27rem]"
            />
          </div>

          {/* Column 3: Builders top-offset, Turnstile Badge bottom */}
          <div className="flex flex-col justify-between h-full py-2">
            <div className="-ml-8">
              <PhotoTile
                image={SHOWCASE_TILES.builders.image}
                caption={SHOWCASE_TILES.builders.caption}
                aspectClass="aspect-[3/4]"
                widthClass="w-[16rem] lg:w-[19rem]"
              />
            </div>
            <div className="ml-6">
              <PhotoTile
                image={SHOWCASE_TILES.turnstile.image}
                caption={SHOWCASE_TILES.turnstile.caption}
                badgeText={SHOWCASE_TILES.turnstile.badgeText}
                aspectClass="aspect-[4/3]"
                widthClass="w-[21rem] lg:w-[25rem]"
              />
            </div>
          </div>

          {/* Column 4: Tall Flagship Centerpiece Tile */}
          <div className="flex flex-col justify-end h-full pb-4">
            <PhotoTile
              image={SHOWCASE_TILES.centerpiece.image}
              caption={SHOWCASE_TILES.centerpiece.caption}
              aspectClass="aspect-[3/4]"
              widthClass="w-[22rem] lg:w-[27rem]"
            />
          </div>

          {/* Column 5: Launchpad top, Second Dual-Font Quote bottom */}
          <div className="flex flex-col justify-between h-full py-2">
            <PhotoTile
              image={SHOWCASE_TILES.launchpad.image}
              caption={SHOWCASE_TILES.launchpad.caption}
              aspectClass="aspect-[4/3]"
              widthClass="w-[22rem] lg:w-[26rem]"
            />
            <div className="max-w-[27rem] flex flex-col gap-3 pb-4">
              <p className="font-mona font-bold text-xl lg:text-[1.75rem] leading-[1.12] tracking-tight">
                Seamless{' '}
                <span className="font-brier text-[#b2c73a] font-bold">badge check-in</span> and{' '}
                <span className="font-brier text-[#b2c73a] font-bold">conflict-free</span> booth management across every floor.
              </p>
            </div>
          </div>

          {/* Column 6: Executive Networking top, Closing Reception bottom */}
          <div className="flex flex-col justify-between h-full py-4">
            <div className="pt-10">
              <PhotoTile
                image={SHOWCASE_TILES.networking.image}
                caption={SHOWCASE_TILES.networking.caption}
                aspectClass="aspect-[4/3]"
                widthClass="w-[19rem] lg:w-[23rem]"
              />
            </div>
            <div className="-ml-10">
              <PhotoTile
                image={SHOWCASE_TILES.reception.image}
                caption={SHOWCASE_TILES.reception.caption}
                aspectClass="aspect-[3/4]"
                widthClass="w-[16rem] lg:w-[19rem]"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Mobile Touch Carousel with Alternating Contrast Band */}
      <div className="md:hidden bg-surface-deep text-ink-primary py-16 px-5 flex flex-col gap-10">
        <div className="flex flex-col gap-3">
          <p className="font-mona font-bold text-2xl leading-[1.1] tracking-tight">
            It doesn’t matter{' '}
            <span className="font-brier text-[#b2c73a] font-bold">where</span> your expo starts, it’s{' '}
            <span className="font-brier text-[#b2c73a] font-bold">how</span> every hall connects.
          </p>
        </div>

        <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory -mx-5 px-5">
          {Object.values(SHOWCASE_TILES).map((item) => (
            <div key={item.id} className="snap-start shrink-0">
              <PhotoTile
                image={item.image}
                caption={item.caption}
                badgeText={item.badgeText}
                aspectClass="aspect-[4/5]"
                widthClass="w-[72vw]"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <p className="font-mona font-bold text-xl leading-[1.15] tracking-tight">
            Sub-{' '}
            <span className="font-brier text-[#b2c73a] font-bold">180ms</span> edge turnstiles and{' '}
            <span className="font-brier text-[#b2c73a] font-bold">zero</span> booth lock collisions across every convention hall.
          </p>
        </div>
      </div>
    </motion.section>
  );
}
