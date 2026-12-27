"use client";

import React from "react";
import { motion } from "framer-motion";
import { LoginIllustration } from "@/components/shared/LoginIllustration";

export function AuthShell({
  eyebrow = "GreenBasket Market",
  tagline = "Fresh harvest delivered straight to your doorstep.",
  children,
}: {
  eyebrow?: string;
  tagline?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-[2.2rem] sm:rounded-[2.8rem] bg-[#1C2F1C] p-2.5 sm:p-3.5 shadow-[0_32px_80px_-28px_rgba(20,36,20,0.42)]"
      >
        {/* One seamless full-width studio backdrop (zero vertical split, zero letterbox) */}
        <div className="relative rounded-[1.8rem] sm:rounded-[2.2rem] overflow-hidden min-h-[600px] flex flex-col lg:flex-row">
          {/* Continuous Studio Wall (top 66%) + Deep Forest Floor (bottom 34%) */}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-b from-[#F5F7EF] to-[#E6ECE0]"
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-b from-[#213621] to-[#1C2F1C]"
          />

          {/* Left Illustration Stage */}
          <div className="hidden lg:flex lg:w-[50%] relative flex-col justify-between pt-8 px-6 pb-0 z-10">
            <div className="max-w-[290px] pl-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#1C2F1C]/65">
                {eyebrow}
              </p>
              <p className="text-xl font-semibold tracking-tight text-[#1C2F1C] mt-1.5 leading-snug">
                {tagline}
              </p>
            </div>

            <div className="w-full flex items-end justify-center mt-auto">
              <LoginIllustration className="w-full h-auto block" />
            </div>
          </div>

          {/* Right Floating Whitish Form Card */}
          <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-7 lg:p-9">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="w-full max-w-[440px] rounded-[2rem] bg-[#FFFFFF] p-7 sm:p-9 shadow-[0_24px_60px_-24px_rgba(20,36,20,0.22)]"
            >
              {children}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
