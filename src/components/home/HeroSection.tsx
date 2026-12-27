"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

const HERO_SLIDES = [
  {
    id: 1,
    titleTop: "Enjoy",
    titleBottom: "Fresh",
    subtitle: "Groceries for you",
    description:
      "Add freshness and natural flavor to every meal. Our seasonal produce is harvested before sunrise, chilled within the hour, and delivered straight from trusted neighborhood grocers.",
    caption: "45-min cold dispatch",
    primaryCta: { label: "Explore Catalogue", href: "/shop" },
    secondaryCta: { label: "Fresh Produce", href: "/shop?category=Fresh+Produce" },
    cardImage:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&auto=format&fit=crop&q=85",
    backdropImage:
      "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=1800&auto=format&fit=crop&q=80",
  },
  {
    id: 2,
    titleTop: "Artisan",
    titleBottom: "Pantry",
    subtitle: "Single-origin staples",
    description:
      "Discover cold-pressed olive oils, raw Sundarbans wildflower honey, stone-milled grains, and aged Chinigura rice curated directly from independent neighborhood producers.",
    caption: "Artisan Pantry Studio",
    primaryCta: { label: "Shop Pantry", href: "/shop?category=Pantry+Essentials" },
    secondaryCta: { label: "Special Offers", href: "/#offers" },
    cardImage:
      "https://images.unsplash.com/photo-1506617564039-2f3b650b7010?w=900&auto=format&fit=crop&q=85",
    backdropImage:
      "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=1800&auto=format&fit=crop&q=80",
  },
  {
    id: 3,
    titleTop: "Morning",
    titleBottom: "Dairy",
    subtitle: "Chilled to perfection",
    description:
      "Grass-fed A2 glass-bottled milk, free-range heritage eggs, and 36-hour stone-baked sourdough routed through constant 4°C micro-hubs every morning.",
    caption: "Coastal Fresh & Dairy",
    primaryCta: { label: "Shop Dairy", href: "/shop?category=Dairy+%26+Eggs" },
    secondaryCta: { label: "Partner Stores", href: "/#partner-stores" },
    cardImage:
      "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=900&auto=format&fit=crop&q=85",
    backdropImage:
      "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=1800&auto=format&fit=crop&q=80",
  },
];

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5600);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section className="w-full">
      {/* 1. LUSH BOTANICAL HERO WITH FLOATING FROSTED MOSS GLASS CARD (3-SLIDE CAROUSEL) */}
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 pt-2 pb-12">
        <div className="relative rounded-[2rem] sm:rounded-[2.6rem] overflow-hidden bg-[#131E15] min-h-[540px] sm:min-h-[600px] flex items-center justify-center p-5 sm:p-10 md:p-14 shadow-[0_32px_80px_-24px_rgba(19,30,21,0.45)]">
          {/* Dynamic Lush Backdrop */}
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.backdropImage}
              initial={{ opacity: 0.45, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.4 }}
              transition={{ duration: 0.85, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <Image
                src={slide.backdropImage}
                alt="Fresh green organic botanical background"
                fill
                priority
                className="object-cover"
                sizes="100vw"
              />
              <div className="absolute inset-0 bg-[#0F1911]/45" />
            </motion.div>
          </AnimatePresence>

          {/* Centered Frosted Moss Glass Showcase Panel */}
          <div className="relative z-10 w-full max-w-5xl rounded-[1.75rem] sm:rounded-[2.2rem] bg-[#19281B]/68 backdrop-blur-2xl p-6 sm:p-10 md:p-12 shadow-[0_28px_70px_-18px_rgba(0,0,0,0.65)] text-[#FAFAF8]">
            {/* Top Row: Slide Counter + Stacked Display Headline */}
            <div className="flex items-start justify-between gap-6 mb-6 sm:mb-8">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#C7D4C9]">
                <span>0{activeIndex + 1}</span>
                <span className="opacity-45">/</span>
                <span>0{HERO_SLIDES.length}</span>
              </div>

              <AnimatePresence mode="wait">
                <motion.h1
                  key={slide.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.38 }}
                  className="text-right text-3xl sm:text-5xl md:text-[3.4rem] font-bold tracking-tight leading-[0.98] text-[#FAFAF8]"
                >
                  <span className="block">{slide.titleTop}</span>
                  <span className="block">{slide.titleBottom}</span>
                </motion.h1>
              </AnimatePresence>
            </div>

            {/* Middle Row: Square Inner Showcase Photo + Editorial Copy */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center">
              <div className="md:col-span-5 flex justify-center md:justify-start">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={slide.cardImage}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.4 }}
                    className="relative w-full max-w-[260px] aspect-square rounded-2xl overflow-hidden shadow-[0_20px_45px_-12px_rgba(0,0,0,0.55)]"
                  >
                    <Image
                      src={slide.cardImage}
                      alt={slide.subtitle}
                      fill
                      priority
                      className="object-cover"
                      sizes="260px"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="md:col-span-7 space-y-3">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={slide.subtitle}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.38 }}
                    className="space-y-3"
                  >
                    <h2 className="text-xl sm:text-2xl font-medium text-[#FAFAF8] tracking-tight">
                      {slide.subtitle}
                    </h2>
                    <div className="h-px w-full bg-[#FAFAF8]/20" />
                    <p className="text-xs sm:text-sm text-[#D6DFD7] leading-relaxed max-w-md pt-1">
                      {slide.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom Action Bar Inside Frosted Glass */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-8 sm:mt-10 pt-2">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <span className="text-xs text-[#C7D4C9] font-medium mr-2">
                  {slide.caption}
                </span>
                <Link
                  href={slide.primaryCta.href}
                  className="px-5 py-2 rounded-full bg-[#FAFAF8]/10 hover:bg-[#FAFAF8]/20 text-[#FAFAF8] text-xs font-semibold tracking-wide transition-colors"
                >
                  {slide.primaryCta.label}
                </Link>
                <Link
                  href={slide.secondaryCta.href}
                  className="px-5 py-2 rounded-full bg-[#FAFAF8] hover:bg-[#E3EAE2] text-[#141A15] text-xs font-bold tracking-wide transition-colors"
                >
                  {slide.secondaryCta.label}
                </Link>
              </div>

              {/* Minimal Slide Arrows & Dots */}
              <div className="flex items-center gap-2.5 self-end sm:self-auto">
                <div className="flex items-center gap-1.5 mr-1">
                  {HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Select slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === activeIndex
                          ? "w-6 bg-[#FAFAF8]"
                          : "w-1.5 bg-[#FAFAF8]/35 hover:bg-[#FAFAF8]/65"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous slide"
                  className="w-8 h-8 rounded-full bg-[#FAFAF8]/12 hover:bg-[#FAFAF8] text-[#FAFAF8] hover:text-[#141A15] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next slide"
                  className="w-8 h-8 rounded-full bg-[#FAFAF8]/12 hover:bg-[#FAFAF8] text-[#FAFAF8] hover:text-[#141A15] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. EDITORIAL MARKET SHOWCASE + ASYMMETRICAL HARVEST PHOTOGRAPHY + ABOUT ROW */}
      <div className="w-full max-w-[1320px] mx-auto px-5 md:px-12 py-10 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#141A15] mb-1">
              You Got a Ticket to the
            </p>
            <h2 className="text-3xl sm:text-5xl md:text-[3.5rem] font-bold uppercase tracking-[0.04em] text-[#141A15] leading-[1.02]">
              GreenBasket Market
            </h2>
          </div>
          <span className="text-xs font-medium text-[#5A655C] pt-1">
            Enjoy Freshness
          </span>
        </div>

        {/* Asymmetrical Editorial Photo Pair */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center mb-14 sm:mb-18">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="md:col-span-5"
          >
            <div className="relative w-full h-[300px] sm:h-[360px] rounded-[1.75rem] overflow-hidden bg-[#F2F5F1]">
              <Image
                src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1000&auto=format&fit=crop&q=85"
                alt="Fresh green organic leaves and vegetables"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 42vw"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="md:col-span-7 relative md:pl-10"
          >
            <div className="relative w-full h-[280px] sm:h-[340px] rounded-[1.75rem] overflow-hidden bg-[#F2F5F1]">
              <Image
                src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1100&auto=format&fit=crop&q=85"
                alt="Handpicked fresh grocery harvest"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 58vw"
              />
            </div>

            {/* Clean Typographic Corner Callout */}
            <div className="hidden sm:block absolute -left-2 bottom-4 bg-[#FFFFFF] px-4 py-2.5 rounded-2xl">
              <p className="text-base sm:text-xl font-semibold uppercase tracking-[0.06em] leading-[1.08] text-[#141A15] text-right">
                Taste
                <span className="block">The</span>
                <span className="block">World of</span>
                <span className="block font-extrabold text-[#1F3323]">Harvest</span>
              </p>
            </div>
          </motion.div>
        </div>

        {/* About / Editorial Intro Block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#E3EAE2] text-[#1F3323] text-[11px] font-bold uppercase tracking-[0.16em]">
              About GreenBasket
            </span>
            <p className="text-xl sm:text-2xl font-medium text-[#141A15] leading-[1.38] tracking-tight max-w-xl">
              We connect modern households directly with trusted local grocers, morning farms, and chilled artisan pantries.
            </p>
          </div>

          <div className="lg:col-span-6 lg:pl-12 space-y-6 pt-1">
            <div className="flex justify-end">
              <span className="text-xs font-medium text-[#5A655C]">
                Direct Harvest Collective
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#5A655C] leading-relaxed max-w-md">
              Every order is hand-packed by partner store managers and routed through insulated 45-minute delivery windows so leafy greens, dairy, and bakery drops arrive exactly as picked.
            </p>
            <Link
              href="/shop"
              className="group inline-flex items-center gap-4 bg-[#1F3323] hover:bg-[#141A15] text-[#FAFAF8] pl-5 pr-1.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <span>Explore Shop</span>
              <span className="w-7 h-7 rounded-full bg-[#FAFAF8] text-[#141A15] flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowRight size={14} />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
