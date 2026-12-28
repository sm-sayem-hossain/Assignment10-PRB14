import React from "react";
import { GreenBasketLogoMark } from "@/components/shared/Illustrations";

export default function Loading() {
  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-6">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-gentle-pulse">
          <GreenBasketLogoMark dark className="w-12 h-12" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <p className="text-sm font-bold tracking-tight text-ink">
            Preparing Fresh Catalogue
          </p>
          <p className="text-xs text-mute">
            Syncing neighborhood grocers and stock availability
          </p>
        </div>
        <div className="w-40 h-1 rounded-full bg-card overflow-hidden mt-2">
          <div className="h-full w-1/2 rounded-full bg-lime animate-pulse" />
        </div>
      </div>
    </div>
  );
}
