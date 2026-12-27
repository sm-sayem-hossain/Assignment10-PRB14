import React from "react";
import { GreenBasketLogoMark } from "@/components/shared/Illustrations";

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col items-center justify-center px-6">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-gentle-pulse">
          <GreenBasketLogoMark className="w-12 h-12" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <p className="text-sm font-bold tracking-tight text-[#19221B]">
            Preparing Fresh Catalogue
          </p>
          <p className="text-xs text-[#59665B]">
            Syncing neighborhood grocers and stock availability
          </p>
        </div>
        <div className="w-40 h-1 rounded-full bg-[#F6F7F6] overflow-hidden mt-2">
          <div className="h-full w-1/2 rounded-full bg-[#1E2F20] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
