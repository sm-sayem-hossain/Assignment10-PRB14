"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, ShieldCheck, Star, Truck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency } from "@/lib/utils";

const BG_PHOTO =
  "https://images.unsplash.com/photo-1518843875459-f738682238a6?w=1600&auto=format&fit=crop&q=85";

export function AuthShell({
  eyebrow = "GreenBasket Market",
  tagline = "Fresh harvest delivered straight to your doorstep.",
  children,
}: {
  eyebrow?: string;
  tagline?: string;
  children: React.ReactNode;
}) {
  const { stores } = useAuth();
  const { products } = useStoreData();

  const spotlight = useMemo(() => {
    const inStock = products.filter((p) => p.stock > 0);
    const pool = inStock.length > 0 ? inStock : products;
    if (pool.length === 0) return null;
    return [...pool].sort((a, b) => b.rating - a.rating)[0];
  }, [products]);

  const activeStoreCount = stores.filter((s) => s.isActive).length;

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-[28px] overflow-hidden min-h-[620px] bg-card border border-border-subtle shadow-[0_32px_90px_-30px_rgba(0,0,0,0.65)] flex flex-col lg:flex-row"
      >
        {/* Full-Bleed High-Detail Editorial Grocery Photography */}
        <Image
          src={BG_PHOTO}
          alt="Fresh organic leafy produce background"
          fill
          priority
          unoptimized
          className="object-cover object-center scale-[1.02]"
        />

        {/* Deep Botanical Dark Atmospheric Gradient */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-[#08120c]/95 via-[#0c1812]/78 to-[#0c1812]/65"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#08120c]/90 via-transparent to-[#08120c]/45"
        />

        {/* Left Editorial Storytelling Column */}
        <div className="hidden lg:flex lg:w-[50%] relative z-10 flex-col justify-between p-11 xl:p-14 text-ink">
          <div className="max-w-md space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.26em] text-lime block">
              {eyebrow}
            </span>
            <h2 className="text-3xl xl:text-[40px] font-semibold tracking-tight leading-[1.08] text-white">
              {tagline}
            </h2>
            <p className="text-sm text-white/80 leading-relaxed max-w-sm">
              Connect with verified neighborhood grocers, track cold-chain orders live, and shop farm-fresh produce across all 64 districts of Bangladesh.
            </p>
          </div>

          <div className="space-y-6">
            {/* Live Spotlight Product Card from MongoDB */}
            {spotlight && (
              <Link href={`/shop/${spotlight.id}`} className="block max-w-[350px] group">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.14 }}
                  className="relative rounded-[22px] bg-card/90 backdrop-blur-md border border-border-subtle p-3.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] flex items-center gap-4 text-ink transition-transform duration-300 group-hover:-translate-y-0.5"
                >
                  <div className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 bg-bg">
                    <Image
                      src={spotlight.image}
                      alt={spotlight.name}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-[10px] font-bold text-hero-pale-ink">
                        <Star size={9} className="fill-hero-pale-ink text-hero-pale-ink" />
                        {spotlight.rating.toFixed(1)}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mute truncate">
                        {spotlight.storeName}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-ink truncate">
                      {spotlight.name}
                    </p>
                    <p className="text-[11px] text-lime font-semibold font-mono-tabular">
                      {formatCurrency(spotlight.discountPrice ?? spotlight.price)} · {spotlight.unit}
                    </p>
                  </div>
                </motion.div>
              </Link>
            )}

            {/* Minimal Bottom Trust Strip */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} className="text-lime" />
                64 Districts
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck size={13} className="text-lime" />
                Dhaka ৳60 · Outside ৳120
              </span>
              {activeStoreCount > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-lime" />
                  {activeStoreCount} Active Stores
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Floating Dark-Mode Form Card */}
        <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="w-full max-w-[440px] rounded-[26px] bg-card/95 backdrop-blur-md border border-border-subtle p-7 sm:p-9 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.65)]"
          >
            {children}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
