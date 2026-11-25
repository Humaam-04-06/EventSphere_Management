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
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Linen Light Mode' : 'Switch to Obsidian Dark Mode'}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-full bg-surface/90 hover:bg-surface-hover border border-subtle hover:border-brand text-ink-primary transition-all shadow-sm shadow-ink-primary/10 backdrop-blur-md cursor-pointer select-none active:scale-95',
        compact ? 'px-2.5 py-1 text-[11px] font-mono' : 'h-9 px-2.5 sm:px-3 text-xs font-mono font-medium',
        className
      )}
    >
      <FontAwesomeIcon
        icon={isDark ? faSun : faMoon}
        className={cn(
          'w-3.5 h-3.5 transition-transform duration-300',
          isDark ? 'text-bronze-ink' : 'text-brand-deep'
        )}
      />
      <span className={compact ? 'hidden sm:inline text-ink-secondary' : 'hidden md:inline text-ink-secondary'}>
        {isDark ? 'Light' : 'Dark'}
      </span>
    </button>
  );
}
