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
      className={`group flex flex-col justify-between transition-all duration-300 ${
        isDark
          ? "rounded-[1.6rem] p-3 bg-[#1E2F20] hover:bg-[#142116] text-[#FFFFFF]"
          : "bg-transparent text-[#19221B]"
      }`}
    >
      {/* Frameless Edge-to-Edge Image */}
      <Link
        href={`/shop/${product.id}`}
        className="relative w-full aspect-[4/4.1] rounded-[1.35rem] overflow-hidden bg-[#F5F6F4] block"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          className={`object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05] ${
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
          className={`absolute top-3 right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer z-10 active:scale-90 ${
            favored
              ? "bg-[#1E2F20] text-[#FFFFFF] shadow-sm"
              : "bg-white/90 backdrop-blur-md text-[#19221B] hover:bg-white shadow-sm"
          }`}
        >
          <Heart
            size={14}
            className={favored ? "fill-[#FFFFFF] text-[#FFFFFF]" : ""}
          />
        </button>
      </Link>

      {/* Clean Frameless Copy Directly Below Image */}
      <div className="pt-3.5 px-0.5 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className={`text-[10px] sm:text-[11px] truncate ${
                isDark ? "text-[#9FB0A1]" : "text-[#6D756E]"
              }`}
            >
              {product.storeName} · {product.unit}
            </span>
            <span
              className={`flex items-center gap-1.5 text-[10px] font-medium shrink-0 ${
                outOfStock
                  ? "text-[#8C4742]"
                  : lowStock
                  ? "text-[#4E6B50]"
                  : isDark
                  ? "text-[#A5BDA2]"
                  : "text-[#1E2F20]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  outOfStock
                    ? "bg-[#8C4742]"
                    : lowStock
                    ? "bg-[#4E6B50]"
                    : isDark
                    ? "bg-[#A5BDA2]"
                    : "bg-[#1E2F20]"
                }`}
              />
              {outOfStock ? "Sold Out" : lowStock ? `${product.stock} left` : "Fresh"}
            </span>
          </div>

          <Link href={`/shop/${product.id}`} className="block">
            <h3
              className={`text-sm sm:text-[15px] font-medium leading-snug line-clamp-1 transition-colors ${
                isDark
                  ? "text-[#FFFFFF] group-hover:text-[#D8E3D9]"
                  : "text-[#19221B] group-hover:text-[#1E2F20]"
              }`}
            >
              {product.name}
            </h3>
          </Link>

          <div className="flex items-center gap-1.5 mt-0.5">
            <span
              className={`text-[11px] ${
                isDark ? "text-[#8EA090]" : "text-[#788079]"
              }`}
            >
              {product.category}
            </span>
            {discountPct > 0 && (
              <span
                className={`text-[11px] font-medium ${
                  isDark ? "text-[#A5BDA2]" : "text-[#4E6B50]"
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
              className={`font-mono-tabular text-lg font-semibold tracking-tight ${
                isDark ? "text-[#FFFFFF]" : "text-[#19221B]"
              }`}
            >
              {formatCurrency(activePrice)}
            </span>
            {product.discountPrice && (
              <span
                className={`font-mono-tabular text-xs line-through ${
                  isDark ? "text-[#829184]" : "text-[#8E958F]"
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
                    ? "bg-[#273B29] text-[#FFFFFF] hover:bg-[#314734]"
                    : "bg-[#F4F5F3] text-[#19221B] hover:bg-[#E7E9E6]"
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
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 ${
                outOfStock
                  ? "opacity-40 cursor-not-allowed bg-[#59665B]/20 text-[#9FB0A1]"
                  : isDark
                  ? "bg-[#FFFFFF] text-[#19221B] hover:bg-[#ECEEED] cursor-pointer"
                  : "bg-[#1E2F20] text-[#FFFFFF] hover:bg-[#142116] cursor-pointer"
              }`}
            >
              <ShoppingBag size={14} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
