"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, ShoppingBag, ArrowUpRight } from "lucide-react";
import type { GroceryProduct } from "@/types";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import {
  formatCurrency,
  getCategoryTintVar,
  getDiscountPercent,
} from "@/lib/utils";
import { MOTION_EASE, PRESS_TAP } from "@/components/shared/MotionPrimitives";

interface ProductCardProps {
  product: GroceryProduct;
  tone?: "dark" | "light";
  showViewDetails?: boolean;
}

export function ProductCard({
  product,
  tone = "light",
  showViewDetails = false,
}: ProductCardProps) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const prefersReduced = useReducedMotion();
  const favored = isInWishlist(product.id);
  const activePrice = product.discountPrice ?? product.price;
  const discountPct = getDiscountPercent(product.price, product.discountPrice);
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 6;
  const tintVar = getCategoryTintVar(product.category);

  const isDark = tone === "dark";

  return (
    <motion.article
      whileHover={prefersReduced ? undefined : { y: -5 }}
      transition={{ duration: 0.28, ease: MOTION_EASE }}
      className={`group flex flex-col justify-between h-full transition-all duration-300 ${
        isDark
          ? "rounded-[24px] p-3 bg-green hover:bg-green-dark text-white"
          : "rounded-[24px] p-3 bg-card text-ink shadow-[0_10px_30px_-20px_rgba(16,35,26,0.22)] hover:shadow-[0_18px_40px_-20px_rgba(16,35,26,0.28)]"
      }`}
    >
      {/* Frameless Edge-to-Edge Image with subtle category tint backdrop */}
      <Link
        href={`/shop/${product.id}`}
        style={{ "--cat-tint": tintVar } as React.CSSProperties}
        className="relative w-full aspect-[4/4.1] rounded-[1.35rem] overflow-hidden category-tint block shadow-[0_8px_24px_-16px_rgba(16,35,26,0.22)]"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          className={`object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] ${
            outOfStock ? "opacity-55 grayscale-[30%]" : ""
          }`}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />

        {/* Quiet Frosted Wishlist Toggle */}
        <motion.button
          whileTap={prefersReduced ? undefined : PRESS_TAP}
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
          }}
          aria-label={favored ? "Remove from wishlist" : "Save to wishlist"}
          className={`absolute top-3 right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors duration-200 cursor-pointer z-10 ${
            favored
              ? "bg-green text-white shadow-sm"
              : "bg-card/90 backdrop-blur-md text-ink hover:bg-card shadow-sm"
          }`}
        >
          <Heart
            size={14}
            className={favored ? "fill-white text-white" : ""}
          />
        </motion.button>
      </Link>

      {/* Clean Frameless Copy Directly Below Image */}
      <div className="pt-3.5 px-0.5 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className={`text-[10px] sm:text-[11px] truncate ${
                isDark ? "text-white/75" : "text-mute"
              }`}
            >
              {product.storeName} · {product.unit}
            </span>
            <span
              className={`flex items-center gap-1.5 text-[10px] font-medium shrink-0 ${
                outOfStock
                  ? "text-offer-2"
                  : lowStock
                  ? isDark
                    ? "text-lime"
                    : "text-offer-3"
                  : isDark
                  ? "text-lime"
                  : "text-green"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  outOfStock
                    ? "bg-offer-2"
                    : lowStock
                    ? isDark
                      ? "bg-lime"
                      : "bg-offer-3"
                    : isDark
                    ? "bg-lime"
                    : "bg-green"
                }`}
              />
              {outOfStock ? "Sold Out" : lowStock ? `${product.stock} left` : "Fresh"}
            </span>
          </div>

          <Link href={`/shop/${product.id}`} className="block">
            <h3
              className={`text-sm sm:text-[15px] font-medium leading-snug line-clamp-1 transition-colors ${
                isDark
                  ? "text-white group-hover:text-lime"
                  : "text-ink group-hover:text-green"
              }`}
            >
              {product.name}
            </h3>
          </Link>

          <div className="flex items-center gap-1.5 mt-1">
            <span
              style={{ "--cat-tint": tintVar } as React.CSSProperties}
              className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                isDark
                  ? "bg-white/12 text-white/90"
                  : "category-tint text-ink"
              }`}
            >
              {product.category}
            </span>
            {discountPct > 0 && (
              <span
                className={`text-[11px] font-semibold ${
                  isDark ? "text-lime" : "text-green"
                }`}
              >
                Save {discountPct}%
              </span>
            )}
          </div>
        </div>

        {/* Price + Action Row */}
        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-baseline gap-2">
            <span
              className={`font-mono-tabular text-lg font-semibold tracking-tight ${
                isDark ? "text-white" : "text-ink"
              }`}
            >
              {formatCurrency(activePrice)}
            </span>
            {product.discountPrice && (
              <span
                className={`font-mono-tabular text-xs line-through ${
                  isDark ? "text-white/60" : "text-mute"
                }`}
              >
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {showViewDetails && (
              <Link
                href={`/shop/${product.id}`}
                aria-label={`View details for ${product.name}`}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                  isDark
                    ? "bg-white/15 text-white hover:bg-white/25"
                    : "bg-bg border border-border-subtle text-ink hover:bg-sky/40"
                }`}
              >
                <ArrowUpRight size={15} />
              </Link>
            )}
            <motion.button
              whileTap={prefersReduced || outOfStock ? undefined : PRESS_TAP}
              type="button"
              disabled={outOfStock}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                addToCart(product, 1);
              }}
              aria-label={`Add ${product.name} to basket`}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-200 ${
                outOfStock
                  ? "opacity-40 cursor-not-allowed bg-mute/20 text-mute"
                  : isDark
                  ? "bg-lime text-hero-pale-ink hover:bg-card cursor-pointer"
                  : "bg-green text-white hover:bg-green-dark cursor-pointer"
              }`}
            >
              <ShoppingBag size={14} strokeWidth={2} />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
