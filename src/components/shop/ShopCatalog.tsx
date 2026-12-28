"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import {
  ArrowRight,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  LayoutGrid,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { ProductCard } from "@/components/shared/ProductCard";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  MOTION_EASE,
  PRESS_TAP,
  Reveal,
  RevealText,
  StaggerItem,
  useGridColumns,
} from "@/components/shared/MotionPrimitives";
import { useSmoothScrollTo } from "@/components/shared/SmoothScrollProvider";
import { formatCurrency, getCategoryTintVar } from "@/lib/utils";
import type { GroceryCategory } from "@/types";

const CATEGORIES: ("All" | GroceryCategory)[] = [
  "All",
  "Fresh Produce",
  "Dairy & Eggs",
  "Bakery & Grains",
  "Meat & Seafood",
  "Pantry Essentials",
  "Beverages",
  "Artisan Snacks",
];

const SORT_OPTIONS = [
  { id: "featured", label: "Featured First" },
  { id: "price-low", label: "Price: Low to High" },
  { id: "price-high", label: "Price: High to Low" },
  { id: "rating", label: "Highest Rated" },
  { id: "savings", label: "Biggest Savings" },
];

export function ShopCatalog() {
  const searchParams = useSearchParams();
  return (
    <ShopCatalogInner
      key={searchParams.toString()}
      initialCategory={searchParams.get("category") || "All"}
      initialStore={searchParams.get("store") || "All"}
      initialSort={searchParams.get("sort") || "featured"}
      initialFilter={
        (searchParams.get("filter") as "all" | "in-stock" | "offers" | "organic") ||
        "all"
      }
      initialViewStores={searchParams.get("view") === "stores"}
    />
  );
}

