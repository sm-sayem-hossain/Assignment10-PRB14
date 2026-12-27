"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock, Leaf, Star } from "lucide-react";
import { Autoplay, EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import "swiper/css/effect-fade";

const HERO_SLIDES = [
  {
    id: 1,
    eyebrow: "Morning Field Harvest",
    heading: "Seasonal greens picked before sunrise",
    description:
      "Heirloom tomatoes, tender baby spinach, and orchard avocados chilled at 4°C within an hour of harvest and routed straight to your kitchen.",
    ctaLabel: "Shop Fresh Produce",
    ctaHref: "/shop?category=Fresh+Produce",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&auto=format&fit=crop&q=85",
    store: "GreenValley Harvest",
    eta: "35 min dispatch",
  },
  {
    id: 2,
    eyebrow: "Artisan Pantry Studio",
    heading: "Cold-pressed oils & forest honey",
    description:
      "Single-origin staples, raw Sundarbans honey, stone-milled grains, and aged Chinigura rice curated from small independent producers.",
    ctaLabel: "Shop Pantry Essentials",
    ctaHref: "/shop?category=Pantry+Essentials",
    image:
      "https://images.unsplash.com/photo-1506617564039-2f3b650b7010?w=1600&auto=format&fit=crop&q=85",
    store: "Artisan Pantry Studio",
    eta: "40 min dispatch",
  },
  {
    id: 3,
    eyebrow: "Chilled Dairy & Hearth",
    heading: "Pasture milk & crusty stone loaves",
    description:
      "Glass-bottled grass-fed A2 dairy, free-range heritage eggs, and 36-hour cold-fermented sourdough delivered every morning.",
    ctaLabel: "Shop Dairy & Bakery",
    ctaHref: "/shop?category=Dairy+%26+Eggs",
    image:
      "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=1600&auto=format&fit=crop&q=85",
    store: "Coastal Fresh & Dairy",
    eta: "45 min dispatch",
  },
];

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiperRef, setSwiperRef] = useState<SwiperInstance | null>(null);

  return (
    <section className="w-full max-w-[1400px] mx-auto px-5 md:px-12 pt-4 sm:pt-8 md:pt-10 pb-10 sm:pb-14">
      {/* Editorial Typography Row inspired by clean gallery layouts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mb-10 sm:mb-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-8 flex flex-col"
        >
          {/* Desktop Editorial Composition */}
          <div className="hidden md:flex flex-col">
            <div className="flex flex-wrap items-baseline gap-4">
              <h1 className="text-6xl lg:text-[6.2rem] font-black tracking-[-0.04em] leading-[0.9] text-[#141915]">
                Freshness
              </h1>
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#244232]">
                <Star size={14} className="fill-[#244232] text-[#244232]" />
                <span>(4.9)</span>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4 items-center mt-2">
              <div className="col-span-5">
                <span className="font-serif-editorial italic text-6xl lg:text-[6.4rem] tracking-[-0.02em] leading-[0.9] text-[#D8D6CE] select-none block">
                  Meets
                </span>
              </div>
              <div className="col-span-7 pl-2">
                <p className="text-sm text-[#5E665F] leading-relaxed max-w-md">
                  Connect directly with trusted neighborhood grocery stores for dawn-harvested produce, pasture dairy, and intelligent weekly meal planning.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4 items-center mt-3">
              <div className="col-span-5 flex items-center gap-4">
                <Link
                  href="/shop"
                  className="group relative inline-flex items-center rounded-full p-[2.5px] overflow-hidden shrink-0 cursor-pointer active:scale-95 transition-transform"
                >
                  <div
                    className="absolute inset-[-200%] opacity-85 animate-spin-clockwise pointer-events-none"
                    style={{
                      background:
                        "conic-gradient(from 0deg, #244232, #8DB59D, #8B6644, #D6E2DA, #244232)",
                    }}
                  />
                  <div className="relative inline-flex items-center gap-3 bg-[#141915] text-[#FAFAF8] px-5 py-2.5 rounded-full text-xs font-semibold tracking-wide transition-colors group-hover:bg-[#244232]">
                    <span>Explore Marketplace</span>
                    <span className="w-5 h-5 bg-[#FAFAF8] text-[#141915] rounded-full flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight size={12} strokeWidth={2.5} />
                    </span>
                  </div>
                </Link>
              </div>

              <div className="col-span-7">
                <h2 className="text-6xl lg:text-[6.2rem] font-black tracking-[-0.04em] leading-[0.9] text-[#141915]">
                  Craft
                </h2>
              </div>
            </div>
          </div>

          {/* Mobile Editorial Composition */}
          <div className="flex flex-col md:hidden space-y-2">
            <div className="flex items-baseline gap-2.5">
              <h1 className="text-5xl font-black tracking-[-0.04em] leading-[0.92] text-[#141915]">
                Freshness
              </h1>
              <div className="flex items-center gap-1 text-xs font-bold text-[#244232]">
                <Star size={12} className="fill-[#244232] text-[#244232]" />
                <span>(4.9)</span>
              </div>
            </div>
            <span className="font-serif-editorial italic text-5xl leading-[0.92] text-[#D8D6CE] block">
              Meets
            </span>
            <h2 className="text-5xl font-black tracking-[-0.04em] leading-[0.92] text-[#141915]">
              Craft
            </h2>
            <p className="text-xs text-[#5E665F] leading-relaxed pt-2 max-w-sm">
              Connect directly with neighborhood grocery stores for dawn-harvested produce, pasture dairy, and 45-minute cold-chain delivery.
            </p>
            <div className="pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 bg-[#141915] text-[#FAFAF8] px-5 py-2.5 rounded-full text-xs font-semibold"
              >
                <span>Explore Marketplace</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Top-Right Compact Harvest Story Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="hidden lg:flex lg:col-span-4 justify-end pt-1"
        >
          <a
            href="#freshness-craft"
            className="group bg-[#F2F1EC] hover:bg-[#EAE8E0] p-4 rounded-3xl w-full max-w-[290px] transition-all duration-300 block shadow-[0_12px_30px_-16px_rgba(20,25,21,0.12)]"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold tracking-wider uppercase text-[#5E665F] group-hover:text-[#141915] transition-colors flex items-center gap-1.5">
                <Leaf size={12} className="text-[#244232]" />
                Cold-Chain Journey
              </span>
              <ArrowUpRight
                size={14}
                className="text-[#5E665F] group-hover:text-[#141915] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
              />
            </div>

            <div className="relative h-28 w-full rounded-2xl overflow-hidden bg-[#151B16] mb-3">
              <Image
                src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=700&auto=format&fit=crop&q=80"
                alt="Fresh morning produce harvest"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#151B16]/55 via-transparent to-transparent" />
              <span className="absolute bottom-2.5 left-3 text-[10px] font-semibold text-[#FAFAF8] flex items-center gap-1">
                <Clock size={10} />
                45-min neighborhood delivery
              </span>
            </div>

            <p className="text-[11px] text-[#5E665F] leading-snug">
              See how our partner farms and local grocers keep produce crisp from field to basket.
            </p>
          </a>
        </motion.div>
      </div>

      {/* 3-Slide Interactive Grocery Hero Carousel */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden bg-[#151B16] shadow-[0_30px_70px_-24px_rgba(20,25,21,0.45)]"
      >
        <Swiper
          modules={[Autoplay, EffectFade]}
          effect="fade"
          loop
          speed={750}
          autoplay={{ delay: 5200, disableOnInteraction: false }}
          onSwiper={setSwiperRef}
          onSlideChange={(s) => setActiveIndex(s.realIndex)}
          className="w-full h-[380px] sm:h-[440px] lg:h-[480px]"
        >
          {HERO_SLIDES.map((slide) => (
            <SwiperSlide key={slide.id} className="relative w-full h-full">
              <Image
                src={slide.image}
                alt={slide.heading}
                fill
                priority={slide.id === 1}
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#111712]/90 via-[#111712]/58 to-[#111712]/15" />

              <div className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-10 md:p-14 max-w-2xl">
                <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C8D8CE]">
                  <span>{slide.eyebrow}</span>
                  <span className="opacity-50">/</span>
                  <span>{slide.eta}</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeIndex}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35 }}
                    className="space-y-4 my-auto py-4"
                  >
                    <h3 className="text-2xl sm:text-4xl md:text-[2.85rem] font-extrabold tracking-tight text-[#FAFAF8] leading-[1.08]">
                      {slide.heading}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#D6DDD8] leading-relaxed max-w-lg">
                      {slide.description}
                    </p>
                    <div className="pt-2">
                      <Link
                        href={slide.ctaHref}
                        className="group inline-flex items-center gap-2.5 bg-[#FAFAF8] text-[#141915] hover:bg-[#E7ECE8] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
                      >
                        <span>{slide.ctaLabel}</span>
                        <ArrowUpRight
                          size={14}
                          className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="text-[11px] font-medium text-[#B8C4BB]">
                  Partner Store: <span className="text-[#FAFAF8] font-semibold">{slide.store}</span>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Minimal Slider Controls (Bottom Right) */}
        <div className="absolute bottom-6 right-6 sm:bottom-10 sm:right-10 z-20 flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 mr-2">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => swiperRef?.slideToLoop(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeIndex === idx
                    ? "w-7 bg-[#FAFAF8]"
                    : "w-2 bg-[#FAFAF8]/35 hover:bg-[#FAFAF8]/65"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => swiperRef?.slidePrev()}
            aria-label="Previous slide"
            className="w-9 h-9 rounded-full bg-[#FAFAF8]/15 hover:bg-[#FAFAF8] text-[#FAFAF8] hover:text-[#141915] backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => swiperRef?.slideNext()}
            aria-label="Next slide"
            className="w-9 h-9 rounded-full bg-[#FAFAF8]/15 hover:bg-[#FAFAF8] text-[#FAFAF8] hover:text-[#141915] backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowRight size={15} />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
