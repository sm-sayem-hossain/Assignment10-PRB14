"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Search,
  ShoppingBag,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/utils";
import type { GroceryCategory } from "@/types";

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

const QUICK_CATEGORIES: Array<{ label: string; value: "All" | GroceryCategory }> = [
  { label: "All", value: "All" },
  { label: "Produce", value: "Fresh Produce" },
  { label: "Dairy", value: "Dairy & Eggs" },
  { label: "Pantry", value: "Pantry Essentials" },
  { label: "Bakery", value: "Bakery & Grains" },
];

export function HeroSection() {
  const router = useRouter();
  const { stores } = useAuth();
  const { products } = useStoreData();
  const { addToCart } = useCart();

  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<"All" | GroceryCategory>("All");
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[activeSlide];
  const activeStoreCount = stores.filter((s) => s.isActive).length;

  const spotlightProducts = useMemo(() => {
    const inStock = products.filter((p) => p.stock > 0);
    const pool = inStock.length > 0 ? inStock : products;
    return [...pool]
      .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.rating - a.rating)
      .slice(0, 3);
  }, [products]);

  const liveSpotlight =
    spotlightProducts.length > 0
      ? spotlightProducts[activeSlide % spotlightProducts.length]
      : null;

  const showcasedProducts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return products
      .filter((p) => {
        if (selectedCategory !== "All" && p.category !== selectedCategory) return false;
        if (q && !`${p.name} ${p.category} ${p.storeName}`.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .slice(0, 4);
  }, [products, selectedCategory, searchText]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchText.trim()) {
      router.push(`/shop?category=${encodeURIComponent(selectedCategory)}`);
    }
  };

  return (
    <section className="w-full overflow-x-clip">
      {/* 1. UPPER CRISP IVORY-WHITE HERO SHEET */}
      <div className="relative z-10 bg-[#F9FAF4] rounded-b-[2.5rem] sm:rounded-b-[3rem] pt-10 sm:pt-14 pb-16 sm:pb-20">
        <div className="w-full max-w-[1320px] mx-auto px-5 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Copy & Metrics */}
            <div className="lg:col-span-5 space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-4"
                >
                  <h1 className="text-4xl sm:text-5xl lg:text-[3.45rem] font-medium tracking-[-0.03em] leading-[1.06] text-[#0D110D]">
                    {slide.titleLine1}
                    <br />
                    {slide.titleLine2}
                  </h1>
                  <p className="text-sm text-[#646B64] leading-relaxed max-w-sm">
                    {slide.subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* CTA Buttons matching reference */}
              <div className="flex flex-wrap items-center gap-5 pt-1">
                <Link
                  href={slide.ctaHref}
                  className="inline-flex items-center justify-center rounded-xl bg-[#0D110D] hover:bg-[#132A17] text-white px-7 py-3 text-xs font-medium transition-colors"
                >
                  Shop now
                </Link>
                <a
                  href="#freshness-craft"
                  className="inline-flex items-center gap-2.5 text-xs font-medium text-[#0D110D] hover:opacity-70 transition-opacity"
                >
                  <span>How it works</span>
                  <span className="w-7 h-7 rounded-full border border-[#0D110D]/25 flex items-center justify-center">
                    <Play size={11} className="fill-[#0D110D] ml-0.5" />
                  </span>
                </a>
              </div>

              {/* Clean Live Stats Row */}
              <div className="flex items-center gap-10 pt-6 sm:pt-8">
                <div>
                  <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0D110D] font-mono-tabular">
                    {products.length}
                  </p>
                  <p className="text-xs text-[#646B64] mt-0.5">
                    Fresh items listed
                  </p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0D110D] font-mono-tabular">
                    {activeStoreCount}
                  </p>
                  <p className="text-xs text-[#646B64] mt-0.5">
                    Active partner stores
                  </p>
                </div>
              </div>
            </div>

            {/* Right Botanical Backdrop + Overlapping Spotlight Product Card */}
            <div className="lg:col-span-7 flex flex-col items-end">
              <div className="relative w-full max-w-[600px] pt-10 sm:pt-12 pb-6">
                {/* Dark Lush Leaf Backdrop Card */}
                <div className="relative w-full h-[270px] sm:h-[310px] rounded-[2rem] overflow-hidden bg-[#132A17]">
                  <Image
                    src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=1400&auto=format&fit=crop&q=80"
                    alt="Deep green botanical background"
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 600px"
                  />
                  {/* Subtle Editorial Vertical Hairlines */}
                  <div
                    className="absolute inset-y-0 left-10 flex gap-3 pointer-events-none opacity-20"
                    aria-hidden="true"
                  >
                    {Array.from({ length: 6 }).map((_, i) => (
                      <span key={i} className="w-px h-full bg-white" />
                    ))}
                  </div>
                  <div className="absolute inset-0 bg-[#0C1C0F]/25" />

                  {/* Bottom-Left Frosted Tag */}
                  <div className="absolute bottom-5 left-5 sm:left-7 flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-white text-[11px] font-medium">
                    <span>{liveSpotlight?.storeName || slide.tag}</span>
                    <span className="w-2 h-2 rounded-full bg-white" />
                  </div>
                </div>

                {/* Overlapping White-Framed Spotlight Product Card (100% live from MongoDB) */}
                {liveSpotlight && (
                  <Link
                    href={`/shop/${liveSpotlight.id}`}
                    className="absolute top-0 right-5 sm:right-12 w-[180px] sm:w-[215px] group"
                  >
                    <div className="rounded-[2rem] bg-white p-2 shadow-[0_24px_55px_-14px_rgba(13,17,13,0.32)] transition-transform duration-300 group-hover:-translate-y-1">
                      <div className="relative h-[175px] sm:h-[205px] rounded-[1.5rem] overflow-hidden bg-[#0A0F0B]">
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
                              className="object-cover"
                              sizes="215px"
                            />
                          </motion.div>
                        </AnimatePresence>
                      </div>
                      <div className="py-3 text-center">
                        <p className="font-mono-tabular text-xs font-semibold text-[#0D110D]">
                          {formatCurrency(liveSpotlight.discountPrice ?? liveSpotlight.price)} · {liveSpotlight.unit}
                        </p>
                        <p className="text-[10px] text-[#646B64] truncate px-2 mt-0.5">
                          {liveSpotlight.name}
                        </p>
                      </div>
                    </div>

                    {/* Signature Lime-Chartreuse Live Product Rating */}
                    <div className="absolute -left-5 bottom-11 w-11 h-11 rounded-full bg-[#C9DC73] text-[#0D110D] flex items-center justify-center text-xs font-semibold shadow-md font-mono-tabular">
                      {liveSpotlight.rating.toFixed(1)}
                    </div>
                  </Link>
                )}
              </div>

              {/* Minimal 3-Slide Controls */}
              <div className="flex items-center gap-2.5 pr-2">
                <span className="font-mono-tabular text-[11px] text-[#646B64] mr-1">
                  0{activeSlide + 1} / 0{HERO_SLIDES.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide(
                      (p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
                    )
                  }
                  aria-label="Previous slide"
                  className="w-8 h-8 rounded-full border border-[#DCE0D8] hover:bg-[#0D110D] hover:text-white hover:border-[#0D110D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowLeft size={13} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide((p) => (p + 1) % HERO_SLIDES.length)
                  }
                  aria-label="Next slide"
                  className="w-8 h-8 rounded-full border border-[#DCE0D8] hover:bg-[#0D110D] hover:text-white hover:border-[#0D110D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. LOWER CURVED DEEP FOREST "SHOP NOW" BAND */}
      <div className="bg-[#1C2F1C] text-white -mt-12 pt-20 sm:pt-24 pb-14 sm:pb-18">
        <div className="w-full max-w-[1320px] mx-auto px-5 md:px-10">
          {/* Top Category Pills + Dark Rounded Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div className="flex flex-wrap items-center gap-2">
              {QUICK_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.value;
                return (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`px-5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-white text-[#132A17]"
                        : "border border-white/25 text-white/90 hover:border-white/60"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="relative flex items-center w-full md:w-[270px] rounded-xl bg-[#142414] border border-white/20 overflow-hidden"
            >
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search"
                className="w-full bg-transparent pl-4 pr-11 py-2.5 text-xs text-white placeholder:text-white/55 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search groceries"
                className="absolute right-1 w-8 h-8 rounded-lg bg-white text-[#0D110D] flex items-center justify-center hover:bg-[#D2DF57] transition-colors cursor-pointer"
              >
                <Search size={14} />
              </button>
            </form>
          </div>

          {/* Shop Now Label + 4 Crisp White Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-2 pt-2 space-y-2.5">
              <h2 className="text-2xl font-medium tracking-tight text-white">
                Shop now
              </h2>
              <p className="text-xs text-white/70 leading-relaxed max-w-[180px]">
                Discover fresh seasonal essentials picked daily for your kitchen.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C9DC73] hover:underline pt-1"
              >
                <span>View all ({products.length})</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="lg:col-span-10 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
              {showcasedProducts.length === 0 ? (
                <div className="col-span-full rounded-[1.6rem] bg-[#0C1C0F] py-12 text-center text-xs text-white/75">
                  No groceries matched &ldquo;{searchText}&rdquo;. Clear search to view all items.
                </div>
              ) : (
                showcasedProducts.map((product) => {
                  const activePrice = product.discountPrice ?? product.price;
                  return (
                    <div
                      key={product.id}
                      className="group relative bg-white text-[#0D110D] rounded-[1.6rem] p-3.5 pt-4 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
                    >
                      {/* Top Row: Price Left + Floating Cart Button Right */}
                      <div className="flex items-start justify-between mb-3">
                        <span className="font-mono-tabular text-base font-semibold text-[#0D110D]">
                          {formatCurrency(activePrice)}
                        </span>
                        <button
                          type="button"
                          disabled={product.stock <= 0}
                          onClick={() => addToCart(product, 1)}
                          aria-label={`Add ${product.name} to basket`}
                          className="w-9 h-9 -mt-1 -mr-1 rounded-full bg-[#F8F9F5] hover:bg-[#132A17] hover:text-white text-[#0D110D] shadow-sm flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
                        >
                          <ShoppingBag size={14} />
                        </button>
                      </div>

                      <Link
                        href={`/shop/${product.id}`}
                        className="relative w-full h-36 sm:h-40 rounded-2xl overflow-hidden bg-[#F8F9F5] block mb-3"
                      >
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 50vw, 220px"
                        />
                      </Link>

                      <Link href={`/shop/${product.id}`}>
                        <h3 className="text-xs sm:text-sm font-medium text-[#0D110D] line-clamp-1 group-hover:text-[#132A17]">
                          {product.name}
                        </h3>
                        <p className="text-[11px] text-[#646B64] truncate mt-0.5">
                          {product.unit} · {product.storeName}
                        </p>
                      </Link>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
