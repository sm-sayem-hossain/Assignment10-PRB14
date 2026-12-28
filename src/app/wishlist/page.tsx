"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Heart, ShoppingBag, Trash2 } from "lucide-react";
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
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      <Navbar />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-5 md:px-10 py-10 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-lime mb-2.5">
              <Heart size={13} className="fill-lime text-lime" />
              <span>Saved Curations</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
              Your Wishlist
            </h1>
            <p className="text-sm text-mute mt-1.5">
              {wishlistItems.length > 0
                ? `${wishlistItems.length} saved ${wishlistItems.length === 1 ? "item" : "items"} ready to move into your basket.`
                : "Keep track of your favorite farm-fresh picks for quick reordering."}
            </p>
          </div>
          {wishlistItems.length > 0 && (
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-card hover:bg-green/20 px-5 py-2.5 text-xs font-semibold text-ink hover:text-lime transition-colors shrink-0 self-start sm:self-auto"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {wishlistItems.map((item) => {
              const hasDiscount =
                typeof item.discountPrice === "number" &&
                item.discountPrice < item.price;
              const price = hasDiscount ? item.discountPrice! : item.price;
              const savingsPct = hasDiscount
                ? Math.round(((item.price - item.discountPrice!) / item.price) * 100)
                : 0;
              return (
                <div
                  key={item.id}
                  className="group rounded-[26px] bg-card p-4 sm:p-5 flex flex-col justify-between gap-5 transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="flex gap-4 items-center">
                    <Link
                      href={`/shop/${item.id}`}
                      className="relative w-24 h-24 rounded-2xl overflow-hidden bg-bg shrink-0"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-mute truncate">
                        {item.storeName} · {item.unit}
                      </p>
                      <Link href={`/shop/${item.id}`}>
                        <h3 className="text-base font-semibold text-ink hover:text-lime transition-colors line-clamp-1 mt-0.5">
                          {item.name}
                        </h3>
                      </Link>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="font-mono-tabular text-lg font-bold text-ink">
                          {formatCurrency(price)}
                        </span>
                        {hasDiscount && (
                          <span className="font-mono-tabular text-xs text-mute line-through">
                            {formatCurrency(item.price)}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-bg text-mute">
                          {item.category}
                        </span>
                        {hasDiscount && savingsPct > 0 && (
                          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-lime/15 text-lime">
                            Save {savingsPct}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={item.stock <= 0}
                      onClick={() => addToCart(item, 1)}
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-green hover:bg-green-dark disabled:opacity-45 disabled:hover:bg-green text-white py-2.5 px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <ShoppingBag size={13} />
                      <span>{item.stock > 0 ? "Add to Basket" : "Out of Stock"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(item.id)}
                      aria-label={`Remove ${item.name} from wishlist`}
                      title="Remove from wishlist"
                      className="w-10 h-10 rounded-full bg-bg hover:bg-[#b92f5c]/20 text-mute hover:text-[#f0707a] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 size={15} />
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
