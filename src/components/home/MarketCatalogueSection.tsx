"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { ArrowLeft, ArrowRight, Search, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { ProductCard } from "@/components/shared/ProductCard";
import {
  MOTION_EASE,
  PRESS_TAP,
  ParallaxFrame,
  Reveal,
  RevealText,
  StaggerItem,
  useGridColumns,
} from "@/components/shared/MotionPrimitives";
import { useSmoothScrollTo } from "@/components/shared/SmoothScrollProvider";
import { getCategoryTintVar } from "@/lib/utils";
import type { GroceryCategory } from "@/types";

const CATEGORIES: Array<{ label: string; value: "All" | GroceryCategory }> = [
  { label: "All", value: "All" },
  { label: "Fresh Produce", value: "Fresh Produce" },
  { label: "Dairy & Eggs", value: "Dairy & Eggs" },
  { label: "Bakery & Grains", value: "Bakery & Grains" },
  { label: "Meat & Seafood", value: "Meat & Seafood" },
  { label: "Pantry", value: "Pantry Essentials" },
  { label: "Beverages", value: "Beverages" },
  { label: "Snacks", value: "Artisan Snacks" },
];

type SortOption = "featured" | "price-asc" | "price-desc" | "rating";

const PAGE_SIZE = 24;

export function MarketCatalogueSection() {
  const { stores } = useAuth();
  const { products } = useStoreData();
  const sectionRef = useRef<HTMLElement>(null);
  const scrollTo = useSmoothScrollTo();
  const lenis = useLenis();
  const gridCols = useGridColumns(2, 2, 4);
  const prefersReduced = useReducedMotion();

  const [selectedCategory, setSelectedCategory] = useState<"All" | GroceryCategory>("All");
  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [currentPage, setCurrentPage] = useState(1);

  const activeStoreCount = stores.filter((s) => s.isActive).length;

  const filteredProducts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== "All" && p.category !== selectedCategory) return false;
      if (q && !`${p.name} ${p.category} ${p.storeName} ${p.origin}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
    } else if (sortBy === "rating") {
      sorted.sort((a, b) => b.rating - a.rating);
    } else {
      sorted.sort(
        (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.rating - a.rating
      );
    }
    return sorted;
  }, [products, selectedCategory, searchText, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = filteredProducts.slice(startIndex, startIndex + PAGE_SIZE);

  // Keep Lenis scroll limits in sync when MongoDB items arrive or filters/pages change
  useEffect(() => {
    if (!lenis) return;
    const id = requestAnimationFrame(() => lenis.resize());
    return () => cancelAnimationFrame(id);
  }, [lenis, pageItems.length, selectedCategory, sortBy, searchText, safePage]);

  const handleCategoryChange = (cat: "All" | GroceryCategory) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchText(value);
    setCurrentPage(1);
  };

  const handleSortChange = (value: SortOption) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const goToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(clamped);
    scrollTo(sectionRef.current, 12);
  };

  const clearFilters = () => {
    setSelectedCategory("All");
    setSearchText("");
    setSortBy("featured");
    setCurrentPage(1);
  };

  return (
    <section
      id="market-catalogue"
      ref={sectionRef}
      className="w-full bg-catalogue-gradient py-12 sm:py-16 scroll-mt-24"
    >
      <div className="w-full max-w-[1320px] mx-auto px-5 md:px-10">
      {/* Editorial Notched Banner with --banner-gradient & 40px image parallax */}
      <div className="mb-10 sm:mb-12">
        <div className="relative rounded-[28px] bg-banner-gradient p-2 sm:p-3 shadow-[0_18px_45px_-26px_rgba(15,84,52,0.25)]">
          <div className="relative w-full h-[260px] sm:h-[320px] rounded-[22px] overflow-hidden bg-green-dark">
            <ParallaxFrame distance={40} className="absolute inset-0">
              <Image
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&auto=format&fit=crop&q=85"
                alt="Fresh organic grocery market aisles"
                fill
                className="object-cover"
                sizes="100vw"
              />
            </ParallaxFrame>
            <div className="absolute inset-0 bg-gradient-to-t from-green-dark/90 via-green/40 to-transparent pointer-events-none" />

            <div className="absolute bottom-7 left-7 sm:bottom-10 sm:left-10 max-w-md text-bg z-10">
              <RevealText
                as="h3"
                text="Browse the full market"
                className="text-2xl sm:text-3xl font-semibold tracking-tight mb-2 text-white"
                paragraph={
                  products.length > 0
                    ? `${products.length} fresh items across ${activeStoreCount} active partner stores — filter by aisle and shop page by page.`
                    : "Filter by aisle, search across partner stores, and shop fresh groceries page by page."
                }
                paragraphClassName="text-xs sm:text-sm text-white/88 font-normal leading-relaxed"
                exitOnScroll={false}
              />
            </div>
          </div>

          {/* Signature Top-Right Notch */}
          <div className="hidden md:block absolute right-0 -top-2 bg-bg pl-6 pb-3 pt-1 rounded-bl-3xl max-w-md z-10">
            <p className="text-2xl lg:text-[2rem] font-normal text-ink leading-[1.15] text-right">
              Everything fresh,
              <span className="block">all in one aisle</span>
            </p>
          </div>
        </div>
      </div>

      {/* Controls: Heading + Search + Sort */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-6">
        <div>
          <Reveal exitOnScroll={false}>
            <span className="inline-block px-4 py-1.5 rounded-full bg-banner-gradient text-green-dark text-[11px] font-semibold uppercase tracking-[0.16em] mb-3 border border-border-subtle">
              Live Marketplace
            </span>
          </Reveal>
          <RevealText
            as="h2"
            text="Shop All Groceries"
            className="text-3xl sm:text-4xl font-medium tracking-tight text-ink"
          />
        </div>

        <Reveal delay={0.12} className="w-full lg:w-auto">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-[270px]">
              <Search
                size={15}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-mute"
              />
              <input
                type="text"
                value={searchText}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search products or stores..."
                aria-label="Search products"
                className="w-full rounded-full bg-card border border-border-subtle pl-10 pr-9 py-2.5 text-xs sm:text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-green/25"
              />
              {searchText && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-mute hover:text-ink cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              aria-label="Sort products"
              className="rounded-full bg-card border border-border-subtle px-4 py-2.5 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-green/25 cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </Reveal>
      </div>

      {/* Category Filter Row using Category Tints */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.value;
          const tintVar =
            cat.value === "All"
              ? "var(--green)"
              : getCategoryTintVar(cat.value);
          return (
            <motion.button
              whileTap={prefersReduced ? undefined : PRESS_TAP}
              key={cat.label}
              type="button"
              onClick={() => handleCategoryChange(cat.value)}
              style={
                !active && cat.value !== "All"
                  ? ({ "--cat-tint": tintVar } as React.CSSProperties)
                  : undefined
              }
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-green text-white shadow-sm"
                  : cat.value === "All"
                  ? "bg-card text-ink border border-border-subtle hover:border-green/40"
                  : "category-tint text-ink hover:brightness-95"
              }`}
            >
              {cat.label}
            </motion.button>
          );
        })}
      </div>

      {/* Paginated 4-Column Product Grid with Row-by-Row Stagger & Top-Exit Scroll Link */}
      {pageItems.length === 0 ? (
        <motion.div
          key="empty"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: MOTION_EASE }}
          className="rounded-[2rem] bg-card border border-border-subtle py-16 px-6 text-center space-y-4"
        >
          <p className="text-base font-medium text-ink">
            {products.length === 0
              ? "Loading fresh groceries from partner stores..."
              : "No groceries match your current filter."}
          </p>
          <p className="text-xs text-mute">
            {products.length === 0
              ? "Items will sharpen into view as soon as the live catalogue arrives."
              : "Try clearing your search or choosing another aisle."}
          </p>
          {products.length > 0 && (
            <motion.button
              whileTap={prefersReduced ? undefined : PRESS_TAP}
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center justify-center rounded-full bg-green hover:bg-green-dark text-white px-6 py-2.5 text-xs font-medium transition-colors cursor-pointer"
            >
              Clear filters
            </motion.button>
          )}
        </motion.div>
      ) : (
        <div
          key={`${selectedCategory}-${sortBy}-${searchText}-${safePage}`}
          className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10 sm:gap-x-7 sm:gap-y-12 lg:gap-x-8 lg:gap-y-14"
        >
          {pageItems.map((product, index) => (
            <StaggerItem
              key={product.id}
              index={index}
              columns={gridCols}
              className="h-full"
            >
              <ProductCard product={product} tone="light" />
            </StaggerItem>
          ))}
        </div>
      )}

      {/* Pagination Footer + Full Shop Link */}
      <div className="mt-12 sm:mt-16 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-mute font-mono-tabular">
          {filteredProducts.length > 0
            ? `Showing ${startIndex + 1}–${Math.min(
                startIndex + PAGE_SIZE,
                filteredProducts.length
              )} of ${filteredProducts.length} items`
            : "0 items found"}
        </p>

        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <motion.button
              whileTap={prefersReduced ? undefined : PRESS_TAP}
              type="button"
              disabled={safePage <= 1}
              onClick={() => goToPage(safePage - 1)}
              aria-label="Previous page"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-card border border-border-subtle text-xs font-medium text-ink hover:bg-green hover:text-white hover:border-green disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ArrowLeft size={13} />
              <span className="hidden sm:inline">Prev</span>
            </motion.button>

            {Array.from({ length: totalPages })
              .map((_, idx) => idx + 1)
              .filter(
                (page) =>
                  page === 1 ||
                  page === totalPages ||
                  Math.abs(page - safePage) <= 1
              )
              .reduce<Array<number | "ellipsis">>((acc, page, idx, arr) => {
                if (idx > 0 && page - arr[idx - 1] > 1) {
                  acc.push("ellipsis");
                }
                acc.push(page);
                return acc;
              }, [])
              .map((entry, idx) =>
                entry === "ellipsis" ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-2 text-xs text-mute"
                  >
                    ...
                  </span>
                ) : (
                  <motion.button
                    whileTap={prefersReduced ? undefined : PRESS_TAP}
                    key={entry}
                    type="button"
                    onClick={() => goToPage(entry)}
                    className={`w-9 h-9 rounded-full text-xs font-semibold font-mono-tabular transition-colors cursor-pointer ${
                      entry === safePage
                        ? "bg-green text-white"
                        : "bg-card border border-border-subtle text-mute hover:text-ink hover:border-green/40"
                    }`}
                  >
                    {entry}
                  </motion.button>
                )
              )}

            <motion.button
              whileTap={prefersReduced ? undefined : PRESS_TAP}
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => goToPage(safePage + 1)}
              aria-label="Next page"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-card border border-border-subtle text-xs font-medium text-ink hover:bg-green hover:text-white hover:border-green disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <ArrowRight size={13} />
            </motion.button>
          </div>
        )}

        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-green hover:text-green-dark hover:underline underline-offset-4"
        >
          <span>Open Full Shop</span>
          <ArrowRight size={13} />
        </Link>
      </div>
      </div>
    </section>
  );
}
