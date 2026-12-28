"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Apple,
  Milk,
  Croissant,
  Beef,
  Coffee,
  Cookie,
  Package,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useStoreData } from "@/context/StoreDataContext";
import {
  MOTION_EASE,
  PRESS_TAP,
  RevealText,
  StaggerItem,
  useGridColumns,
} from "@/components/shared/MotionPrimitives";

const CATEGORY_CARDS = [
  {
    name: "Produce",
    category: "Fresh Produce",
    tint: "#5cc46a",
    icon: Apple,
    tagline: "Farm greens & fruit",
  },
  {
    name: "Dairy",
    category: "Dairy & Eggs",
    tint: "#9b86f0",
    icon: Milk,
    tagline: "Chilled milk & eggs",
  },
  {
    name: "Bakery",
    category: "Bakery & Grains",
    tint: "#f0707a",
    icon: Croissant,
    tagline: "Warm loaves & rice",
  },
  {
    name: "Meat",
    category: "Meat & Seafood",
    tint: "#e879b0",
    icon: Beef,
    tagline: "Fresh cuts & catch",
  },
  {
    name: "Beverages",
    category: "Beverages",
    tint: "#f2b632",
    icon: Coffee,
    tagline: "Teas, juices & brew",
  },
  {
    name: "Snacks",
    category: "Artisan Snacks",
    tint: "#4bb8e8",
    icon: Cookie,
    tagline: "Crisp & wholesome",
  },
  {
    name: "Pantry",
    category: "Pantry Essentials",
    tint: "#b8f26a",
    icon: Package,
    tagline: "Oils, honey & spices",
  },
] as const;

export function CategorySection() {
  const { products } = useStoreData();
  const gridCols = useGridColumns(2, 4, 7);
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="categories"
      className="w-full max-w-[1320px] mx-auto px-5 md:px-10 py-6 sm:py-10 scroll-mt-24"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-7 gap-3">
        <div>
          <span className="inline-block px-4 py-1.5 rounded-full bg-card border border-border-subtle text-green text-[11px] font-semibold uppercase tracking-[0.16em] mb-3">
            Shop by Aisle
          </span>
          <RevealText
            as="h2"
            text="Browse Fresh Categories"
            className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink"
          />
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-green hover:text-green-dark transition-colors"
        >
          <span>View all aisles</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5 sm:gap-4">
        {CATEGORY_CARDS.map((cat, idx) => {
          const Icon = cat.icon;
          const count = products.filter((p) => p.category === cat.category).length;

          return (
            <StaggerItem
              key={cat.category}
              index={idx}
              columns={gridCols}
              className="h-full"
            >
              <motion.div
                whileHover={prefersReduced ? undefined : { y: -6 }}
                whileTap={prefersReduced ? undefined : PRESS_TAP}
                transition={{ duration: 0.28, ease: MOTION_EASE }}
                className="h-full"
              >
                <Link
                  href={`/shop?category=${encodeURIComponent(cat.category)}`}
                  style={{ "--cat-tint": cat.tint } as React.CSSProperties}
                  className="group category-tint-30 rounded-[28px] p-5 h-full min-h-[168px] flex flex-col justify-between shadow-[0_12px_30px_-20px_rgba(16,35,26,0.25)] transition-shadow duration-300 hover:shadow-[0_20px_40px_-20px_rgba(16,35,26,0.32)]"
                >
                  <div className="flex items-start justify-between">
                    <span
                      style={{ backgroundColor: cat.tint }}
                      className="w-12 h-12 rounded-2xl text-white flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-110"
                    >
                      <Icon size={22} strokeWidth={2.1} />
                    </span>
                    <ArrowUpRight
                      size={16}
                      className="text-ink/40 group-hover:text-ink transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </div>

                  <div className="pt-5">
                    <h3 className="text-base font-semibold text-ink leading-tight">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-ink/65 mt-0.5">
                      {count > 0 ? `${count} items` : cat.tagline}
                    </p>
                  </div>
                </Link>
              </motion.div>
            </StaggerItem>
          );
        })}
      </div>
    </section>
  );
}
