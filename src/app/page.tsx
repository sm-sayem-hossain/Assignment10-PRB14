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
    <div className="min-h-screen flex flex-col bg-[#F9FAF4] text-[#0D110D]">
      <Navbar />
      <main className="flex-1">
        <div className="bg-[#1C2F1C] text-white rounded-b-[2.5rem] sm:rounded-b-[3rem] pb-12 sm:pb-16">
          <HeroSection />
          <WhyChooseSection />
          <SpecialOffersSection />
        </div>
        <FreshnessStickySection />
        <PartnerStoresSection />
      </main>
      <Footer />
    </div>
  );
}
