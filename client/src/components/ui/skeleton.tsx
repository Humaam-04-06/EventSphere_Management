import React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  shimmer?: boolean;
}

export function Skeleton({ className, shimmer = true, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg bg-surface/85 border border-subtle/40 select-none",
        className
      )}
      {...props}
    >
      {shimmer && (
        <div
          className="absolute inset-0 -translate-x-full animate-shimmer motion-reduce:animate-none pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(90deg, transparent 0%, rgb(var(--rgb-color-primary) / 0.08) 50%, transparent 100%)',
          }}
        />
      )}
    </div>
  );
}

export default Skeleton;
