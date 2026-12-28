"use client";

import React from "react";
import Link from "next/link";
import { RevealText, StaggerItem, useGridColumns } from "@/components/shared/MotionPrimitives";

const TAZA_CATEGORIES = [
  {
    emoji: "🥦",
    name: "Vegetables",
    tint: "#5cc46a",
    href: "/shop?category=Fresh+Produce",
  },
  {
    emoji: "🍎",
    name: "Fruits",
    tint: "#4bb8e8",
    href: "/shop?category=Fresh+Produce",
  },
  {
    emoji: "🥛",
    name: "Dairy & eggs",
    tint: "#9b86f0",
    href: "/shop?category=Dairy+%26+Eggs",
  },
  {
    emoji: "🍞",
    name: "Bakery",
    tint: "#f0707a",
    href: "/shop?category=Bakery+%26+Grains",
  },
  {
    emoji: "🐟",
    name: "Fish & meat",
    tint: "#e879b0",
    href: "/shop?category=Meat+%26+Seafood",
  },
  {
    emoji: "🧃",
    name: "Drinks",
    tint: "#f2b632",
    href: "/shop?category=Beverages",
  },
] as const;

export function CategorySection() {
  const gridCols = useGridColumns(3, 3, 6);

  return (
    <section
      id="categories"
      className="w-full max-w-[1320px] mx-auto px-5 md:px-10 py-10 sm:py-12 scroll-mt-24"
    >
      <RevealText
        as="h2"
        text="Shop by category"
        className="text-3xl sm:text-4xl font-bold tracking-tight text-ink mb-6"
      />

      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3.5">
        {TAZA_CATEGORIES.map((cat, idx) => (
          <StaggerItem key={cat.name} index={idx} columns={gridCols}>
            <Link
              href={cat.href}
              style={{ "--cat-tint": cat.tint } as React.CSSProperties}
              className="group category-tint rounded-[18px] px-2.5 py-5 text-center flex flex-col items-center justify-center h-full transition-colors"
            >
              <span
                aria-hidden="true"
                className="block text-[52px] sm:text-[64px] leading-[1.3] transition-transform duration-[400ms] ease-[cubic-bezier(0.3,1.8,0.5,1)] group-hover:-translate-y-2 group-hover:scale-[1.18] group-hover:-rotate-6"
              >
                {cat.emoji}
              </span>
              <span className="mt-1 text-sm sm:text-[15px] font-bold text-ink">
                {cat.name}
              </span>
            </Link>
          </StaggerItem>
        ))}
      </div>
    </section>
  );
}
