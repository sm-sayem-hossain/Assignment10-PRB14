"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import type { GroceryProduct } from "@/types";

interface WishlistContextValue {
  wishlistItems: GroceryProduct[];
  wishlistCount: number;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (product: GroceryProduct) => void;
  removeFromWishlist: (productId: string) => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);
const KEY_WISHLIST = "gb_wishlist_v1";

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlistItems, setWishlistItems] = useState<GroceryProduct[]>([]);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(KEY_WISHLIST);
        if (saved) setWishlistItems(JSON.parse(saved));
      } catch {}
    });
  }, []);

  const persist = (next: GroceryProduct[]) => {
    setWishlistItems(next);
    try {
      localStorage.setItem(KEY_WISHLIST, JSON.stringify(next));
    } catch {}
  };

  const isInWishlist = (productId: string) =>
    wishlistItems.some((item) => item.id === productId);

  const toggleWishlist = (product: GroceryProduct) => {
    if (isInWishlist(product.id)) {
      persist(wishlistItems.filter((item) => item.id !== product.id));
      toast.message(`Removed ${product.name} from saved items`);
    } else {
      persist([product, ...wishlistItems]);
      toast.success(`Saved ${product.name} to wishlist`);
    }
  };

  const removeFromWishlist = (productId: string) => {
    persist(wishlistItems.filter((item) => item.id !== productId));
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }
  return ctx;
}
