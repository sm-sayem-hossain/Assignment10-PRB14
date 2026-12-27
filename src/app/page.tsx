"use client";

import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedSection } from "@/components/home/FeaturedSection";
import { SpecialOffersSection } from "@/components/home/SpecialOffersSection";
import { FreshnessStickySection } from "@/components/home/FreshnessStickySection";
import { PartnerStoresSection } from "@/components/home/PartnerStoresSection";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#141915]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <FeaturedSection />
        <SpecialOffersSection />
        <FreshnessStickySection />
        <PartnerStoresSection />
        <WhyChooseSection />
      </main>
      <Footer />
    </div>
  );
}
