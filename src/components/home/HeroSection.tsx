"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Heart, Search, ShoppingBag } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const HERO_SLIDES = [
  {
    id: 1,
    titleTop: "Enjoy",
    titleBottom: "Fresh",
    subtitle: "Groceries for you",
    description:
      "Add a touch of natural freshness and flavor to your kitchen! Our farm-direct produce is picked before sunrise, chilled within the hour, and delivered straight from trusted neighborhood grocers.",
    caption: "Connect with harvest",
    outlineCta: { label: "Explore Catalogue", href: "/shop" },
    filledCta: { label: "Fresh Offers", href: "/#offers" },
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
    outlineCta: { label: "Shop Pantry", href: "/shop?category=Pantry+Essentials" },
    filledCta: { label: "View Stores", href: "/#partner-stores" },
    cardImage:
      "https://images.unsplash.com/photo-1506617564039-2f3b650b7010?w=900&auto=format&fit=crop&q=85",
    backdropImage:
      "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=1800&auto=format&fit=crop&q=80",
  },
  {
    id: 3,
    titleTop: "Morning",
    titleBottom: "Dairy",
    subtitle: "Chilled every dawn",
    description:
      "Glass-bottled grass-fed A2 milk, free-range heritage eggs, and slow-fermented stone hearth sourdough routed through constant 4°C neighborhood hubs every morning.",
    caption: "Coastal Fresh & Dairy",
    outlineCta: { label: "Shop Dairy", href: "/shop?category=Dairy+%26+Eggs" },
    filledCta: { label: "Open Basket", href: "/cart" },
    cardImage:
      "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=900&auto=format&fit=crop&q=85",
    backdropImage:
      "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=1800&auto=format&fit=crop&q=80",
  },
];

function BotanicalLeafAccent() {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      <path
        d="M22 98C26 56 54 24 98 18C94 60 64 92 22 98Z"
        fill="#39593B"
      />
      <path
        d="M22 98C44 74 66 50 94 22"
        stroke="#8BB08A"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M44 74C58 70 70 62 78 52M54 62C52 50 56 39 64 31M62 56C72 54 81 48 87 40"
        stroke="#8BB08A"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}

export function HeroSection() {
  const { user, getDashboardPath } = useAuth();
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
      {/* 1. EXACT PROPORTIONAL FROSTED BOTANICAL HERO */}
      <div className="gb-hero bg-[#16240F]">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.backdropImage}
            initial={{ opacity: 0.45, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 0.85, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <Image
              src={slide.backdropImage}
              alt="Fresh botanical background"
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          </motion.div>
        </AnimatePresence>

        <div className="gb-hero-wrap">
          <div className="gb-hero-panel">
            {/* Inline Glass Navigation Row */}
            <nav className="gb-hero-nav">
              <Link href="/#about-greenbasket">ABOUT US</Link>
              <Link href="/shop">CATALOG</Link>
              <Link href="/#freshness-craft">QUALITY</Link>
              <Link href="/#offers" className="font-semibold">
                OFFERS
              </Link>
              <Link href="/#partner-stores">STORES</Link>
              <Link href={user ? getDashboardPath() : "/login"}>
                {user ? "DASHBOARD" : "ACCOUNT"}
              </Link>
              <div className="flex items-center gap-[10px]">
                <Link href="/shop" aria-label="Search groceries">
                  <Search size={13} strokeWidth={1.6} />
                </Link>
                <Link href="/wishlist" aria-label="Wishlist">
                  <Heart size={13} strokeWidth={1.6} />
                </Link>
                <Link href="/cart" aria-label="Shopping basket">
                  <ShoppingBag size={13} strokeWidth={1.6} />
                </Link>
              </div>
            </nav>

            {/* Square Overlapping Product/Produce Photo */}
            <div
              className="gb-hero-abs gb-hero-photo bg-[#18251B]"
              style={{ "--x": 62, "--y": 86 } as React.CSSProperties}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.cardImage}
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.35 }}
                  transition={{ duration: 0.45 }}
                  className="relative w-full h-full"
                >
                  <Image
                    src={slide.cardImage}
                    alt={slide.subtitle}
                    fill
                    priority
                    className="object-cover"
                    sizes="360px"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Overlapping Botanical Leaf Vector Accent */}
            <div
              className="gb-hero-abs gb-hero-leaf"
              style={{ "--x": 248, "--y": 36 } as React.CSSProperties}
            >
              <BotanicalLeafAccent />
            </div>

            {/* Bold Stacked Headline */}
            <AnimatePresence mode="wait">
              <motion.h1
                key={slide.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35 }}
                className="gb-hero-abs gb-hero-h1"
                style={{ "--x": 592, "--y": 102 } as React.CSSProperties}
              >
                {slide.titleTop}
                <br />
                {slide.titleBottom}
              </motion.h1>
            </AnimatePresence>

            {/* Subtitle + Hairline + Copy */}
            <div
              className="gb-hero-abs"
              style={{ "--x": 318, "--y": 204 } as React.CSSProperties}
            >
              <h2 className="gb-hero-h2">{slide.subtitle}</h2>
              <p className="gb-hero-copy">{slide.description}</p>
            </div>

            {/* Bottom CTA Row */}
            <div
              className="gb-hero-abs gb-hero-cta"
              style={{ "--x": 28, "--y": 368 } as React.CSSProperties}
            >
              <span>{slide.caption}</span>
              <Link className="gb-hero-btn" href={slide.outlineCta.href}>
                {slide.outlineCta.label}
              </Link>
              <Link
                className="gb-hero-btn gb-hero-btn-fill"
                href={slide.filledCta.href}
              >
                {slide.filledCta.label}
              </Link>
            </div>

            {/* Subtle 3-Slide Navigation Controls */}
            <div className="gb-hero-controls">
              <span className="font-mono-tabular text-[11px] opacity-75 mr-1">
                0{activeIndex + 1} / 0{HERO_SLIDES.length}
              </span>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous slide"
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-[#eef3e8] hover:text-[#1f3323] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft size={13} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next slide"
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-[#eef3e8] hover:text-[#1f3323] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. EDITORIAL MARKET TICKET & ABOUT SECTION */}
      <div
        id="about-greenbasket"
        className="w-full max-w-[1320px] mx-auto px-5 md:px-12 py-12 sm:py-16 scroll-mt-24"
      >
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

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center mb-14 sm:mb-16">
          <div className="md:col-span-5">
            <div className="relative w-full h-[300px] sm:h-[360px] rounded-[1.75rem] overflow-hidden bg-[#F2F5F1]">
              <Image
                src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1000&auto=format&fit=crop&q=85"
                alt="Fresh green organic leaves and vegetables"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 42vw"
              />
            </div>
          </div>

          <div className="md:col-span-7 relative md:pl-10">
            <div className="relative w-full h-[280px] sm:h-[340px] rounded-[1.75rem] overflow-hidden bg-[#F2F5F1]">
              <Image
                src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1100&auto=format&fit=crop&q=85"
                alt="Handpicked fresh grocery harvest"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 58vw"
              />
            </div>

            <div className="hidden sm:block absolute -left-2 bottom-4 bg-[#FFFFFF] px-4 py-2.5 rounded-2xl">
              <p className="text-base sm:text-xl font-semibold uppercase tracking-[0.06em] leading-[1.08] text-[#141A15] text-right">
                Taste
                <span className="block">The</span>
                <span className="block">World of</span>
                <span className="block font-extrabold text-[#1F3323]">Harvest</span>
              </p>
            </div>
          </div>
        </div>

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
