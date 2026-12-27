"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, Home } from "lucide-react";
import { ErrorHarvestIllustration } from "@/components/shared/Illustrations";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] text-[#141915] px-6 py-16">
      <div className="max-w-md w-full text-center">
        <ErrorHarvestIllustration className="w-40 h-40 mx-auto mb-5" />
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8B6644] mb-2">
          Unexpected Interruption
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
          Something slipped off the shelf
        </h1>
        <p className="text-sm text-[#5E665F] leading-relaxed mb-7">
          We encountered a temporary issue while rendering this page. You can retry cleanly or return to the main marketplace.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 bg-[#244232] text-[#FAFAF8] px-6 py-3 rounded-full text-xs font-semibold hover:bg-[#141915] transition-colors cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-[#F2F1EC] text-[#141915] px-6 py-3 rounded-full text-xs font-semibold hover:bg-[#E7ECE8] transition-colors"
          >
            <Home size={14} />
            <span>Go Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
