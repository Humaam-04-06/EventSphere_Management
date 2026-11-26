import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

function PublicPageHeaderSkeleton({ hasPills = false }) {
  return (
    <div className="flex flex-col items-center text-center mb-10">
      <Skeleton className="w-44 h-7 rounded-full mb-4" />
      <Skeleton className="w-4/5 max-w-2xl h-10 sm:h-14 rounded-xl mb-3" />
      <Skeleton className="w-2/3 max-w-md h-4 rounded-md" />
      {hasPills && (
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Skeleton className="w-28 h-9 rounded-full" />
          <Skeleton className="w-32 h-9 rounded-full" />
          <Skeleton className="w-28 h-9 rounded-full" />
        </div>
      )}
    </div>
  );
}

/**
 * Shared responsive skeleton for public directory/list pages
 * (Expos, Exhibitors, and Schedule).
 */
export function DirectoryPageSkeleton({
  statCount = 4,
  filterRows = 1,
  cardCount = 6,
  cardCols = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  hasBottomBanner = false,
}) {
  return (
    <div className="min-h-screen w-full bg-app pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <PublicPageHeaderSkeleton />

        {statCount > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {Array.from({ length: statCount }).map((_, idx) => (
              <div key={idx} className="p-4 sm:p-5 rounded-2xl bg-sidebar border border-subtle space-y-2.5">
                <div className="flex items-center justify-between">
                  <Skeleton className="w-24 h-3.5 rounded" />
                  <Skeleton className="w-5 h-5 rounded-md" />
                </div>
                <Skeleton className="w-20 h-7 rounded-lg" />
                <Skeleton className="w-28 h-3 rounded" />
              </div>
            ))}
          </div>
        )}

        <div className="space-y-3 mb-8 p-4 rounded-2xl bg-sidebar border border-subtle">
          <div className="flex flex-col sm:flex-row gap-3">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="w-20 h-10 rounded-xl" />
              <Skeleton className="w-24 h-10 rounded-xl" />
              <Skeleton className="w-24 h-10 rounded-xl" />
            </div>
          </div>
          {filterRows > 1 && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-subtle/60">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton key={idx} className="w-24 h-8 rounded-full" />
              ))}
            </div>
          )}
        </div>

        <div className={`grid ${cardCols} gap-3.5 sm:gap-4 mb-10`}>
          {Array.from({ length: cardCount }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-app border border-subtle flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Skeleton className="w-2.5 h-2.5 rounded-full shrink-0" />
                <Skeleton className="h-5 w-3/4 rounded-md" />
              </div>
              <Skeleton className="w-16 h-4 rounded shrink-0" />
            </div>
          ))}
        </div>

        {hasBottomBanner && (
          <div className="rounded-3xl bg-sidebar border border-subtle p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-2 w-full max-w-lg">
              <Skeleton className="w-3/4 h-6 rounded-lg" />
              <Skeleton className="w-full h-4 rounded" />
            </div>
            <Skeleton className="w-40 h-10 rounded-xl shrink-0" />
          </div>
        )}
      </div>
    </div>
  );
}

