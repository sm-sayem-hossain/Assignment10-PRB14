"use client";

import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#141915]">
      <Navbar />
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-5 md:px-12 py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#5E665F]">
          GreenBasket Smart Grocery Marketplace
        </p>
      </main>
      <Footer />
    </div>
  );
}
