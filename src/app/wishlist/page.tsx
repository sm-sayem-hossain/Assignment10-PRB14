"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { EmptyState } from "@/components/shared/EmptyState";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/utils";

export default function WishlistPage() {
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#141915]">
      <Navbar />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-5 md:px-10 py-10 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#5E665F] block mb-2">
              Saved Curations
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141915]">
              Your Wishlist
            </h1>
          </div>
          {wishlistItems.length > 0 && (
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#244232] hover:text-[#141915]"
            >
              <span>Continue Exploring</span>
              <ArrowRight size={14} />
            </Link>
          )}
        </div>

        {wishlistItems.length === 0 ? (
          <EmptyState
            variant="wishlist"
            title="No saved grocery items yet"
            description="Tap the heart icon on any produce, dairy, or pantry product to save it here for quick weekly reordering."
            actionLabel="Explore Marketplace"
            actionHref="/shop"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map((item) => {
              const price = item.discountPrice ?? item.price;
              return (
                <div
                  key={item.id}
                  className="rounded-[1.9rem] bg-[#F2F1EC] p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex gap-4 items-center">
                    <Link
                      href={`/shop/${item.id}`}
                      className="relative w-24 h-24 rounded-2xl overflow-hidden bg-[#E5E3DC] shrink-0"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-[#5E665F] truncate">
                        {item.storeName} · {item.unit}
                      </p>
                      <Link href={`/shop/${item.id}`}>
                        <h3 className="text-base font-bold text-[#141915] hover:text-[#244232] line-clamp-1">
                          {item.name}
                        </h3>
                      </Link>
                      <p className="font-mono-tabular text-lg font-extrabold text-[#141915] mt-1.5">
                        {formatCurrency(price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      disabled={item.stock <= 0}
                      onClick={() => addToCart(item, 1)}
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-[#141915] hover:bg-[#244232] disabled:opacity-45 text-[#FAFAF8] py-2.5 px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <ShoppingBag size={13} />
                      <span>{item.stock > 0 ? "Add to Basket" : "Out of Stock"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(item.id)}
                      aria-label={`Remove ${item.name} from wishlist`}
                      className="w-10 h-10 rounded-full bg-[#FAFAF8] hover:bg-[#F9EDED] text-[#5E665F] hover:text-[#8C3B3B] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
