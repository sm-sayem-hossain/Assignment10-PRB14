"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, ArrowUpRight } from "lucide-react";
import type { GroceryProduct } from "@/types";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatCurrency, getDiscountPercent } from "@/lib/utils";

interface ProductCardProps {
  product: GroceryProduct;
  tone?: "dark" | "light";
  showViewDetails?: boolean;
}

export function ProductCard({
  product,
  tone = "dark",
  showViewDetails = false,
}: ProductCardProps) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const favored = isInWishlist(product.id);
  const activePrice = product.discountPrice ?? product.price;
  const discountPct = getDiscountPercent(product.price, product.discountPrice);
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 6;

  const isDark = tone === "dark";

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className={`group rounded-[1.5rem] sm:rounded-[1.9rem] p-2.5 sm:p-3.5 transition-shadow duration-300 flex flex-col justify-between ${
        isDark
          ? "bg-[#18251B] hover:bg-[#141E16] text-[#FAFAF8] shadow-[0_18px_40px_-20px_rgba(20,26,21,0.45)]"
          : "bg-[#F2F5F1] hover:bg-[#E7ECE6] text-[#141A15] shadow-[0_14px_34px_-18px_rgba(20,26,21,0.12)]"
      }`}
    >
      {/* Image Container */}
      <Link
        href={`/shop/${product.id}`}
        className="relative w-full h-44 sm:h-64 rounded-[1.15rem] sm:rounded-[1.4rem] overflow-hidden bg-[#ECEBE6] block"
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

        {/* Quiet Wishlist Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
          }}
          aria-label={favored ? "Remove from wishlist" : "Save to wishlist"}
          className={`absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer z-10 active:scale-90 ${
            favored
              ? "bg-[#FAFAF8] text-[#244232] shadow-md"
              : "bg-[#151B16]/75 backdrop-blur-md text-[#FAFAF8] hover:bg-[#151B16]"
          }`}
        >
          <Heart
            size={14}
            className={favored ? "fill-[#244232] text-[#244232]" : ""}
          />
        </button>
      </Link>

      {/* Content */}
      <div className="pt-3 sm:pt-4 pb-1 px-1 flex-1 flex flex-col justify-between gap-3">
        <div>
          {/* Subtle Typographic Meta Row (No loud pills) */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className={`text-[10px] sm:text-[11px] font-medium truncate ${
                isDark ? "text-[#9AA59C]" : "text-[#5E665F]"
              }`}
            >
              {product.storeName} · {product.unit}
            </span>
            <span
              className={`flex items-center gap-1.5 text-[10px] font-semibold shrink-0 ${
                outOfStock
                  ? "text-[#A77464]"
                  : lowStock
                  ? "text-[#B69470]"
                  : isDark
                  ? "text-[#9BC2AA]"
                  : "text-[#244232]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  outOfStock
                    ? "bg-[#A77464]"
                    : lowStock
                    ? "bg-[#B69470]"
                    : isDark
                    ? "bg-[#9BC2AA]"
                    : "bg-[#244232]"
                }`}
              />
              {outOfStock ? "Sold Out" : lowStock ? `${product.stock} left` : "Fresh"}
            </span>
          </div>

          <Link href={`/shop/${product.id}`} className="block">
            <h3
              className={`text-sm sm:text-base font-bold leading-snug line-clamp-1 transition-colors ${
                isDark
                  ? "text-[#FAFAF8] group-hover:text-[#D9E5DD]"
                  : "text-[#141915] group-hover:text-[#244232]"
              }`}
            >
              {product.name}
            </h3>
          </Link>

          <div className="flex items-center gap-2 mt-1">
            <span
              className={`text-[11px] ${
                isDark ? "text-[#8C988E]" : "text-[#5E665F]"
              }`}
            >
              {product.category}
            </span>
            {discountPct > 0 && (
              <span
                className={`text-[11px] font-semibold ${
                  isDark ? "text-[#CBB091]" : "text-[#8B6644]"
                }`}
              >
                · Save {discountPct}%
              </span>
            )}
          </div>
        </div>

        {/* Price + Action Row */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-baseline gap-2">
            <span
              className={`font-mono-tabular text-lg sm:text-xl font-extrabold tracking-tight ${
                isDark ? "text-[#FAFAF8]" : "text-[#141915]"
              }`}
            >
              {formatCurrency(activePrice)}
            </span>
            {product.discountPrice && (
              <span
                className={`font-mono-tabular text-xs line-through ${
                  isDark ? "text-[#7A847C]" : "text-[#8A918B]"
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
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-all ${
                  isDark
                    ? "bg-[#232D25] text-[#FAFAF8] hover:bg-[#2F3B31]"
                    : "bg-[#E4E3DC] text-[#141915] hover:bg-[#D8D6CE]"
                }`}
              >
                <ArrowUpRight size={15} />
              </Link>
            )}
            <button
              type="button"
              disabled={outOfStock}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                addToCart(product, 1);
              }}
              aria-label={`Add ${product.name} to basket`}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-all duration-200 active:scale-90 ${
                outOfStock
                  ? "opacity-40 cursor-not-allowed bg-[#5E665F]/20 text-[#9AA59C]"
                  : isDark
                  ? "bg-[#FAFAF8] text-[#141915] hover:bg-[#E7ECE8] cursor-pointer hover:scale-105"
                  : "bg-[#244232] text-[#FAFAF8] hover:bg-[#141915] cursor-pointer hover:scale-105"
              }`}
            >
              <ShoppingBag size={15} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
