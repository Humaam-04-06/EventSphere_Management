import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function TelemetrySectionSkeleton() {
  return (
    <section className="relative w-full bg-[#141517] border-t border-[#30343a]/40 pt-16 sm:pt-20 pb-20 sm:pb-28 overflow-hidden">
      {/* 1. Venues Marquee Skeleton Track */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 mb-12 sm:mb-16">
        <div className="flex justify-center mb-6">
          <Skeleton className="w-80 h-4 rounded" />
        </div>
        <div className="flex items-center gap-4 overflow-hidden py-2">
          {[...Array(6)].map((_, i) => (
            <Skeleton
              key={i}
              className="w-56 sm:w-64 h-14 rounded-xl shrink-0"
            />
          ))}
        </div>
      </div>

      {/* 2. Section Header Skeletons */}
      <div className="max-w-5xl mx-auto px-4 flex flex-col items-center text-center">
        {/* Eyebrow Pill */}
        <Skeleton className="w-48 h-7 rounded-full mb-6" />

        {/* Headline Skeleton */}
        <div className="w-full flex flex-col items-center gap-2 mb-6">
          <Skeleton className="w-3/4 max-w-2xl h-10 sm:h-12 md:h-14 rounded-xl" />
          <Skeleton className="w-1/2 max-w-md h-10 sm:h-12 md:h-14 rounded-xl" />
        </div>

        {/* Typewriter Paragraph Skeleton */}
        <div className="w-full flex flex-col items-center gap-2 mb-10 max-w-xl">
          <Skeleton className="w-full h-5 rounded" />
          <Skeleton className="w-2/3 h-4 rounded" />
        </div>
      </div>

      {/* 3. Bento Grid Wobble Cards Skeletons */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 w-full max-w-6xl mx-auto px-3 sm:px-4">
        {/* Card 1 (Span 2) */}
        <div className="col-span-1 lg:col-span-2">
          <div className="h-full bg-[#16181b]/55 backdrop-blur-2xl min-h-[340px] rounded-2xl border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex justify-between items-center mb-6">
                <Skeleton className="w-36 h-6 rounded-full" />
                <Skeleton className="w-24 h-5 rounded-full" />
              </div>
              <Skeleton className="w-44 h-12 rounded-lg mb-3" />
              <Skeleton className="w-3/4 h-7 rounded mb-3" />
              <Skeleton className="w-full h-4 rounded mb-2" />
              <Skeleton className="w-4/5 h-4 rounded" />
            </div>
            <div className="grid grid-cols-3 gap-3 pt-6 border-t border-white/[0.08] mt-6">
              <Skeleton className="h-14 rounded-xl" />
              <Skeleton className="h-14 rounded-xl" />
              <Skeleton className="h-14 rounded-xl" />
            </div>
          </div>
        </div>

        {/* Card 2 (Span 1) */}
        <div className="col-span-1">
          <div className="h-full bg-[#16181b]/55 backdrop-blur-2xl min-h-[340px] rounded-2xl border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex justify-between items-center mb-6">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <Skeleton className="w-20 h-5 rounded-full" />
              </div>
              <Skeleton className="w-28 h-12 rounded-lg mb-3" />
              <Skeleton className="w-full h-6 rounded mb-3" />
              <Skeleton className="w-full h-4 rounded mb-2" />
              <Skeleton className="w-3/4 h-4 rounded" />
            </div>
            <div className="pt-4 border-t border-white/[0.08] mt-6 flex justify-between">
              <Skeleton className="w-20 h-4 rounded" />
              <Skeleton className="w-28 h-4 rounded" />
            </div>
          </div>
        </div>

        {/* Card 3 (Span 3) */}
        <div className="col-span-1 lg:col-span-3">
          <div className="h-full bg-[#16181b]/55 backdrop-blur-2xl min-h-[300px] rounded-2xl border border-white/[0.08] p-6 sm:p-8 shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7">
                <Skeleton className="w-56 h-6 rounded-full mb-4" />
                <Skeleton className="w-48 h-12 rounded-lg mb-3" />
                <Skeleton className="w-3/4 h-7 rounded mb-3" />
                <Skeleton className="w-full h-4 rounded mb-2" />
                <Skeleton className="w-4/5 h-4 rounded mb-6" />
                <div className="flex gap-4">
                  <Skeleton className="w-32 h-5 rounded" />
                  <Skeleton className="w-32 h-5 rounded" />
                  <Skeleton className="w-32 h-5 rounded" />
                </div>
              </div>
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <Skeleton className="w-72 h-44 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
