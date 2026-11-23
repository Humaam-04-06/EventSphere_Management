import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function FloorPlanSectionSkeleton() {
  return (
    <section className="relative w-full bg-[#141517] border-t border-[#30343a]/40 pt-16 sm:pt-24 pb-24 sm:pb-32 overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header Skeleton */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10">
          <Skeleton className="w-56 h-7 rounded-full mb-6" />
          <Skeleton className="w-3/4 max-w-xl h-12 rounded-xl mb-3" />
          <Skeleton className="w-1/2 max-w-md h-5 rounded" />
        </div>

        {/* Hall Tabs Skeleton */}
        <div className="flex justify-center mb-8">
          <Skeleton className="w-80 sm:w-96 h-12 rounded-full" />
        </div>

        {/* Floor Plan & Drawer Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Floor Plan Canvas Skeleton */}
          <div className="lg:col-span-8 bg-[#16181b]/55 backdrop-blur-2xl rounded-2xl border border-white/[0.08] p-6 h-[480px] flex flex-col justify-between">
            <div className="flex justify-between">
              <Skeleton className="w-32 h-6 rounded" />
              <div className="flex gap-3">
                <Skeleton className="w-20 h-5 rounded-full" />
                <Skeleton className="w-20 h-5 rounded-full" />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4 my-auto">
              {[...Array(12)].map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
            <div className="flex justify-between pt-4 border-t border-white/[0.08]">
              <Skeleton className="w-40 h-4 rounded" />
              <Skeleton className="w-24 h-4 rounded" />
            </div>
          </div>

          {/* Drawer Skeleton */}
          <div className="lg:col-span-4 bg-[#16181b]/55 backdrop-blur-2xl rounded-2xl border border-white/[0.08] p-6 h-[480px] flex flex-col justify-between">
            <div>
              <Skeleton className="w-24 h-5 rounded-full mb-4" />
              <Skeleton className="w-3/4 h-8 rounded mb-2" />
              <Skeleton className="w-1/2 h-4 rounded mb-6" />
              <Skeleton className="w-full h-20 rounded-xl mb-4" />
              <Skeleton className="w-full h-16 rounded-xl" />
            </div>
            <Skeleton className="w-full h-12 rounded-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
