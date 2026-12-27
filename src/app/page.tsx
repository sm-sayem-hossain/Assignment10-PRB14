"use client";

import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { SpecialOffersSection } from "@/components/home/SpecialOffersSection";
import { FreshnessStickySection } from "@/components/home/FreshnessStickySection";
import { PartnerStoresSection } from "@/components/home/PartnerStoresSection";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#1C2F1C] text-white">
      <Navbar />
      <main className="flex-1 bg-[#1C2F1C]">
        <HeroSection />
        <WhyChooseSection />
        <SpecialOffersSection />
        <FreshnessStickySection />
        <PartnerStoresSection />
      </main>
      <Footer onDarkBase />
    </div>
  );
}
