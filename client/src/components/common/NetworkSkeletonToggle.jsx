import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWifi } from '@fortawesome/free-solid-svg-icons';
import { cn } from '@/lib/utils';
import { SkeletonContext, useSkeletonMode } from '@/lib/skeleton';

export function SkeletonProvider({ children }) {
  const [forceSkeleton, setForceSkeleton] = useState(false);
  const toggleForceSkeleton = () => setForceSkeleton((prev) => !prev);

  return (
    <SkeletonContext.Provider value={{ forceSkeleton, toggleForceSkeleton }}>
      {children}
    </SkeletonContext.Provider>
  );
}

export function NetworkSkeletonToggle() {
  const { forceSkeleton, toggleForceSkeleton } = useSkeletonMode();

  return (
    <div className="fixed bottom-20 sm:bottom-6 right-3 sm:right-6 z-50">
      <button
        type="button"
        onClick={toggleForceSkeleton}
        className="group flex items-center gap-2 px-3 py-1.5 rounded-full bg-sidebar/95 hover:bg-surface border border-subtle hover:border-brand text-[11px] font-sans text-ink-secondary hover:text-ink-primary shadow-sm transition-colors cursor-pointer backdrop-blur-md"
        title="Toggle slow network skeleton screen simulation"
      >
        <FontAwesomeIcon
          icon={faWifi}
          className={cn('w-3 h-3 text-brand-deep', forceSkeleton && 'animate-pulse')}
        />
        <span className="hidden xs:inline font-medium">
          {forceSkeleton ? 'Slow 3G Mode' : 'Live Sync'}
        </span>
        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-hover text-brand-deep font-semibold">
          {forceSkeleton ? 'Skeleton ON' : 'Preview'}
        </span>
      </button>
    </div>
  );
}
