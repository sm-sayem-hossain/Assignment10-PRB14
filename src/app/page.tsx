"use client";

import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { FeaturedSection } from "@/components/home/FeaturedSection";
import { SpecialOffersSection } from "@/components/home/SpecialOffersSection";
import { FreshnessStickySection } from "@/components/home/FreshnessStickySection";
import { PartnerStoresSection } from "@/components/home/PartnerStoresSection";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#19221B]">
      <Navbar showAfterScroll />
      <main className="flex-1">
        <HeroSection />
        <WhyChooseSection />
        <FeaturedSection />
        <SpecialOffersSection />
        <FreshnessStickySection />
        <PartnerStoresSection />
      </main>
      <Footer />
    </div>
  );
}
