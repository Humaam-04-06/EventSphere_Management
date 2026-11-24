import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function OrganizerCommandSectionSkeleton() {
  return (
    <section className="relative w-full bg-[#141517] border-t border-[#30343a]/40 pt-16 sm:pt-24 pb-20 sm:pb-32 overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Header Skeleton */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <Skeleton className="w-72 h-7 rounded-full mb-4" />
          <Skeleton className="w-3/4 max-w-xl h-12 rounded-xl mb-3" />
          <Skeleton className="w-1/2 max-w-md h-5 rounded mb-8" />
          <Skeleton className="w-96 h-10 rounded-full" />
        </div>

        {/* 4 HUD Cards Skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="p-5 rounded-2xl bg-[#16181b]/60 border border-white/[0.08] h-28 flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <Skeleton className="w-24 h-4 rounded" />
                <Skeleton className="w-4 h-4 rounded-full" />
              </div>
              <Skeleton className="w-28 h-8 rounded" />
              <Skeleton className="w-32 h-3 rounded" />
            </div>
          ))}
        </div>

        {/* Console Box Skeleton */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#16181b]/60 border border-white/[0.08] h-80 space-y-4 mb-8">
          <div className="flex justify-between pb-4 border-b border-white/[0.08]">
            <Skeleton className="w-48 h-6 rounded" />
            <Skeleton className="w-32 h-4 rounded-full" />
          </div>
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="w-full h-11 rounded-xl" />
          ))}
        </div>

        {/* Actions Bar Skeleton */}
        <div className="p-6 rounded-2xl bg-[#16181b]/60 border border-white/[0.08] flex justify-between items-center">
          <Skeleton className="w-72 h-5 rounded" />
          <div className="flex gap-3">
            <Skeleton className="w-36 h-9 rounded-xl" />
            <Skeleton className="w-36 h-9 rounded-xl" />
          </div>
        </div>

      </div>
    </section>
  );
}
