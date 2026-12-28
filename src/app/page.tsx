"use client";

import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { SpecialOffersSection } from "@/components/home/SpecialOffersSection";
import { MarketCatalogueSection } from "@/components/home/MarketCatalogueSection";
import { PartnerStoresSection } from "@/components/home/PartnerStoresSection";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <div className="bg-green-dark text-white -mt-12 pt-16 sm:pt-20 rounded-b-[2.5rem] sm:rounded-b-[3rem] pb-12 sm:pb-16">
          <WhyChooseSection />
          <SpecialOffersSection />
        </div>
        <MarketCatalogueSection />
        <PartnerStoresSection />
      </main>
      <Footer />
    </div>
  );
}
