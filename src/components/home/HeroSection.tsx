"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Play,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency } from "@/lib/utils";

const HERO_SLIDES = [
  {
    id: 1,
    titleLine1: "Freshness for a",
    titleLine2: "healthier kitchen.",
    subtitle:
      "The simplest way to stock your kitchen with dawn-harvested produce, pasture dairy, and artisan pantry staples.",
    tag: "fresh-produce",
    ctaHref: "/shop?category=Fresh+Produce",
  },
  {
    id: 2,
    titleLine1: "Artisan staples",
    titleLine2: "crafted locally.",
    subtitle:
      "Cold-pressed olive oils, raw Sundarbans honey, and aged aromatic rice sourced directly from independent pantries.",
    tag: "artisan-pantry",
    ctaHref: "/shop?category=Pantry+Essentials",
  },
  {
    id: 3,
    titleLine1: "Morning dairy",
    titleLine2: "chilled every dawn.",
    subtitle:
      "Chilled dairy, free-range eggs, and hearth-baked essentials routed straight from local partner stores.",
    tag: "dairy-and-eggs",
    ctaHref: "/shop?category=Dairy+%26+Eggs",
  },
];

export function HeroSection() {
  const { stores } = useAuth();
  const { products } = useStoreData();

  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[activeSlide];
  const activeStoreCount = stores.filter((s) => s.isActive).length;

  const spotlightProducts = useMemo(() => {
    const inStock = products.filter((p) => p.stock > 0);
    const pool = inStock.length > 0 ? inStock : products;
    return [...pool]
      .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.rating - a.rating)
      .slice(0, 3);
  }, [products]);

  const liveSpotlight =
    spotlightProducts.length > 0
      ? spotlightProducts[activeSlide % spotlightProducts.length]
      : null;

  return (
    <section className="w-full overflow-x-clip">
      {/* Upper Crisp Ivory-White Hero Sheet */}
      <div className="relative z-10 bg-[#F9FAF4] rounded-b-[2.5rem] sm:rounded-b-[3rem] pt-10 sm:pt-14 pb-16 sm:pb-20">
        <div className="w-full max-w-[1320px] mx-auto px-5 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Copy & Metrics */}
            <div className="lg:col-span-5 space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-4"
                >
                  <h1 className="text-4xl sm:text-5xl lg:text-[3.45rem] font-medium tracking-[-0.03em] leading-[1.06] text-[#0D110D]">
                    {slide.titleLine1}
                    <br />
                    {slide.titleLine2}
                  </h1>
                  <p className="text-sm text-[#646B64] leading-relaxed max-w-sm">
                    {slide.subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* CTA Buttons matching reference */}
              <div className="flex flex-wrap items-center gap-5 pt-1">
                <Link
                  href={slide.ctaHref}
                  className="inline-flex items-center justify-center rounded-xl bg-[#0D110D] hover:bg-[#132A17] text-white px-7 py-3 text-xs font-medium transition-colors"
                >
                  Shop now
                </Link>
                <a
                  href="#market-catalogue"
                  className="inline-flex items-center gap-2.5 text-xs font-medium text-[#0D110D] hover:opacity-70 transition-opacity"
                >
                  <span>Browse market</span>
                  <span className="w-7 h-7 rounded-full border border-[#0D110D]/25 flex items-center justify-center">
                    <Play size={11} className="fill-[#0D110D] ml-0.5" />
                  </span>
                </a>
              </div>

              {/* Clean Live Stats Row */}
              <div className="flex items-center gap-10 pt-6 sm:pt-8">
                <div>
                  <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0D110D] font-mono-tabular">
                    {products.length}
                  </p>
                  <p className="text-xs text-[#646B64] mt-0.5">
                    Fresh items listed
                  </p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0D110D] font-mono-tabular">
                    {activeStoreCount}
                  </p>
                  <p className="text-xs text-[#646B64] mt-0.5">
                    Active partner stores
                  </p>
                </div>
              </div>
            </div>

            {/* Right Botanical Backdrop + Overlapping Spotlight Product Card */}
            <div className="lg:col-span-7 flex flex-col items-end">
              <div className="relative w-full max-w-[600px] pt-10 sm:pt-12 pb-6">
                {/* Dark Lush Leaf Backdrop Card */}
                <div className="relative w-full h-[270px] sm:h-[310px] rounded-[2rem] overflow-hidden bg-[#132A17]">
                  <Image
                    src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=1400&auto=format&fit=crop&q=80"
                    alt="Deep green botanical background"
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 600px"
                  />
                  {/* Subtle Editorial Vertical Hairlines */}
                  <div
                    className="absolute inset-y-0 left-10 flex gap-3 pointer-events-none opacity-20"
                    aria-hidden="true"
                  >
                    {Array.from({ length: 6 }).map((_, i) => (
                      <span key={i} className="w-px h-full bg-white" />
                    ))}
                  </div>
                  <div className="absolute inset-0 bg-[#0C1C0F]/25" />

                  {/* Bottom-Left Frosted Tag */}
                  <div className="absolute bottom-5 left-5 sm:left-7 flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-white text-[11px] font-medium">
                    <span>{liveSpotlight?.storeName || slide.tag}</span>
                    <span className="w-2 h-2 rounded-full bg-white" />
                  </div>
                </div>

                {/* Overlapping White-Framed Spotlight Product Card (100% live from MongoDB) */}
                {liveSpotlight && (
                  <Link
                    href={`/shop/${liveSpotlight.id}`}
                    className="absolute top-0 right-5 sm:right-12 w-[180px] sm:w-[215px] group"
                  >
                    <div className="rounded-[2rem] bg-white p-2 shadow-[0_24px_55px_-14px_rgba(13,17,13,0.32)] transition-transform duration-300 group-hover:-translate-y-1">
                      <div className="relative h-[175px] sm:h-[205px] rounded-[1.5rem] overflow-hidden bg-[#0A0F0B]">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={liveSpotlight.id}
                            initial={{ opacity: 0.35, scale: 1.05 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0.35 }}
                            transition={{ duration: 0.4 }}
                            className="relative w-full h-full"
                          >
                            <Image
                              src={liveSpotlight.image}
                              alt={liveSpotlight.name}
                              fill
                              priority
                              unoptimized
                              className="object-cover"
                              sizes="215px"
                            />
                          </motion.div>
                        </AnimatePresence>
                      </div>
                      <div className="py-3 text-center">
                        <p className="font-mono-tabular text-xs font-semibold text-[#0D110D]">
                          {formatCurrency(liveSpotlight.discountPrice ?? liveSpotlight.price)} · {liveSpotlight.unit}
                        </p>
                        <p className="text-[10px] text-[#646B64] truncate px-2 mt-0.5">
                          {liveSpotlight.name}
                        </p>
                      </div>
                    </div>

                    {/* Signature Lime-Chartreuse Live Product Rating */}
                    <div className="absolute -left-5 bottom-11 w-11 h-11 rounded-full bg-[#C9DC73] text-[#0D110D] flex items-center justify-center text-xs font-semibold shadow-md font-mono-tabular">
                      {liveSpotlight.rating.toFixed(1)}
                    </div>
                  </Link>
                )}
              </div>

              {/* Minimal 3-Slide Controls */}
              <div className="flex items-center gap-2.5 pr-2">
                <span className="font-mono-tabular text-[11px] text-[#646B64] mr-1">
                  0{activeSlide + 1} / 0{HERO_SLIDES.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide(
                      (p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
                    )
                  }
                  aria-label="Previous slide"
                  className="w-8 h-8 rounded-full border border-[#DCE0D8] hover:bg-[#0D110D] hover:text-white hover:border-[#0D110D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowLeft size={13} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide((p) => (p + 1) % HERO_SLIDES.length)
                  }
                  aria-label="Next slide"
                  className="w-8 h-8 rounded-full border border-[#DCE0D8] hover:bg-[#0D110D] hover:text-white hover:border-[#0D110D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
