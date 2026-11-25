import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function HeroSectionSkeleton() {
  return (
    <section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden py-24 sm:py-0 px-3 sm:px-6 bg-app">
      {/* Background Grid Placeholder */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="w-full h-full bg-[radial-gradient(var(--border-subtle)_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto text-center flex flex-col items-center w-full px-2 sm:px-4">
        {/* Eyebrow Pill Skeleton */}
        <Skeleton className="w-72 sm:w-80 h-7 sm:h-8 rounded-full mb-6" />

        {/* Headline Skeletons */}
        <div className="w-full flex flex-col items-center gap-3 sm:gap-4 mb-4">
          <Skeleton className="w-[85%] max-w-3xl h-9 sm:h-14 md:h-16 rounded-xl" />
          <Skeleton className="w-[60%] max-w-xl h-9 sm:h-14 md:h-16 rounded-xl" />
        </div>

        {/* Subtitle Skeletons */}
        <div className="w-full flex flex-col items-center gap-2 mt-4 max-w-2xl">
          <Skeleton className="w-[90%] h-4 sm:h-5 rounded-md" />
          <Skeleton className="w-[75%] h-4 sm:h-5 rounded-md" />
        </div>

        {/* Dual CTA Buttons Skeleton */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-xs sm:max-w-none">
          <Skeleton className="w-[260px] sm:w-[270px] h-[52px] sm:h-[54px] rounded-full" />
          <Skeleton className="w-[260px] sm:w-[200px] h-[52px] sm:h-[54px] rounded-full" />
        </div>

        {/* Micro-Badges Skeleton */}
        <div className="mt-12 sm:mt-16 md:mt-20 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
          <Skeleton className="w-44 h-7 rounded-full" />
          <Skeleton className="w-44 h-7 rounded-full" />
          <Skeleton className="w-44 h-7 rounded-full" />
        </div>
      </div>
    </section>
  );
}