function ShopCatalogInner({
  initialCategory,
  initialStore,
  initialSort,
  initialFilter,
  initialViewStores,
}: {
  initialCategory: string;
  initialStore: string;
  initialSort: string;
  initialFilter: "all" | "in-stock" | "offers" | "organic";
  initialViewStores: boolean;
}) {
  const { products } = useStoreData();
  const { stores } = useAuth();
  const lenis = useLenis();
  const scrollTo = useSmoothScrollTo();
  const prefersReduced = useReducedMotion();

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedStore, setSelectedStore] = useState<string>(initialStore);
  const [availabilityFilter, setAvailabilityFilter] = useState<
    "all" | "in-stock" | "offers" | "organic"
  >(initialFilter);
  const [showStoresStrip, setShowStoresStrip] = useState<boolean>(initialViewStores);
  const [maxPrice, setMaxPrice] = useState<number>(1600);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState(initialSort);
  const [gridCols, setGridCols] = useState<3 | 4>(3);
  const [currentPage, setCurrentPage] = useState(1);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const responsiveCols = useGridColumns(2, 3, gridCols);
  const sortRef = useRef<HTMLDivElement>(null);
  const catalogRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = gridCols * 8;

  useEffect(() => {
    const handleOpen = () => setMobileDrawerOpen(true);
    window.addEventListener("open-shop-filter", handleOpen);
    return () => window.removeEventListener("open-shop-filter", handleOpen);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setIsSortOpen(false);
      }
    };
    if (isSortOpen) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isSortOpen]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== "All") count++;
    if (selectedStore !== "All") count++;
    if (availabilityFilter !== "all") count++;
    if (maxPrice < 1600) count++;
    if (searchQuery.trim()) count++;
    return count;
  }, [selectedCategory, selectedStore, availabilityFilter, maxPrice, searchQuery]);

  const resetFilters = () => {
    setSelectedCategory("All");
    setSelectedStore("All");
    setAvailabilityFilter("all");
    setMaxPrice(1600);
    setSearchQuery("");
    setSortBy("featured");
    setCurrentPage(1);
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = products.filter((item) => {
      const effectivePrice = item.discountPrice ?? item.price;

      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (selectedStore !== "All" && item.storeId !== selectedStore) {
        return false;
      }
      if (availabilityFilter === "in-stock" && item.stock <= 0) {
        return false;
      }
      if (
        availabilityFilter === "offers" &&
        (!item.discountPrice || item.discountPrice >= item.price)
      ) {
        return false;
      }
      if (availabilityFilter === "organic" && !item.organic) {
        return false;
      }
      if (effectivePrice > maxPrice) {
        return false;
      }
      if (query) {
        const hay =
          `${item.name} ${item.category} ${item.storeName} ${item.description} ${item.origin}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "price-low") {
      sorted.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
    } else if (sortBy === "price-high") {
      sorted.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
    } else if (sortBy === "rating") {
      sorted.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "savings") {
      sorted.sort((a, b) => {
        const sa = a.discountPrice ? a.price - a.discountPrice : 0;
        const sb = b.discountPrice ? b.price - b.discountPrice : 0;
        return sb - sa;
      });
    } else {
      sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }

    return sorted;
  }, [
    products,
    selectedCategory,
    selectedStore,
    availabilityFilter,
    maxPrice,
    searchQuery,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, safePage, itemsPerPage]);

  useEffect(() => {
    if (!lenis) return;
    const id = requestAnimationFrame(() => lenis.resize());
    return () => cancelAnimationFrame(id);
  }, [lenis, paginatedProducts.length, selectedCategory, selectedStore, availabilityFilter, maxPrice, searchQuery, sortBy, safePage]);

  const goToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(clamped);
    scrollTo(catalogRef.current, 16);
  };

  const activeStoreName =
    selectedStore === "All"
      ? null
      : stores.find((s) => s.id === selectedStore)?.name ?? null;

  const renderFilterSidebar = () => (
    <div className="space-y-3">
      {/* Search Box */}
      <div className="relative">
        <Search
          size={14}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mute"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search produce, pantry, store..."
          className="w-full bg-card rounded-full pl-10 pr-9 py-2.5 text-xs font-medium text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/40 transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-mute hover:text-ink cursor-pointer"
            aria-label="Clear search"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="rounded-[20px] bg-card p-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-mute block mb-2 px-2">
          Aisles & Categories
        </span>
        <div className="space-y-0.5">
          {CATEGORIES.map((category) => {
            const count =
              category === "All"
                ? products.length
                : products.filter((p) => p.category === category).length;
            const active = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCategory(category);
                  setCurrentPage(1);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                  active
                    ? "bg-green text-white font-bold"
                    : "text-ink/85 hover:bg-bg font-medium"
                }`}
              >
                <span className="truncate">{category}</span>
                <span
                  className={`font-mono-tabular text-[10px] ${
                    active ? "text-lime" : "text-mute"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Store Filter */}
      <div className="rounded-[20px] bg-card p-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-mute block mb-2 px-2">
          Partner Grocers
        </span>
        <select
          value={selectedStore}
          onChange={(e) => {
            setSelectedStore(e.target.value);
            setCurrentPage(1);
          }}
          aria-label="Filter by partner store"
          className="w-full rounded-xl bg-bg px-3 py-2 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-lime/35 cursor-pointer"
        >
          <option value="All">All Partner Stores</option>
          {stores.map((store) => (
            <option key={store.id} value={store.id}>
              {store.name}
            </option>
          ))}
        </select>
      </div>

      {/* Dietary & Stock Quick Filter */}
      <div className="rounded-[20px] bg-card p-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-mute block mb-2 px-2">
          Preference & Availability
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: "all", label: "All Items" },
            { id: "in-stock", label: "In Stock" },
            { id: "offers", label: "On Offer" },
            { id: "organic", label: "Organic" },
          ].map((opt) => {
            const active = availabilityFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setAvailabilityFilter(opt.id as typeof availabilityFilter);
                  setCurrentPage(1);
                }}
                className={`py-1.5 px-2.5 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-green text-white"
                    : "bg-bg text-ink/85 hover:bg-sky/40"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Ceiling Slider */}
      <div className="rounded-[20px] bg-card p-3">
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-mute">
            Max Price
          </span>
          <span className="font-mono-tabular text-xs font-bold text-lime">
            {formatCurrency(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={150}
          max={1600}
          step={50}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setCurrentPage(1);
          }}
          className="w-full gb-range"
          aria-label="Filter maximum price"
        />
        <div className="flex justify-between text-[10px] text-mute mt-1 font-mono-tabular">
          <span>৳150</span>
          <span>৳1,600</span>
        </div>
      </div>

      {activeFiltersCount > 0 && (
        <motion.button
          whileTap={prefersReduced ? undefined : PRESS_TAP}
          type="button"
          onClick={resetFilters}
          className="w-full py-2.5 px-4 rounded-full bg-green hover:bg-green-dark text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw size={13} />
          <span>Reset Filters ({activeFiltersCount})</span>
        </motion.button>
      )}
    </div>
  );

  return (
    <section className="w-full max-w-[1320px] mx-auto px-5 md:px-10 pt-4 sm:pt-6 pb-16">
      {/* Taza Bazar Dark-Mode Sky-to-Card Banner */}
      <div className="rounded-[26px] bg-banner-gradient px-7 py-10 sm:px-12 sm:py-12 mb-8 sm:mb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center text-center">
          <Reveal exitOnScroll={false}>
            <div
              className="text-5xl sm:text-6xl lg:text-[4.25rem] leading-[1.18] select-none"
              aria-hidden="true"
            >
              🥦🥕🍅🥑
              <br />
              🍎🥐🥛🐟
            </div>
          </Reveal>

          <div className="flex flex-col items-center">
            <RevealText
              as="h1"
              text={
                activeStoreName
                  ? activeStoreName
                  : selectedCategory !== "All"
                  ? selectedCategory
                  : "Shop Fresh Groceries"
              }
              trigger="mount"
              exitOnScroll={false}
              className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-ink leading-[1.12]"
              paragraph={`Browse ${products.length} farm-fresh items across ${stores.filter((s) => s.isActive).length} active partner stores — delivered chilled to your kitchen.`}
              paragraphClassName="text-sm sm:text-base text-mute max-w-md leading-relaxed mt-3 mb-6"
            />
            <div className="flex flex-wrap items-center justify-center gap-3">
              <motion.button
                whileTap={prefersReduced ? undefined : PRESS_TAP}
                type="button"
                onClick={() => {
                  setAvailabilityFilter("offers");
                  setCurrentPage(1);
                  scrollTo(catalogRef.current, 16);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-green hover:bg-green-dark text-white px-6 py-2.5 text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>See today&apos;s offers</span>
                <ArrowRight size={15} />
              </motion.button>
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 rounded-full bg-card text-ink hover:text-lime px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>Clear filters</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Partner Stores Directory Strip (when coming from "Explore all stores") */}
      {showStoresStrip && (
        <div className="mb-6 rounded-[22px] bg-card p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-ink">
                Partner Grocery Stores ({stores.filter((s) => s.isActive).length})
              </h2>
              <p className="text-xs text-mute">
                Pick a store to filter its fresh inventory below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowStoresStrip(false)}
              className="w-8 h-8 rounded-full bg-bg text-mute hover:text-ink flex items-center justify-center cursor-pointer"
              aria-label="Hide stores strip"
            >
              <X size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {stores
              .filter((s) => s.isActive)
              .map((store) => {
                const active = selectedStore === store.id;
                const count = products.filter((p) => p.storeId === store.id).length;
                return (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => {
                      setSelectedStore(active ? "All" : store.id);
                      setCurrentPage(1);
                      scrollTo(catalogRef.current, 16);
                    }}
                    className={`rounded-2xl p-3.5 text-left transition-colors cursor-pointer ${
                      active
                        ? "bg-green text-white"
                        : "bg-bg hover:bg-sky/35 text-ink"
                    }`}
                  >
                    <p className="text-xs font-bold truncate">{store.name}</p>
                    <p
                      className={`text-[11px] truncate mt-0.5 ${
                        active ? "text-white/80" : "text-mute"
                      }`}
                    >
                      {store.location} · {store.deliveryEta}
                    </p>
                    <p
                      className={`font-mono-tabular text-[11px] font-semibold mt-1.5 ${
                        active ? "text-lime" : "text-lime"
                      }`}
                    >
                      {count} items
                    </p>
                  </button>
                );
              })}
          </div>
        </div>
      )}

      {/* Quick Tinted Category Pills */}
      <div
        ref={catalogRef}
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6 scroll-mt-24"
      >
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          const tintVar =
            category === "All" ? "var(--green)" : getCategoryTintVar(category);
          return (
            <motion.button
              whileTap={prefersReduced ? undefined : PRESS_TAP}
              key={category}
              type="button"
              onClick={() => {
                setSelectedCategory(category);
                setCurrentPage(1);
              }}
              style={
                !active && category !== "All"
                  ? ({ "--cat-tint": tintVar } as React.CSSProperties)
                  : undefined
              }
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-green text-white"
                  : category === "All"
                  ? "bg-card text-ink hover:bg-sky/40"
                  : "category-tint text-ink hover:brightness-110"
              }`}
            >
              {category}
            </motion.button>
          );
        })}
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-[70] flex justify-end lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: MOTION_EASE }}
              className="relative w-[320px] max-w-[88vw] h-full bg-bg p-5 overflow-y-auto z-10 flex flex-col justify-between shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">
                    Filters & Aisles
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="w-8 h-8 rounded-full bg-card text-ink flex items-center justify-center cursor-pointer"
                    aria-label="Close filters"
                  >
                    <X size={15} />
                  </button>
                </div>
                {renderFilterSidebar()}
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="w-full py-3 mt-6 rounded-full bg-green hover:bg-green-dark text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Show {filteredProducts.length} Items
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-20 lg:self-start">
          {renderFilterSidebar()}
        </aside>

        {/* Product Catalog Main */}
        <div className="lg:col-span-9">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card text-xs font-bold text-ink cursor-pointer"
              >
                <SlidersHorizontal size={14} />
                <span>
                  Filters{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}
                </span>
              </button>

              <p className="text-xs font-medium text-mute">
                Showing{" "}
                <span className="text-ink font-semibold font-mono-tabular">
                  {filteredProducts.length === 0
                    ? 0
                    : (safePage - 1) * itemsPerPage + 1}
                  –{Math.min(safePage * itemsPerPage, filteredProducts.length)}
                </span>{" "}
                of{" "}
                <span className="text-ink font-semibold font-mono-tabular">
                  {filteredProducts.length}
                </span>{" "}
                items
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Sort Menu */}
              <div className="relative" ref={sortRef}>
                <button
                  type="button"
                  onClick={() => setIsSortOpen((v) => !v)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-card hover:bg-sky/40 text-xs font-semibold text-ink transition-colors cursor-pointer"
                >
                  <ArrowUpDown size={13} className="text-lime" />
                  <span>{SORT_OPTIONS.find((s) => s.id === sortBy)?.label}</span>
                  <ChevronDown
                    size={13}
                    className={`transition-transform ${isSortOpen ? "rotate-180" : ""}`}
                  />
                </button>

                <AnimatePresence>
                  {isSortOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 top-full mt-2 w-52 bg-card rounded-2xl p-1.5 shadow-[0_20px_45px_-12px_rgba(0,0,0,0.45)] z-40"
                    >
                      {SORT_OPTIONS.map((opt) => {
                        const selected = sortBy === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setSortBy(opt.id);
                              setIsSortOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                              selected
                                ? "bg-green text-white font-semibold"
                                : "text-ink/85 hover:bg-bg"
                            }`}
                          >
                            <span>{opt.label}</span>
                            {selected && <Check size={13} />}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Grid Switcher */}
              <div className="hidden md:flex items-center gap-1 bg-card rounded-full p-1">
                <button
                  type="button"
                  onClick={() => {
                    setGridCols(3);
                    setCurrentPage(1);
                  }}
                  aria-label="3 column grid"
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    gridCols === 3
                      ? "bg-green text-white"
                      : "text-mute hover:text-ink"
                  }`}
                >
                  <Grid3X3 size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGridCols(4);
                    setCurrentPage(1);
                  }}
                  aria-label="4 column grid"
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    gridCols === 4
                      ? "bg-green text-white"
                      : "text-mute hover:text-ink"
                  }`}
                >
                  <LayoutGrid size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Product Grid or Empty State */}
          {filteredProducts.length === 0 ? (
            <EmptyState
              variant="search"
              title="No groceries matched those filters"
              description="Try adjusting your search keywords, widening your price ceiling, or clearing category filters."
              actionLabel="Reset All Filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <div
                key={`${selectedCategory}-${selectedStore}-${availabilityFilter}-${sortBy}-${searchQuery}-${maxPrice}-${safePage}-${gridCols}`}
                className={`grid gap-3.5 sm:gap-5 ${
                  gridCols === 3
                    ? "grid-cols-2 md:grid-cols-3"
                    : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
                }`}
              >
                {paginatedProducts.map((product, index) => (
                  <StaggerItem
                    key={product.id}
                    index={index}
                    columns={responsiveCols}
                    className="h-full"
                  >
                    <ProductCard product={product} tone="light" showViewDetails />
                  </StaggerItem>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-12">
                  <motion.button
                    whileTap={prefersReduced ? undefined : PRESS_TAP}
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => goToPage(safePage - 1)}
                    aria-label="Previous page"
                    className="w-10 h-10 rounded-full bg-card hover:bg-green hover:text-white disabled:opacity-40 flex items-center justify-center text-ink transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} />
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
                          className={`w-10 h-10 rounded-full font-mono-tabular text-xs font-bold transition-colors cursor-pointer ${
                            safePage === entry
                              ? "bg-green text-white"
                              : "bg-card text-mute hover:text-ink"
                          }`}
                        >
                          {entry}
                        </motion.button>
                      )
                    )}

                  <motion.button
                    whileTap={prefersReduced ? undefined : PRESS_TAP}
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() => goToPage(safePage + 1)}
                    aria-label="Next page"
                    className="w-10 h-10 rounded-full bg-card hover:bg-green hover:text-white disabled:opacity-40 flex items-center justify-center text-ink transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={16} />
                  </motion.button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
