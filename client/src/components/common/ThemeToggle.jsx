import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSun, faMoon } from '@fortawesome/free-solid-svg-icons';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';

export default function ThemeToggle({ className, compact = false }) {
  const { isDark, toggle } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={toggle}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-surface/95 hover:bg-surface-hover border border-subtle hover:border-brand text-ink-primary transition-all shadow-sm shadow-ink-primary/10 backdrop-blur-md cursor-pointer select-none active:scale-95',
        compact ? 'p-1 pr-2.5 text-[11px] font-sans font-semibold' : 'p-1 pr-3 text-xs font-sans font-semibold',
        className
      )}
    >
      <span
        className={cn(
          'inline-flex items-center rounded-full p-0.5 bg-app border border-subtle/70 gap-0.5 transition-colors',
          compact ? 'text-[10px]' : 'text-[11px]'
        )}
      >
        <span
          className={cn(
            'inline-flex items-center justify-center rounded-full transition-all duration-200',
            compact ? 'w-5 h-5' : 'w-6 h-6',
            !isDark ? 'bg-camel text-on-camel shadow-sm' : 'text-ink-muted'
          )}
        >
          <FontAwesomeIcon icon={faSun} className="w-3 h-3" />
        </span>
        <span
          className={cn(
            'inline-flex items-center justify-center rounded-full transition-all duration-200',
            compact ? 'w-5 h-5' : 'w-6 h-6',
            isDark ? 'bg-brand text-on-brand shadow-sm' : 'text-ink-muted'
          )}
        >
          <FontAwesomeIcon icon={faMoon} className="w-3 h-3" />
        </span>
      </span>
      <span className="text-ink-primary whitespace-nowrap">
        {isDark ? 'Dark' : 'Light'}
      </span>
    </button>
  );
}
