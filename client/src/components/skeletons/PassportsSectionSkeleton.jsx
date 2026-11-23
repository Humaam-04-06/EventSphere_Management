import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function PassportsSectionSkeleton() {
  return (
    <section className="relative w-full bg-[#121316] border-t border-[#30343a]/40 pt-16 sm:pt-24 pb-24 sm:pb-32 overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header Skeleton */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-12">
          <Skeleton className="w-64 h-7 rounded-full mb-4" />
          <Skeleton className="w-3/4 max-w-xl h-12 rounded-xl mb-3" />
          <Skeleton className="w-1/2 max-w-md h-5 rounded mb-8" />
          <Skeleton className="w-80 h-11 rounded-full" />
        </div>

        {/* 3 Glare Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-14">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-3xl border border-white/[0.08] bg-[#16181b]/60 p-6 h-[490px] flex flex-col justify-between">
              <div>
                <div className="flex justify-between pb-4 border-b border-white/[0.08]">
                  <Skeleton className="w-28 h-5 rounded" />
                  <Skeleton className="w-20 h-5 rounded-full" />
                </div>
                <div className="flex items-center gap-4 mt-6">
                  <Skeleton className="w-14 h-14 rounded-2xl shrink-0" />
                  <div className="w-full space-y-2">
                    <Skeleton className="w-32 h-5 rounded" />
                    <Skeleton className="w-24 h-4 rounded" />
                  </div>
                </div>
              </div>
              <Skeleton className="w-full h-24 rounded-2xl" />
              <div className="space-y-2">
                <Skeleton className="w-full h-4 rounded" />
                <Skeleton className="w-3/4 h-4 rounded" />
                <Skeleton className="w-2/3 h-4 rounded" />
              </div>
            </div>
          ))}
        </div>

        {/* Simulator Skeleton */}
        <Skeleton className="w-full max-w-4xl mx-auto h-24 rounded-2xl mb-12" />

        {/* 3 Bento Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="p-6 rounded-2xl bg-[#16181b]/55 border border-white/[0.08] h-48 flex flex-col justify-between">
              <Skeleton className="w-10 h-10 rounded-xl mb-4" />
              <div className="space-y-2">
                <Skeleton className="w-48 h-5 rounded" />
                <Skeleton className="w-full h-4 rounded" />
              </div>
              <Skeleton className="w-28 h-3 rounded pt-2" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
