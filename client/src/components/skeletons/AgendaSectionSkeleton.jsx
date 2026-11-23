import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function AgendaSectionSkeleton() {
  return (
    <section className="relative w-full bg-[#141517] border-t border-[#30343a]/40 pt-16 sm:pt-24 pb-20 sm:pb-32 overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Header Skeleton */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <Skeleton className="w-64 h-7 rounded-full mb-4" />
          <Skeleton className="w-3/4 max-w-xl h-12 rounded-xl mb-3" />
          <Skeleton className="w-1/2 max-w-md h-5 rounded mb-8" />
          <Skeleton className="w-80 h-11 rounded-full mb-6" />
          <div className="flex justify-between w-full max-w-4xl gap-4">
            <Skeleton className="w-72 h-9 rounded-xl" />
            <Skeleton className="w-64 h-9 rounded-xl" />
          </div>
        </div>

        {/* Live Broadcast Ribbon Skeleton */}
        <Skeleton className="w-full max-w-5xl mx-auto h-20 rounded-2xl mb-12" />

        {/* Timeline Rows Skeleton */}
        <div className="max-w-6xl mx-auto space-y-10">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex flex-col md:flex-row gap-6 md:gap-10">
              <div className="w-48 shrink-0 flex items-center md:items-start gap-4">
                <Skeleton className="w-8 h-8 rounded-full shrink-0" />
                <div className="space-y-2">
                  <Skeleton className="w-28 h-6 rounded" />
                  <Skeleton className="w-20 h-4 rounded-full" />
                </div>
              </div>
              <div className="w-full p-6 sm:p-7 rounded-2xl bg-[#16181b]/60 border border-white/[0.08] space-y-4">
                <div className="flex justify-between items-center">
                  <Skeleton className="w-32 h-5 rounded-full" />
                  <Skeleton className="w-24 h-6 rounded-full" />
                </div>
                <Skeleton className="w-3/4 h-8 rounded" />
                <Skeleton className="w-full h-12 rounded" />
                <div className="flex justify-between items-center pt-4 border-t border-white/[0.08]">
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <Skeleton className="w-36 h-4 rounded" />
                  </div>
                  <Skeleton className="w-28 h-8 rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
