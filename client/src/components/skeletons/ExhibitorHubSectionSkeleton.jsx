import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ExhibitorHubSectionSkeleton() {
  return (
    <section className="relative w-full bg-[#121316] border-t border-[#30343a]/40 pt-16 sm:pt-24 pb-20 sm:pb-32 overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Header Skeleton */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <Skeleton className="w-64 h-7 rounded-full mb-4" />
          <Skeleton className="w-3/4 max-w-xl h-12 rounded-xl mb-3" />
          <Skeleton className="w-1/2 max-w-md h-5 rounded mb-8" />
        </div>

        {/* Carousel Skeleton Cards */}
        <div className="flex gap-6 overflow-hidden mb-16 sm:mb-24">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="w-[320px] h-[480px] shrink-0 rounded-3xl bg-[#16181b]/60 border border-white/[0.08] p-6 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center pb-3 border-b border-white/[0.08]">
                  <Skeleton className="w-24 h-4 rounded" />
                  <Skeleton className="w-20 h-4 rounded-full" />
                </div>
                <Skeleton className="w-48 h-8 rounded mt-4 mb-2" />
                <Skeleton className="w-24 h-6 rounded" />
              </div>
              <div className="space-y-2">
                <Skeleton className="w-full h-4 rounded" />
                <Skeleton className="w-4/5 h-4 rounded" />
                <Skeleton className="w-2/3 h-4 rounded" />
              </div>
            </div>
          ))}
        </div>

        {/* Wobble Cards Skeleton Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
          <div className="lg:col-span-2 p-8 rounded-2xl bg-[#16181b]/60 border border-white/[0.08] h-[340px] flex flex-col justify-between">
            <div>
              <Skeleton className="w-10 h-10 rounded-xl mb-4" />
              <Skeleton className="w-64 h-7 rounded mb-2" />
              <Skeleton className="w-full max-w-md h-12 rounded" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="w-28 h-6 rounded-lg" />
              <Skeleton className="w-28 h-6 rounded-lg" />
            </div>
          </div>
          <div className="p-8 rounded-2xl bg-[#16181b]/60 border border-white/[0.08] h-[340px] flex flex-col justify-between">
            <div>
              <Skeleton className="w-10 h-10 rounded-xl mb-4" />
              <Skeleton className="w-40 h-7 rounded mb-2" />
              <Skeleton className="w-full h-12 rounded" />
            </div>
            <Skeleton className="w-full h-10 rounded-lg" />
          </div>
        </div>

        {/* Calculator Skeleton */}
        <div className="p-8 rounded-3xl bg-[#16181b]/60 border border-white/[0.08] h-[320px]">
          <div className="flex justify-between pb-6 border-b border-white/[0.08]">
            <Skeleton className="w-64 h-8 rounded" />
            <Skeleton className="w-36 h-9 rounded-full" />
          </div>
        </div>

      </div>
    </section>
  );
}
