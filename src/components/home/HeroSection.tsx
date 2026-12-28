"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency } from "@/lib/utils";
import {
  AnimatedCounter,
  FloatLoop,
  MOTION_EASE,
  PRESS_TAP,
  RevealText,
  useIsMobile,
} from "@/components/shared/MotionPrimitives";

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
  const prefersReduced = useReducedMotion();
  const isMobile = useIsMobile();

  const heroWrapperRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroWrapperRef,
    offset: ["start start", "end start"],
  });

  // Light parallax on hero backdrop image & giant background wordmark
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const bgParallaxScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.15]);
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [0, 14]);

  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[activeSlide];
  const activeStoreCount = stores.filter((s) => s.isActive).length;
  const revealBlur = isMobile ? 6 : 12;

  const spotlightProducts = useMemo(() => {
    const inStock = products.filter((p) => p.stock > 0);
    const pool = inStock.length > 0 ? inStock : products;
    return [...pool]
      .sort(
        (a, b) =>
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          b.rating - a.rating
      )
      .slice(0, 3);
  }, [products]);

  const liveSpotlight =
    spotlightProducts.length > 0
      ? spotlightProducts[activeSlide % spotlightProducts.length]
      : null;

  return (
    <section className="w-full max-w-[1320px] mx-auto px-5 md:px-10 pt-3 sm:pt-5">
      {/* Non-transformed outer rounded 28px hero block */}
      <div
        ref={heroWrapperRef}
        className="relative overflow-hidden rounded-[28px] bg-hero-gradient px-6 sm:px-10 lg:px-14 pt-10 sm:pt-14 pb-8 sm:pb-12 shadow-[0_24px_60px_-28px_rgba(15,84,52,0.4)]"
      >
        <div className="relative z-10">
          {/* Upper Dark Emerald Zone: Headline (--lime), White Subtitle, CTAs & Visuals */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-5 space-y-6">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-[11px] font-medium">
                <span className="w-2 h-2 rounded-full bg-lime" />
                <span>45-min cold-chain grocery delivery</span>
              </span>

              <div className="space-y-4 min-h-[168px] sm:min-h-[188px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={slide.id}
                    initial={prefersReduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={
                      prefersReduced
                        ? undefined
                        : { opacity: 0, y: -10, filter: `blur(${isMobile ? 4 : 6}px)` }
                    }
                    transition={{ duration: 0.3, ease: MOTION_EASE }}
                    className="space-y-4"
                  >
                    <RevealText
                      as="h1"
                      text={`${slide.titleLine1} ${slide.titleLine2}`}
                      trigger="mount"
                      exitOnScroll={false}
                      delay={0}
                      wordDelay={0.06}
                      className="text-4xl sm:text-5xl lg:text-[3.45rem] font-semibold tracking-[-0.03em] leading-[1.06] text-lime drop-shadow-[0_2px_18px_rgba(12,46,29,0.28)]"
                      paragraph={slide.subtitle}
                      paragraphClassName="text-sm sm:text-[15px] text-white/92 leading-relaxed max-w-sm"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* CTA Buttons */}
              <motion.div
                initial={
                  prefersReduced
                    ? false
                    : { opacity: 0, y: 24, filter: `blur(${revealBlur}px)` }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.7, delay: 0.32, ease: MOTION_EASE }}
                className="flex flex-wrap items-center gap-5 pt-1"
              >
                <motion.div whileTap={prefersReduced ? undefined : PRESS_TAP}>
                  <Link
                    href={slide.ctaHref}
                    className="inline-flex items-center justify-center rounded-full bg-lime hover:bg-card text-hero-pale-ink px-7 py-3 text-xs font-semibold transition-colors shadow-[0_10px_28px_-10px_rgba(12,46,29,0.45)]"
                  >
                    Shop now
                  </Link>
                </motion.div>
                <motion.a
                  whileTap={prefersReduced ? undefined : PRESS_TAP}
                  href="#market-catalogue"
                  className="inline-flex items-center gap-2.5 text-xs font-medium text-white hover:text-lime transition-colors"
                >
                  <span>Browse market</span>
                  <span className="w-7 h-7 rounded-full border border-white/45 flex items-center justify-center">
                    <Play size={11} className="fill-current ml-0.5" />
                  </span>
                </motion.a>
              </motion.div>
            </div>

            {/* Right Botanical Backdrop (light parallax) + Floating Spotlight Product Card */}
            <div className="lg:col-span-7 flex flex-col items-end">
              <div className="relative w-full max-w-[580px] pt-10 sm:pt-12 pb-6">
                <motion.div
                  initial={
                    prefersReduced
                      ? false
                      : {
                          opacity: 0,
                          y: 36,
                          scale: 0.96,
                          filter: `blur(${revealBlur}px)`,
                        }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                  transition={{ duration: 0.85, delay: 0.2, ease: MOTION_EASE }}
                  className="relative w-full h-[265px] sm:h-[305px] rounded-[24px] overflow-hidden bg-green-dark shadow-[0_24px_55px_-20px_rgba(12,46,29,0.45)]"
                >
                  <motion.div
                    style={
                      prefersReduced
                        ? undefined
                        : { y: bgParallaxY, scale: bgParallaxScale }
                    }
                    className="relative w-full h-full will-change-transform"
                  >
                    <Image
                      src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=1400&auto=format&fit=crop&q=80"
                      alt="Deep green botanical background"
                      fill
                      priority
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 580px"
                    />
                  </motion.div>

                  <div className="absolute inset-0 bg-green-dark/25" />

                  <div className="absolute bottom-5 left-5 sm:left-6 flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-white text-[11px] font-medium">
                    <span>{liveSpotlight?.storeName || slide.tag}</span>
                    <span className="w-2 h-2 rounded-full bg-lime" />
                  </div>
                </motion.div>

                {liveSpotlight && (
                  <motion.div
                    initial={
                      prefersReduced
                        ? false
                        : {
                            opacity: 0,
                            y: 44,
                            scale: 0.94,
                            filter: `blur(${revealBlur}px)`,
                          }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                    transition={{ duration: 0.85, delay: 0.48, ease: MOTION_EASE }}
                    className="absolute top-0 right-4 sm:right-10 w-[180px] sm:w-[215px]"
                  >
                    <FloatLoop amplitude={8} duration={4.8}>
                      <Link
                        href={`/shop/${liveSpotlight.id}`}
                        className="block group relative"
                      >
                        <div className="rounded-[24px] bg-card p-2 shadow-[0_24px_55px_-14px_rgba(12,46,29,0.38)] transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
                          <div className="relative h-[170px] sm:h-[200px] rounded-[18px] overflow-hidden bg-green-dark">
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
                                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                  sizes="215px"
                                />
                              </motion.div>
                            </AnimatePresence>
                          </div>
                          <div className="py-2.5 text-center">
                            <p className="font-mono-tabular text-xs font-semibold text-ink">
                              {formatCurrency(
                                liveSpotlight.discountPrice ?? liveSpotlight.price
                              )}{" "}
                              · {liveSpotlight.unit}
                            </p>
                            <p className="text-[10px] text-mute truncate px-2 mt-0.5">
                              {liveSpotlight.name}
                            </p>
                          </div>
                        </div>

                        <div className="absolute -left-5 bottom-11 w-11 h-11 rounded-full bg-lime text-hero-pale-ink flex items-center justify-center text-xs font-bold shadow-md font-mono-tabular">
                          {liveSpotlight.rating.toFixed(1)}
                        </div>
                      </Link>
                    </FloatLoop>
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          {/* Lower Pale Mint Band: #0c2e1d ink on #d9f2d0 */}
          <motion.div
            initial={
              prefersReduced
                ? false
                : { opacity: 0, y: 24, filter: `blur(${isMobile ? 4 : 8}px)` }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.75, delay: 0.44, ease: MOTION_EASE }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-8 sm:pt-10 mt-2 sm:mt-4"
          >
            <div className="flex items-center gap-10 sm:gap-14">
              <div>
                <p className="text-3xl sm:text-4xl font-semibold tracking-tight text-hero-pale-ink font-mono-tabular">
                  <AnimatedCounter value={products.length} delay={0.5} />
                </p>
                <p className="text-xs font-medium text-hero-pale-ink/80 mt-0.5">
                  Fresh items listed
                </p>
              </div>
              <div>
                <p className="text-3xl sm:text-4xl font-semibold tracking-tight text-hero-pale-ink font-mono-tabular">
                  <AnimatedCounter value={activeStoreCount} delay={0.6} />
                </p>
                <p className="text-xs font-medium text-hero-pale-ink/80 mt-0.5">
                  Active partner stores
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="font-mono-tabular text-[11px] font-semibold text-hero-pale-ink/85 mr-1">
                0{activeSlide + 1} / 0{HERO_SLIDES.length}
              </span>
              <motion.button
                whileTap={prefersReduced ? undefined : PRESS_TAP}
                type="button"
                onClick={() =>
                  setActiveSlide(
                    (p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
                  )
                }
                aria-label="Previous slide"
                className="w-9 h-9 rounded-full border border-hero-pale-ink/30 text-hero-pale-ink hover:bg-hero-pale-ink hover:text-lime hover:border-hero-pale-ink flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft size={14} />
              </motion.button>
              <motion.button
                whileTap={prefersReduced ? undefined : PRESS_TAP}
                type="button"
                onClick={() =>
                  setActiveSlide((p) => (p + 1) % HERO_SLIDES.length)
                }
                aria-label="Next slide"
                className="w-9 h-9 rounded-full border border-hero-pale-ink/30 text-hero-pale-ink hover:bg-hero-pale-ink hover:text-lime hover:border-hero-pale-ink flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight size={14} />
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Dedicated bottom brand wordmark row — zero overlap with any text or stats */}
        <motion.div
          style={prefersReduced ? undefined : { y: wordmarkY }}
          aria-hidden="true"
          className="pointer-events-none select-none relative z-0 -mx-6 sm:-mx-10 lg:-mx-14 -mb-8 sm:-mb-12 mt-4 sm:mt-6 flex justify-center overflow-hidden"
        >
          <span className="text-[15.5vw] sm:text-[13vw] lg:text-[11.5rem] font-bold tracking-[-0.05em] leading-[0.76] text-hero-pale-ink/[0.10] whitespace-nowrap translate-y-[10%]">
            GreenBasket
          </span>
        </motion.div>
      </div>
    </section>
  );
}
