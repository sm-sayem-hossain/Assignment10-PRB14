"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/shared/MotionPrimitives";

const WHY_CARDS = [
  {
    id: "fresh-quality",
    title: "FRESH PRODUCE",
    description:
      "Hand-selected organic greens and orchard fruit harvested within 24 hours of dispatch.",
    ctaLabel: "SHOP FRESH PRODUCE",
    href: "/shop?category=Fresh+Produce",
    image:
      "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=900&auto=format&fit=crop&q=80",
  },
  {
    id: "fast-delivery",
    title: "COLD DISPATCH",
    description:
      "Insulated 45-minute express couriers and flexible morning or evening windows.",
    ctaLabel: "EXPLORE GROCERIES",
    href: "/shop",
    image:
      "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=900&auto=format&fit=crop&q=80",
  },
  {
    id: "fair-pricing",
    title: "FAIR PRICING",
    description:
      "Direct neighborhood partner store rates with weekly harvest reductions and zero markups.",
    ctaLabel: "VIEW OFFERS",
    href: "/#offers",
    image:
      "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=900&auto=format&fit=crop&q=80",
  },
  {
    id: "secure-payment",
    title: "SAFE CHECKOUT",
    description:
      "Verified payments through SSLCommerz, Stripe, or Cash on Delivery with instant tracking.",
    ctaLabel: "OPEN BASKET",
    href: "/cart",
    image:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=900&auto=format&fit=crop&q=80",
  },
];

export function WhyChooseSection() {
  // Default 2nd card (index 1) to active hovered treatment matching the showcase composition,
  // and smoothly transition whichever card the user hovers over.
  const [activeCard, setActiveCard] = useState<number>(1);

  return (
    <section
      id="why-greenbasket"
      className="w-full max-w-[1320px] mx-auto px-5 md:px-12 py-10 sm:py-16 scroll-mt-24"
    >
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#5A655C] block mb-2">
              Why Choose GreenBasket?
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#141A15]">
              Designed Around Freshness & Trust
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5A655C] max-w-sm leading-relaxed">
            Hover over each pillar to explore how quality produce, affordable store pricing, fast delivery, and secure checkout work together.
          </p>
        </div>
      </Reveal>

      {/* 4-Card Row matching Reference Image 2 (Height-compress + hairline + bottom pill button) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {WHY_CARDS.map((card, index) => {
          const isHovered = activeCard === index;

          return (
            <div
              key={card.id}
              onMouseEnter={() => setActiveCard(index)}
              onFocus={() => setActiveCard(index)}
              className="h-[310px] sm:h-[330px] flex flex-col justify-between items-center"
            >
              {/* Photo Card */}
              <motion.div
                animate={{
                  height: isHovered ? 268 : 330,
                }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-full rounded-[1.5rem] overflow-hidden bg-[#18251B] shadow-[0_18px_40px_-20px_rgba(20,26,21,0.35)]"
              >
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  className={`object-cover transition-transform duration-500 ${
                    isHovered ? "scale-105 brightness-75" : "scale-100 brightness-90"
                  }`}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                <div
                  className={`absolute inset-0 transition-opacity duration-300 ${
                    isHovered
                      ? "bg-[#111B13]/58"
                      : "bg-gradient-to-t from-[#111B13]/65 via-[#111B13]/25 to-[#111B13]/20"
                  }`}
                />

                {/* Card Copy Centered-Left */}
                <div className="relative z-10 h-full flex flex-col justify-center px-6 text-[#FAFAF8]">
                  <h3 className="text-lg font-extrabold tracking-[0.04em] uppercase">
                    {card.title}
                  </h3>

                  {/* Thin crisp hairline drawn on hovered state */}
                  <motion.div
                    initial={false}
                    animate={{
                      scaleX: isHovered ? 1 : 0,
                      opacity: isHovered ? 0.65 : 0,
                      marginTop: isHovered ? 8 : 0,
                      marginBottom: isHovered ? 8 : 4,
                    }}
                    transition={{ duration: 0.25 }}
                    className="h-px w-full bg-[#FAFAF8] origin-left"
                  />

                  <p className="text-xs text-[#E4EBE5] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </motion.div>

              {/* Pill Button Revealed Beneath Hovered Card */}
              <motion.div
                initial={false}
                animate={{
                  opacity: isHovered ? 1 : 0,
                  y: isHovered ? 0 : 8,
                  pointerEvents: isHovered ? "auto" : "none",
                }}
                transition={{ duration: 0.26, ease: "easeOut" }}
                className="pt-3"
              >
                <Link
                  href={card.href}
                  className="inline-flex items-center gap-3 bg-[#1F2C22] hover:bg-[#141A15] text-[#FAFAF8] pl-5 pr-1.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-md transition-colors"
                >
                  <span>{card.ctaLabel}</span>
                  <span className="w-6 h-6 rounded-full bg-[#FAFAF8] text-[#141A15] flex items-center justify-center">
                    <ArrowRight size={13} />
                  </span>
                </Link>
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
