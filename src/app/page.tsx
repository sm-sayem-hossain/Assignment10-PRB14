"use client";

import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { CategorySection } from "@/components/home/CategorySection";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { SpecialOffersSection } from "@/components/home/SpecialOffersSection";
import { MarketCatalogueSection } from "@/components/home/MarketCatalogueSection";
import { PartnerStoresSection } from "@/components/home/PartnerStoresSection";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      <Navbar />
      <main className="flex-1 space-y-6 sm:space-y-10 pb-8">
        <HeroSection />
        <CategorySection />
        <WhyChooseSection />
        <SpecialOffersSection />
        <MarketCatalogueSection />
        <PartnerStoresSection />
      </main>
      <Footer />
    </div>
  );
}
