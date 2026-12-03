import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  IconIdBadge2,
  IconBuildingStore,
  IconShieldCheck,
} from '@tabler/icons-react';
import {
  TextRevealCard,
  TextRevealCardTitle,
  TextRevealCardDescription,
} from '@/components/ui/text-reveal-card';
import { cn } from '@/lib/utils';
import { resolveCssColor, useTheme } from '@/lib/theme';
import { getDevicePerformanceProfile } from '@/lib/performance';

const StainedGlass = lazy(() => import('@/components/originkit/ui/stained-glass'));

const ROLE_OPTIONS = [
  { id: 'attendee', label: 'Attendee', Icon: IconIdBadge2 },
  { id: 'exhibitor', label: 'Exhibitor', Icon: IconBuildingStore },
  { id: 'admin', label: 'Organizer', Icon: IconShieldCheck },
];

export function BottomGradient() {
  return (
    <>
      <span className="absolute inset-x-0 -bottom-px block h-px w-full bg-gradient-to-r from-transparent via-brand to-transparent opacity-0 transition duration-500 group-hover/btn:opacity-100" />
      <span className="absolute inset-x-10 -bottom-px mx-auto block h-px w-1/2 bg-gradient-to-r from-transparent via-camel to-transparent opacity-0 blur-sm transition duration-500 group-hover/btn:opacity-100" />
    </>
  );
}

export function LabelInputContainer({ children, className }) {
  return (
    <div className={cn('flex w-full flex-col space-y-2', className)}>
      {children}
    </div>
  );
}

export function RoleSelectorTabs({ role, onSelect }) {
  return (
    <div
      role="tablist"
      aria-label="Account role"
      className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-app border border-subtle mb-6 select-none"
    >
      {ROLE_OPTIONS.map(({ id, label, Icon }) => {
        const active = role === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(id)}
            className={cn(
              'py-2 px-2 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5',
              active
                ? 'bg-surface text-brand-deep shadow-sm border border-brand/50 font-semibold'
                : 'text-ink-secondary hover:text-ink-primary'
            )}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function AuthShell({
  revealTitle,
  revealDescription,
  revealBase,
  revealHidden,
  children,
  modal = null,
}) {
  const { isDark } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const perf = getDevicePerformanceProfile();
  const shouldLoadGlass = perf.enableWebGL && !shouldReduceMotion && !perf.prefersReducedMotion;
  const [canMountGlass, setCanMountGlass] = useState(false);

  useEffect(() => {
    if (!shouldLoadGlass) return undefined;
    let cancelled = false;
    const activate = () => {
      if (!cancelled) setCanMountGlass(true);
    };
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(activate, { timeout: 220 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(idleId);
      };
    }
    const timer = window.setTimeout(activate, 100);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [shouldLoadGlass]);

  const glassConfig = useMemo(() => {
    if (isDark) {
      return {
        palette: [
          resolveCssColor('--color-primary', '#d2ff00'),
          resolveCssColor('--color-sage', '#b2c73a'),
          resolveCssColor('--color-camel', '#ff6b00'),
          resolveCssColor('--bg-surface', '#343a26'),
          resolveCssColor('--border-subtle', '#3b3c38'),
          resolveCssColor('--text-secondary', '#dde1d2'),
        ],
        lead: resolveCssColor('--bg-surface-deep', '#111112'),
        lightColor: resolveCssColor('--color-primary', '#d2ff00'),
        backlight: 7,
        lightRadius: 6,
        contrast: 15,
      };
    }

    return {
      palette: [
        resolveCssColor('--color-primary', '#d2ff00'),
        resolveCssColor('--color-sage', '#b2c73a'),
        resolveCssColor('--color-camel', '#ff6b00'),
        resolveCssColor('--bg-surface-deep', '#dde1d2'),
        resolveCssColor('--bg-sidebar', '#ebeee0'),
        resolveCssColor('--text-primary', '#282c20'),
      ],
      lead: resolveCssColor('--text-secondary', '#3b3c38'),
      lightColor: resolveCssColor('--bg-app', '#f4f4ed'),
      backlight: 11,
      lightRadius: 9,
      contrast: 8,
    };
  }, [isDark]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-app text-ink-primary flex flex-col items-center justify-center pt-24 sm:pt-28 pb-28 px-4 sm:px-6">
      {/* Instant CSS Stained-Glass Fallback + Lazy WebGL Stained Glass Background */}
      <div
        className="absolute inset-0 z-0"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(circle at 22% 25%, rgba(210, 255, 0, 0.14), transparent 48%), radial-gradient(circle at 78% 72%, rgba(255, 107, 0, 0.12), transparent 52%)',
        }}
      >
        {shouldLoadGlass && canMountGlass && (
          <Suspense fallback={null}>
            <StainedGlass
              palette={glassConfig.palette}
              lead={glassConfig.lead}
              lightColor={glassConfig.lightColor}
              cellSize={14}
              irregularity={18}
              leadWidth={2}
              backlight={glassConfig.backlight}
              lightRadius={glassConfig.lightRadius}
              contrast={glassConfig.contrast}
              streaks={6}
              speed={shouldReduceMotion ? 0 : 14}
            />
          </Suspense>
        )}
      </div>

      {/* Subtle readability scrim preserving fixed TopHeader contrast while letting stained glass lead light shine */}
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-app/80 via-app/30 to-app/60 dark:from-[#111112]/80 dark:via-[#282c20]/25 dark:to-[#111112]/65"
        aria-hidden="true"
      />

      {/* Foreground Vertical Stack: Borderless Top TextRevealCard Heading + Centered Form Card */}
      <div className="pointer-events-none relative z-20 w-full max-w-2xl mx-auto flex flex-col items-center gap-4 sm:gap-6">
        <div className="pointer-events-auto w-full flex justify-center">
          <TextRevealCard
            variant="transparent"
            text={revealBase}
            revealText={revealHidden}
            starColor={isDark ? '#d2ff00' : '#282c20'}
            className="w-full max-w-2xl text-center"
            trackClassName="h-24 sm:h-28 justify-center"
            textClassName="w-full text-center text-2xl sm:text-4xl md:text-[3rem] py-4 font-display font-bold text-ink-primary/80 dark:text-[#dde1d2]/80 drop-shadow-[0_2px_10px_rgba(244,244,237,0.75)] dark:drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)] whitespace-nowrap"
            revealTextClassName="w-full text-center text-2xl sm:text-4xl md:text-[3rem] py-4 font-brier font-bold text-[#282c20] dark:text-[#d2ff00] drop-shadow-[0_2px_12px_rgba(244,244,237,0.95)] dark:drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)] whitespace-nowrap"
            dividerClassName="h-24 sm:h-28 w-[6px] via-[#282c20]/80 dark:via-[#d2ff00]/90"
          >
            <TextRevealCardTitle className="text-sm sm:text-base font-semibold uppercase tracking-widest text-ink-primary dark:text-[#f4f4ed] mb-1 drop-shadow-[0_1px_6px_rgba(244,244,237,0.8)] dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              {revealTitle}
            </TextRevealCardTitle>
            <TextRevealCardDescription className="text-xs sm:text-sm text-ink-secondary dark:text-[#dde1d2] drop-shadow-[0_1px_6px_rgba(244,244,237,0.8)] dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              {revealDescription}
            </TextRevealCardDescription>
          </TextRevealCard>
        </div>

        <div className="pointer-events-auto w-full flex justify-center">
          {children}
        </div>
      </div>

      {modal}
    </div>
  );
}
