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
  tone = "light",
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
      className={`group rounded-[1.6rem] sm:rounded-[1.75rem] p-2.5 sm:p-3 transition-all duration-300 flex flex-col justify-between ${
        isDark
          ? "bg-[#18251B] hover:bg-[#141E16] text-[#FAFAF8] shadow-[0_16px_36px_-20px_rgba(20,26,21,0.4)]"
          : "bg-[#F3F6F2] hover:bg-[#EBF0EA] text-[#141A15] hover:shadow-[0_18px_40px_-22px_rgba(20,26,21,0.16)]"
      }`}
    >
      {/* Clean Edge-to-Edge Image Container */}
      <Link
        href={`/shop/${product.id}`}
        className="relative w-full h-44 sm:h-60 rounded-[1.2rem] sm:rounded-[1.3rem] overflow-hidden bg-[#E7ECE6] block"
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
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
          }}
          aria-label={favored ? "Remove from wishlist" : "Save to wishlist"}
          className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer z-10 active:scale-90 ${
            favored
              ? "bg-[#1F3323] text-[#FAFAF8] shadow-sm"
              : "bg-white/85 backdrop-blur-md text-[#141A15] hover:bg-white shadow-sm"
          }`}
        >
          <Heart
            size={14}
            className={favored ? "fill-[#FAFAF8] text-[#FAFAF8]" : ""}
          />
        </button>
      </Link>

      {/* Content */}
      <div className="pt-3.5 pb-1 px-1.5 flex-1 flex flex-col justify-between gap-3">
        <div>
          {/* Subtle Typographic Meta Row */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className={`text-[10px] sm:text-[11px] font-medium truncate ${
                isDark ? "text-[#9AA59C]" : "text-[#636F65]"
              }`}
            >
              {product.storeName} · {product.unit}
            </span>
            <span
              className={`flex items-center gap-1.5 text-[10px] font-semibold shrink-0 ${
                outOfStock
                  ? "text-[#9E5B52]"
                  : lowStock
                  ? "text-[#8C6D46]"
                  : isDark
                  ? "text-[#9BC2AA]"
                  : "text-[#26422C]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  outOfStock
                    ? "bg-[#9E5B52]"
                    : lowStock
                    ? "bg-[#8C6D46]"
                    : isDark
                    ? "bg-[#9BC2AA]"
                    : "bg-[#26422C]"
                }`}
              />
              {outOfStock ? "Sold Out" : lowStock ? `${product.stock} left` : "Fresh"}
            </span>
          </div>

          <Link href={`/shop/${product.id}`} className="block">
            <h3
              className={`text-sm sm:text-[15px] font-bold leading-snug line-clamp-1 transition-colors ${
                isDark
                  ? "text-[#FAFAF8] group-hover:text-[#D9E5DD]"
                  : "text-[#141A15] group-hover:text-[#1F3323]"
              }`}
            >
              {product.name}
            </h3>
          </Link>

          <div className="flex items-center gap-1.5 mt-1">
            <span
              className={`text-[11px] ${
                isDark ? "text-[#8C988E]" : "text-[#6A766C]"
              }`}
            >
              {product.category}
            </span>
            {discountPct > 0 && (
              <span
                className={`text-[11px] font-semibold ${
                  isDark ? "text-[#CBB091]" : "text-[#7A6348]"
                }`}
              >
                · Save {discountPct}%
              </span>
            )}
          </div>
        </div>

        {/* Price + Action Row */}
        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-baseline gap-2">
            <span
              className={`font-mono-tabular text-lg sm:text-xl font-extrabold tracking-tight ${
                isDark ? "text-[#FAFAF8]" : "text-[#141A15]"
              }`}
            >
              {formatCurrency(activePrice)}
            </span>
            {product.discountPrice && (
              <span
                className={`font-mono-tabular text-xs line-through ${
                  isDark ? "text-[#7A847C]" : "text-[#8A948B]"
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
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                  isDark
                    ? "bg-[#232D25] text-[#FAFAF8] hover:bg-[#2F3B31]"
                    : "bg-[#FFFFFF] text-[#141A15] hover:bg-[#DFE6DE]"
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
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 ${
                outOfStock
                  ? "opacity-40 cursor-not-allowed bg-[#5E665F]/20 text-[#9AA59C]"
                  : isDark
                  ? "bg-[#FAFAF8] text-[#141915] hover:bg-[#E7ECE8] cursor-pointer hover:scale-105"
                  : "bg-[#1F3323] text-[#FAFAF8] hover:bg-[#141A15] cursor-pointer hover:scale-105"
              }`}
            >
              <ShoppingBag size={15} strokeWidth={2.1} />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
