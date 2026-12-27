"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useStoreData } from "@/context/StoreDataContext";
import { ProductCard } from "@/components/shared/ProductCard";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/shared/MotionPrimitives";

export function FeaturedSection() {
  const { products } = useStoreData();
  const featured = products.filter((p) => p.featured).slice(0, 8);

  return (
    <section className="w-full max-w-[1400px] mx-auto px-5 md:px-12 py-12 sm:py-16">
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#5E665F] block mb-2">
              Curated Daily Selection
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#141915]">
              Featured Groceries
            </h2>
          </div>

          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#244232] hover:text-[#141915] transition-colors self-start md:self-auto"
          >
            <span>View Full Catalogue ({products.length})</span>
            <ArrowUpRight
              size={14}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>
      </Reveal>

      <StaggerGrid className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {featured.map((product) => (
          <StaggerItem key={product.id}>
            <ProductCard product={product} tone="light" />
          </StaggerItem>
        ))}
      </StaggerGrid>
    </section>
  );
}
