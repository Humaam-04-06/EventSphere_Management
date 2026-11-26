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
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-app/80 via-app/15 to-app/55 dark:from-[#11140f]/80 dark:via-[#11140f]/15 dark:to-[#11140f]/60"
        aria-hidden="true"
      />

      {/* Foreground Vertical Stack: Top TextRevealCard Heading + Centered Form Card */}
      <div className="pointer-events-none relative z-20 w-full max-w-2xl mx-auto flex flex-col items-center gap-6 sm:gap-8">
        <div className="pointer-events-auto w-full flex justify-center">
          <TextRevealCard
            text={revealBase}
            revealText={revealHidden}
            className="w-full max-w-2xl p-5 sm:p-8 rounded-2xl shadow-2xl border-white/15"
          >
            <TextRevealCardTitle>{revealTitle}</TextRevealCardTitle>
            <TextRevealCardDescription>{revealDescription}</TextRevealCardDescription>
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
