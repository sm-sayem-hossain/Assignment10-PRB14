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
    <div className="min-h-screen flex items-center justify-center bg-[#FFFFFF] text-[#19221B] px-6 py-16">
      <div className="max-w-md w-full text-center">
        <ErrorHarvestIllustration className="w-40 h-40 mx-auto mb-5" />
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#4E6B50] mb-2">
          Unexpected Interruption
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-3">
          Something slipped off the shelf
        </h1>
        <p className="text-sm text-[#59665B] leading-relaxed mb-7">
          We encountered a temporary issue while rendering this page. You can retry cleanly or return to the main marketplace.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 bg-[#1E2F20] text-[#FFFFFF] px-6 py-3 rounded-full text-xs font-semibold hover:bg-[#19221B] transition-colors cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-[#F6F7F6] text-[#19221B] px-6 py-3 rounded-full text-xs font-semibold hover:bg-[#ECEEED] transition-colors"
          >
            <Home size={14} />
            <span>Go Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
