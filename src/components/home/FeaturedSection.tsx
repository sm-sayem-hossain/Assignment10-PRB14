"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStoreData } from "@/context/StoreDataContext";
import { ProductCard } from "@/components/shared/ProductCard";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/shared/MotionPrimitives";

export function FeaturedSection() {
  const { products } = useStoreData();
  const featured = products.filter((p) => p.featured).slice(0, 8);

  return (
    <section className="w-full max-w-[1320px] mx-auto px-5 md:px-12 py-12 sm:py-16">
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-5">
          <div>
            <span className="inline-block px-4 py-1.5 rounded-full bg-card border border-border-subtle text-green text-[11px] font-medium uppercase tracking-[0.16em] mb-3">
              Curated Selection
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-ink">
              Featured Groceries
            </h2>
          </div>

          <Link
            href="/shop"
            className="group inline-flex items-center gap-3.5 bg-green hover:bg-green-dark text-white pl-5 pr-1.5 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider transition-colors self-start md:self-auto"
          >
            <span>View Catalogue ({products.length})</span>
            <span className="w-7 h-7 rounded-full bg-white text-ink flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5">
              <ArrowRight size={14} />
            </span>
          </Link>
        </div>
      </Reveal>

      <StaggerGrid className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-9 sm:gap-x-6 sm:gap-y-10">
        {featured.map((product) => (
          <StaggerItem key={product.id}>
            <ProductCard product={product} tone="light" />
          </StaggerItem>
        ))}
      </StaggerGrid>
    </section>
  );
}
