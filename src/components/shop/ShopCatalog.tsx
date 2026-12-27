"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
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
import { formatCurrency } from "@/lib/utils";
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
    />
  );
}

function ShopCatalogInner({
  initialCategory,
  initialStore,
  initialSort,
}: {
  initialCategory: string;
  initialStore: string;
  initialSort: string;
}) {
  const { products } = useStoreData();
  const { stores } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedStore, setSelectedStore] = useState<string>(initialStore);
  const [availabilityFilter, setAvailabilityFilter] = useState<
    "all" | "in-stock" | "offers" | "organic"
  >("all");
  const [maxPrice, setMaxPrice] = useState<number>(1600);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState(initialSort);
  const [gridCols, setGridCols] = useState<3 | 4>(3);
  const [currentPage, setCurrentPage] = useState(1);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const sortRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = 9;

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
        const hay = `${item.name} ${item.category} ${item.storeName} ${item.description} ${item.origin}`.toLowerCase();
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
  }, [products, selectedCategory, selectedStore, availabilityFilter, maxPrice, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, safePage]);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderFilterSidebar = () => (
    <div className="space-y-6">
      {/* Search Box */}
      <div className="relative">
        <Search
          size={15}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5E665F]"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search produce, pantry, store..."
          className="w-full bg-[#F2F1EC] focus:bg-[#FFFFFF] rounded-2xl pl-11 pr-9 py-3 text-xs font-medium text-[#141915] placeholder:text-[#7D857E] focus:outline-none focus:shadow-[0_8px_24px_-12px_rgba(20,25,21,0.16)] transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E665F] hover:text-[#141915] cursor-pointer"
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="rounded-3xl bg-[#F2F1EC]/75 p-4">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5E665F] block mb-3 px-2">
          Aisles & Categories
        </span>
        <div className="space-y-1">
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
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                  active
                    ? "bg-[#244232] text-[#FAFAF8] font-bold"
                    : "text-[#3C433D] hover:bg-[#FAFAF8]/70 font-medium"
                }`}
              >
                <span>{category}</span>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    active ? "text-[#C8D8CE]" : "text-[#7D857E]"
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
      <div className="rounded-3xl bg-[#F2F1EC]/75 p-4">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5E665F] block mb-3 px-2">
          Partner Grocers
        </span>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setSelectedStore("All");
              setCurrentPage(1);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
              selectedStore === "All"
                ? "bg-[#141915] text-[#FAFAF8] font-bold"
                : "text-[#3C433D] hover:bg-[#FAFAF8]/70 font-medium"
            }`}
          >
            <span>All Partner Stores</span>
          </button>
          {stores.map((store) => {
            const active = selectedStore === store.id;
            return (
              <button
                key={store.id}
                type="button"
                onClick={() => {
                  setSelectedStore(store.id);
                  setCurrentPage(1);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                  active
                    ? "bg-[#141915] text-[#FAFAF8] font-bold"
                    : "text-[#3C433D] hover:bg-[#FAFAF8]/70 font-medium"
                }`}
              >
                <span className="truncate">{store.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dietary & Stock Quick Filter */}
      <div className="rounded-3xl bg-[#F2F1EC]/75 p-4">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5E665F] block mb-3 px-2">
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
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-[#244232] text-[#FAFAF8]"
                    : "bg-[#FAFAF8]/75 text-[#3C433D] hover:bg-[#FAFAF8]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Ceiling Slider */}
      <div className="rounded-3xl bg-[#F2F1EC]/75 p-4">
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5E665F]">
            Max Price
          </span>
          <span className="font-mono-tabular text-xs font-bold text-[#141915]">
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
        <div className="flex justify-between text-[10px] text-[#7D857E] mt-1.5 font-mono-tabular">
          <span>৳150</span>
          <span>৳1,600</span>
        </div>
      </div>

      {activeFiltersCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2.5 px-4 rounded-full bg-[#141915] text-[#FAFAF8] text-xs font-semibold hover:bg-[#244232] transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw size={13} />
          <span>Reset Filters ({activeFiltersCount})</span>
        </button>
      )}
    </div>
  );

  return (
    <section
      ref={topRef}
      className="w-full max-w-[1400px] mx-auto px-5 md:px-12 pt-6 sm:pt-10 pb-16 scroll-mt-24"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
        <div>
          <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#5E665F] block mb-2">
            Marketplace Catalogue
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#141915]">
            Shop Fresh Groceries
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-[#5E665F] max-w-sm leading-relaxed">
          Browse {products.length} curated items across produce, grass-fed dairy, artisan pantry staples, and fresh bakery drops.
        </p>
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
              className="fixed inset-0 bg-[#141915]/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-[320px] max-w-[88vw] h-full bg-[#FAFAF8] p-5 overflow-y-auto z-10 flex flex-col justify-between shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#141915]">
                    Filters & Aisles
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="w-8 h-8 rounded-full bg-[#F2F1EC] flex items-center justify-center"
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
                className="w-full py-3 mt-6 rounded-full bg-[#244232] text-[#FAFAF8] text-xs font-bold uppercase tracking-wider"
              >
                Show {filteredProducts.length} Items
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24">
          {renderFilterSidebar()}
        </aside>

        {/* Product Catalog Main */}
        <div className="lg:col-span-9">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F2F1EC] text-xs font-bold text-[#141915]"
              >
                <SlidersHorizontal size={14} />
                <span>Filters{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}</span>
              </button>

              <p className="text-xs font-semibold text-[#5E665F]">
                Showing{" "}
                <span className="text-[#141915] font-bold">
                  {filteredProducts.length === 0 ? 0 : (safePage - 1) * itemsPerPage + 1}–
                  {Math.min(safePage * itemsPerPage, filteredProducts.length)}
                </span>{" "}
                of <span className="text-[#141915] font-bold">{filteredProducts.length}</span>{" "}
                items
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Sort Menu */}
              <div className="relative" ref={sortRef}>
                <button
                  type="button"
                  onClick={() => setIsSortOpen((v) => !v)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#F2F1EC] hover:bg-[#E7ECE8] text-xs font-semibold text-[#141915] transition-colors cursor-pointer"
                >
                  <ArrowUpDown size={13} className="text-[#244232]" />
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
                      className="absolute right-0 top-full mt-2 w-52 bg-[#FFFFFF] rounded-2xl p-1.5 shadow-[0_20px_45px_-12px_rgba(20,25,21,0.2)] z-40"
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
                                ? "bg-[#141915] text-[#FAFAF8] font-semibold"
                                : "text-[#3C433D] hover:bg-[#F2F1EC]"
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
              <div className="hidden md:flex items-center gap-1 bg-[#F2F1EC] rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setGridCols(3)}
                  aria-label="3 column grid"
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    gridCols === 3
                      ? "bg-[#141915] text-[#FAFAF8]"
                      : "text-[#5E665F] hover:text-[#141915]"
                  }`}
                >
                  <Grid3X3 size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setGridCols(4)}
                  aria-label="4 column grid"
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    gridCols === 4
                      ? "bg-[#141915] text-[#FAFAF8]"
                      : "text-[#5E665F] hover:text-[#141915]"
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
                className={`grid gap-3.5 sm:gap-5 ${
                  gridCols === 3
                    ? "grid-cols-2 md:grid-cols-3"
                    : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
                }`}
              >
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    tone="light"
                    showViewDetails
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-12">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => goToPage(safePage - 1)}
                    aria-label="Previous page"
                    className="w-10 h-10 rounded-full bg-[#F2F1EC] hover:bg-[#E7ECE8] disabled:opacity-40 flex items-center justify-center text-[#141915] transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const page = idx + 1;
                    const active = safePage === page;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => goToPage(page)}
                        className={`w-10 h-10 rounded-full font-mono-tabular text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? "bg-[#244232] text-[#FAFAF8]"
                            : "bg-[#F2F1EC] text-[#3C433D] hover:bg-[#E7ECE8]"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() => goToPage(safePage + 1)}
                    aria-label="Next page"
                    className="w-10 h-10 rounded-full bg-[#F2F1EC] hover:bg-[#E7ECE8] disabled:opacity-40 flex items-center justify-center text-[#141915] transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
