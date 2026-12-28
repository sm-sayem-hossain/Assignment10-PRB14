import React from "react";

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-[22px] bg-card p-3 sm:p-4 animate-pulse"
        >
          <div className="w-full h-44 sm:h-64 rounded-[16px] bg-bg" />
          <div className="pt-4 px-1 space-y-2.5">
            <div className="h-3 w-20 rounded-full bg-bg" />
            <div className="h-4 w-3/4 rounded-full bg-border-subtle" />
            <div className="flex items-center justify-between pt-2">
              <div className="h-5 w-16 rounded-full bg-border-subtle" />
              <div className="w-9 h-9 rounded-full bg-border-subtle" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-[22px] bg-card p-6 space-y-3">
            <div className="h-3 w-24 rounded-full bg-border-subtle" />
            <div className="h-8 w-28 rounded-full bg-border-subtle" />
            <div className="h-2.5 w-32 rounded-full bg-bg" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 h-72 rounded-[24px] bg-card" />
        <div className="lg:col-span-5 h-72 rounded-[24px] bg-card" />
      </div>
    </div>
  );
}
