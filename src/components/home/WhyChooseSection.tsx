"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import {
  RevealText,
  StaggerItem,
  useGridColumns,
} from "@/components/shared/MotionPrimitives";

const WHY_CARDS = [
  {
    id: "fresh-quality",
    title: "FRESH PRODUCE",
    description:
      "Hand-selected organic greens and orchard fruit harvested within 24 hours of dispatch.",
    ctaLabel: "SHOP PRODUCE",
    href: "/shop?category=Fresh+Produce",
    image:
      "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=900&auto=format&fit=crop&q=80",
  },
  {
    id: "fast-delivery",
    title: "COLD DISPATCH",
    description:
      "Insulated 45-minute express couriers and flexible morning or evening windows.",
    ctaLabel: "EXPLORE MARKET",
    href: "/shop",
    image:
      "https://images.unsplash.com/photo-1470058869958-2a77ade41c02?w=900&auto=format&fit=crop&q=80",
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
  const gridCols = useGridColumns(1, 2, 4);

  return (
    <section
      id="why-greenbasket"
      className="w-full max-w-[1320px] mx-auto px-5 md:px-10 py-10 sm:py-14 scroll-mt-24 bg-bg"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
        <div>
          <span className="inline-block px-4 py-1.5 rounded-full bg-card border border-border-subtle text-green text-[11px] font-semibold uppercase tracking-[0.16em] mb-3">
            Why Choose GreenBasket?
          </span>
          <RevealText
            as="h2"
            text="Designed Around Freshness & Trust"
            className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink"
            paragraph="Quality organic produce, fair local store pricing, fast home delivery, and secure checkout built into one seamless marketplace."
            paragraphClassName="text-xs sm:text-sm text-mute max-w-lg leading-relaxed mt-3"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {WHY_CARDS.map((card, idx) => (
          <StaggerItem
            key={card.id}
            index={idx}
            columns={gridCols}
            className="h-full"
          >
            <Link
              href={card.href}
              className="group relative block h-[310px] text-white no-underline outline-none"
            >
              {/* Photo card with white text */}
              <div className="absolute top-0 left-0 right-0 bottom-0 group-hover:bottom-[56px] group-focus-visible:bottom-[56px] rounded-[28px] overflow-hidden bg-green transition-[bottom] duration-[400ms] ease-out shadow-[0_14px_34px_-20px_rgba(16,35,26,0.35)]">
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/30 to-transparent group-hover:via-ink/50 transition-opacity duration-[400ms]" />

                <div className="absolute left-5 right-4 top-[50%] z-10">
                  <h3 className="relative text-[1.18rem] font-bold tracking-[0.02em] pb-[6px] mb-[6px]">
                    {card.title}
                    <span className="absolute left-0 bottom-0 h-[1.5px] w-full bg-lime origin-left scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100 transition-transform duration-[400ms]" />
                  </h3>
                  <p className="text-[0.82rem] leading-[1.45] text-white/95 line-clamp-3">
                    {card.description}
                  </p>
                </div>
              </div>

              {/* Pill CTA revealed below image */}
              <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-[10px] opacity-0 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 whitespace-nowrap flex items-center gap-2.5 h-[44px] pl-[18px] pr-[6px] rounded-full bg-card border border-border-subtle text-ink text-xs font-bold tracking-wider uppercase transition-all duration-[400ms] shadow-sm">
                <span>{card.ctaLabel}</span>
                <span className="w-8 h-8 rounded-full bg-green text-white grid place-items-center">
                  <ArrowRight size={15} strokeWidth={2.2} />
                </span>
              </span>
            </Link>
          </StaggerItem>
        ))}
      </div>
    </section>
  );
}
