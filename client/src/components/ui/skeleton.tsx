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
        "relative overflow-hidden rounded-lg bg-[#1e2024]/85 border border-[#30343a]/40 select-none",
        className
      )}
      {...props}
    >
      {shimmer && (
        <div
          className="absolute inset-0 -translate-x-full animate-shimmer pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(90deg, transparent 0%, rgba(200, 97, 66, 0.08) 50%, transparent 100%)',
          }}
        />
      )}
    </div>
  );
}

export default Skeleton;
