import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function PricingSectionSkeleton() {
  return (
    <section className="relative w-full bg-[#121316] border-t border-[#30343a]/40 pt-16 sm:pt-24 pb-20 sm:pb-32 overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Header Skeleton */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <Skeleton className="w-64 h-7 rounded-full mb-4" />
          <Skeleton className="w-3/4 max-w-xl h-12 rounded-xl mb-3" />
          <Skeleton className="w-1/2 max-w-md h-5 rounded mb-8" />
          <Skeleton className="w-72 h-10 rounded-full" />
        </div>

        {/* 3 Pricing Cards Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mb-16">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="p-7 sm:p-8 rounded-3xl bg-[#16181b]/60 border border-white/[0.08] h-[520px] flex flex-col justify-between">
              <div>
                <Skeleton className="w-36 h-5 rounded mb-4" />
                <Skeleton className="w-48 h-12 rounded mb-2" />
                <Skeleton className="w-40 h-4 rounded mb-6" />
                <div className="space-y-3 pt-4 border-t border-white/[0.08]">
                  <Skeleton className="w-full h-4 rounded" />
                  <Skeleton className="w-4/5 h-4 rounded" />
                  <Skeleton className="w-3/4 h-4 rounded" />
                  <Skeleton className="w-5/6 h-4 rounded" />
                </div>
              </div>
              <Skeleton className="w-full h-11 rounded-xl" />
            </div>
          ))}
        </div>

        {/* Calculator Skeleton */}
        <div className="p-8 rounded-3xl bg-[#16181b]/60 border border-white/[0.08] h-64 mb-16">
          <Skeleton className="w-72 h-8 rounded mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="w-full h-8 rounded" />
              <Skeleton className="w-full h-8 rounded" />
            </div>
            <Skeleton className="w-full h-24 rounded-2xl" />
          </div>
        </div>

      </div>
    </section>
  );
}