export function FloorPlanPageSkeleton() {
  return (
    <div className="min-h-screen w-full bg-app pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="space-y-2.5">
            <Skeleton className="w-56 h-6 rounded-full" />
            <Skeleton className="w-72 sm:w-96 h-10 rounded-xl" />
            <Skeleton className="w-60 h-4 rounded" />
          </div>
          <Skeleton className="w-full md:w-80 h-10 rounded-xl" />
        </div>

        <div className="mb-5 p-3 rounded-2xl bg-sidebar border border-subtle flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="w-28 h-8 rounded-lg" />
          ))}
        </div>

        <div className="p-3.5 rounded-xl bg-sidebar border border-subtle mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Skeleton className="w-20 h-4 rounded" />
            <Skeleton className="w-20 h-4 rounded" />
            <Skeleton className="w-20 h-4 rounded" />
          </div>
          <Skeleton className="w-72 h-8 rounded-xl" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 rounded-2xl bg-surface-deep border border-subtle p-6 space-y-5">
            <Skeleton className="w-full h-8 rounded-lg" />
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-3">
              {Array.from({ length: 24 }).map((_, idx) => (
                <Skeleton key={idx} className="h-16 sm:h-20 rounded-xl" />
              ))}
            </div>
            <Skeleton className="w-full h-8 rounded-lg" />
          </div>

          <div className="rounded-2xl bg-sidebar border border-subtle p-6 space-y-5">
            <div className="flex justify-between items-start pb-4 border-b border-subtle/60">
              <div className="space-y-2">
                <Skeleton className="w-24 h-3 rounded" />
                <Skeleton className="w-32 h-7 rounded-lg" />
              </div>
              <Skeleton className="w-20 h-7 rounded-lg" />
            </div>
            <Skeleton className="w-full h-9 rounded-lg" />
            <div className="space-y-2.5">
              <Skeleton className="w-full h-11 rounded-xl" />
              <Skeleton className="w-full h-11 rounded-xl" />
              <Skeleton className="w-full h-11 rounded-xl" />
            </div>
            <Skeleton className="w-full h-12 rounded-xl mt-4" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PassportsPageSkeleton() {
  return (
    <div className="min-h-screen w-full bg-app pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <PublicPageHeaderSkeleton hasPills />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm rounded-3xl bg-sidebar border border-subtle p-6 sm:p-8 flex flex-col items-center space-y-5">
              <Skeleton className="w-16 h-16 rounded-full" />
              <Skeleton className="w-40 h-6 rounded-lg" />
              <Skeleton className="w-48 h-4 rounded" />
              <Skeleton className="w-40 h-40 rounded-2xl" />
              <Skeleton className="w-full h-2 rounded-full" />
              <div className="grid grid-cols-2 gap-3 w-full pt-2">
                <Skeleton className="h-10 rounded-xl" />
                <Skeleton className="h-10 rounded-xl" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl bg-sidebar border border-subtle p-6 space-y-4">
              <Skeleton className="w-56 h-6 rounded-lg" />
              <Skeleton className="w-full h-16 rounded-2xl" />
              <div className="flex flex-wrap gap-3">
                <Skeleton className="w-44 h-10 rounded-xl" />
                <Skeleton className="w-44 h-10 rounded-xl" />
              </div>
            </div>

            <div className="rounded-3xl bg-sidebar border border-subtle p-6 space-y-4">
              <Skeleton className="w-48 h-6 rounded-lg" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Skeleton className="h-20 rounded-xl" />
                <Skeleton className="h-20 rounded-xl" />
                <Skeleton className="h-20 rounded-xl" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-sidebar border border-subtle space-y-2">
              <Skeleton className="w-8 h-8 rounded-lg" />
              <Skeleton className="w-28 h-4 rounded" />
              <Skeleton className="w-full h-3 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SecurityPageSkeleton() {
  return (
    <div className="min-h-screen w-full bg-app pt-24 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <PublicPageHeaderSkeleton />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-sidebar border border-subtle space-y-2">
              <Skeleton className="w-24 h-3.5 rounded" />
              <Skeleton className="w-20 h-7 rounded-lg" />
              <Skeleton className="w-28 h-3 rounded" />
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-sidebar border border-subtle p-6 mb-8 space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="w-56 h-6 rounded-lg" />
            <Skeleton className="w-36 h-9 rounded-xl" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-20 rounded-xl" />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          <div className="lg:col-span-5 rounded-2xl bg-sidebar border border-subtle p-6 space-y-3">
            <Skeleton className="w-40 h-5 rounded" />
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="w-full h-14 rounded-2xl" />
            ))}
          </div>
          <div className="lg:col-span-7 rounded-2xl bg-sidebar border border-subtle p-6 space-y-2.5">
            <Skeleton className="w-48 h-5 rounded mb-2" />
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="w-full h-9 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AuthPageSkeleton({ isRegister = false }) {
  return (
    <div className="min-h-screen w-full bg-app flex flex-col items-center justify-center pt-24 sm:pt-28 pb-28 px-4 sm:px-6 gap-4 sm:gap-6">
      <div className="w-full max-w-2xl flex flex-col items-center text-center p-2 sm:p-4 space-y-3">
        <Skeleton className="w-48 h-4 rounded" />
        <Skeleton className="w-72 h-3.5 rounded" />
        <Skeleton className="w-80 sm:w-[28rem] h-12 sm:h-14 rounded-xl mt-2" />
      </div>

      <div className="w-full max-w-md rounded-2xl bg-sidebar border border-subtle p-6 md:p-8 shadow-lg space-y-5">
        <div className="space-y-2">
          <Skeleton className="w-48 h-6 rounded-lg" />
          <Skeleton className="w-72 h-3.5 rounded" />
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-app border border-subtle">
          <Skeleton className="h-8 rounded-lg" />
          <Skeleton className="h-8 rounded-lg" />
          <Skeleton className="h-8 rounded-lg" />
        </div>

        <div className="space-y-3.5">
          {isRegister ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <Skeleton className="h-10 rounded-md" />
                <Skeleton className="h-10 rounded-md" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <Skeleton className="h-10 rounded-md" />
                <Skeleton className="h-10 rounded-md" />
              </div>
              <Skeleton className="w-full h-10 rounded-md" />
              <Skeleton className="w-full h-10 rounded-md" />
              <Skeleton className="w-full h-10 rounded-md" />
            </>
          ) : (
            <>
              <Skeleton className="w-full h-10 rounded-md" />
              <Skeleton className="w-full h-10 rounded-md" />
            </>
          )}
          <Skeleton className="w-full h-10 rounded-md mt-2" />
        </div>
      </div>
    </div>
  );
}

export function DashboardPageSkeleton({ activeRole = 'organizer', cardRows = 6 }) {
  return (
    <DashboardLayout activeRole={activeRole}>
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <Skeleton className="w-48 h-6 rounded-full" />
            <Skeleton className="w-72 sm:w-96 h-9 rounded-xl" />
            <Skeleton className="w-56 h-4 rounded" />
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Skeleton className="w-28 h-10 rounded-xl" />
            <Skeleton className="w-28 h-10 rounded-xl" />
            <Skeleton className="w-28 h-10 rounded-xl" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-sidebar border border-subtle space-y-2.5">
              <div className="flex justify-between">
                <Skeleton className="w-24 h-3.5 rounded" />
                <Skeleton className="w-4 h-4 rounded" />
              </div>
              <Skeleton className="w-28 h-8 rounded-lg" />
              <Skeleton className="w-32 h-3 rounded" />
            </div>
          ))}
        </div>

        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="w-32 h-9 rounded-xl shrink-0" />
          ))}
        </div>

        <div className="rounded-3xl bg-sidebar border border-subtle p-6 space-y-4">
          <div className="flex justify-between items-center">
            <Skeleton className="w-44 h-6 rounded-lg" />
            <Skeleton className="w-24 h-8 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {Array.from({ length: cardRows }).map((_, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-app border border-subtle flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 flex-1">
                  <Skeleton className="w-2.5 h-2.5 rounded-full shrink-0" />
                  <Skeleton className="h-5 w-3/4 rounded-md" />
                </div>
                <Skeleton className="w-14 h-4 rounded shrink-0" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-sidebar border border-subtle p-6 space-y-3">
          <Skeleton className="w-52 h-6 rounded-lg mb-2" />
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="w-full h-12 rounded-xl" />
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
