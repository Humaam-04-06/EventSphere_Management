import React, { useMemo } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  IconIdBadge2,
  IconBuildingStore,
  IconShieldCheck,
} from '@tabler/icons-react';
import StainedGlass from '@/components/originkit/ui/stained-glass';
import {
  TextRevealCard,
  TextRevealCardTitle,
  TextRevealCardDescription,
} from '@/components/ui/text-reveal-card';
import { cn } from '@/lib/utils';
import { resolveCssColor, useTheme } from '@/lib/theme';

const ROLE_OPTIONS = [
  { id: 'attendee', label: 'Attendee', Icon: IconIdBadge2 },
  { id: 'exhibitor', label: 'Exhibitor', Icon: IconBuildingStore },
  { id: 'admin', label: 'Organizer', Icon: IconShieldCheck },
];

export function BottomGradient() {
  return (
    <>
      <span className="absolute inset-x-0 -bottom-px block h-px w-full bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-0 transition duration-500 group-hover/btn:opacity-100" />
      <span className="absolute inset-x-10 -bottom-px mx-auto block h-px w-1/2 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 blur-sm transition duration-500 group-hover/btn:opacity-100" />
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
      className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-zinc-900 border border-neutral-200/80 dark:border-zinc-800 mb-6 select-none"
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
                ? 'bg-white dark:bg-zinc-800 text-neutral-900 dark:text-white shadow-sm border border-neutral-200 dark:border-zinc-700 font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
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

  const glassConfig = useMemo(() => {
    if (isDark) {
      return {
        palette: [
          resolveCssColor('--color-camel', '#f1bf98'),
          resolveCssColor('--color-accent', '#e1f4cb'),
          resolveCssColor('--color-sage', '#bacba9'),
          resolveCssColor('--border-subtle', '#3f4739'),
          '#8a5125',
          resolveCssColor('--status-danger', '#df7866'),
        ],
        lead: resolveCssColor('--bg-surface-deep', '#11140f'),
        lightColor: resolveCssColor('--color-accent', '#e1f4cb'),
        backlight: 7,
        lightRadius: 6,
        contrast: 15,
      };
    }

    return {
      palette: [
        resolveCssColor('--color-camel', '#f1bf98'),
        resolveCssColor('--color-accent', '#e1f4cb'),
        resolveCssColor('--color-sage', '#bacba9'),
        resolveCssColor('--bg-surface-deep', '#e6ece0'),
        resolveCssColor('--color-sage-hover', '#a7bb94'),
        '#f5cca9',
      ],
      lead: resolveCssColor('--text-secondary', '#555c4e'),
      lightColor: resolveCssColor('--bg-app', '#f9faf7'),
      backlight: 11,
      lightRadius: 9,
      contrast: 8,
    };
  }, [isDark]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-app text-ink-primary flex flex-col items-center justify-center pt-24 sm:pt-28 pb-28 px-4 sm:px-6">
      {/* Originkit WebGL Stained Glass Background styled with EventSphere palette */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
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
      </div>

      {/* Subtle readability scrim preserving fixed TopHeader contrast while letting stained glass lead light shine */}
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-app/80 via-app/30 to-app/60 dark:from-[#11140f]/80 dark:via-[#11140f]/25 dark:to-[#11140f]/60"
        aria-hidden="true"
      />

      {/* Foreground Vertical Stack: Borderless Top TextRevealCard Heading + Centered Form Card */}
      <div className="pointer-events-none relative z-20 w-full max-w-2xl mx-auto flex flex-col items-center gap-4 sm:gap-6">
        <div className="pointer-events-auto w-full flex justify-center">
          <TextRevealCard
            variant="transparent"
            text={revealBase}
            revealText={revealHidden}
            starColor={isDark ? '#e1f4cb' : '#3f4739'}
            className="w-full max-w-2xl text-center"
            trackClassName="h-24 sm:h-28 justify-center"
            textClassName="w-full text-center text-2xl sm:text-4xl md:text-[3rem] py-4 font-display font-bold text-ink-primary/80 dark:text-[#e1f4cb]/75 drop-shadow-[0_2px_10px_rgba(249,250,247,0.75)] dark:drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)] whitespace-nowrap"
            revealTextClassName="w-full text-center text-2xl sm:text-4xl md:text-[3rem] py-4 font-display font-bold text-[#22271e] dark:text-[#e1f4cb] drop-shadow-[0_2px_12px_rgba(249,250,247,0.95)] dark:drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)] whitespace-nowrap"
            dividerClassName="h-24 sm:h-28 w-[6px] via-[#3f4739]/80 dark:via-[#f1bf98]/90"
          >
            <TextRevealCardTitle className="text-sm sm:text-base font-semibold uppercase tracking-widest text-ink-primary dark:text-[#e1f4cb] mb-1 drop-shadow-[0_1px_6px_rgba(249,250,247,0.8)] dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              {revealTitle}
            </TextRevealCardTitle>
            <TextRevealCardDescription className="text-xs sm:text-sm text-ink-secondary dark:text-[#bacba9] drop-shadow-[0_1px_6px_rgba(249,250,247,0.8)] dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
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
