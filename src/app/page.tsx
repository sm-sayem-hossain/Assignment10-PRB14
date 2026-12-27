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
    <div className="min-h-screen flex flex-col bg-[#F8F9F5] text-[#0D110D]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <WhyChooseSection />
        <SpecialOffersSection />
        <FreshnessStickySection />
        <PartnerStoresSection />
      </main>
      <Footer />
    </div>
  );
}
