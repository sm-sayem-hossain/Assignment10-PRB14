"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, getStoredToken } from "@/lib/api";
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
  const { user, isAuthReady } = useAuth();
  const [wishlistItems, setWishlistItems] = useState<GroceryProduct[]>([]);

  const persist = useCallback((next: GroceryProduct[]) => {
    setWishlistItems(next);
    try {
      localStorage.setItem(KEY_WISHLIST, JSON.stringify(next));
    } catch {}
  }, []);

  useEffect(() => {
    if (!isAuthReady) return;

    const loadWishlist = async () => {
      if (user && getStoredToken()) {
        try {
          const res = await apiFetch<{
            success?: boolean;
            products?: GroceryProduct[];
          }>("/api/wishlist");
          if (res.ok && Array.isArray(res.data.products)) {
            persist(res.data.products);
            return;
          }
        } catch {}
      }

      try {
        const saved = localStorage.getItem(KEY_WISHLIST);
        if (saved) setWishlistItems(JSON.parse(saved) as GroceryProduct[]);
      } catch {}
    };

    queueMicrotask(() => {
      void loadWishlist();
    });
  }, [isAuthReady, user, persist]);

  const isInWishlist = (productId: string) =>
    wishlistItems.some((item) => item.id === productId);

  const toggleWishlist = (product: GroceryProduct) => {
    const currentlySaved = isInWishlist(product.id);
    const prev = wishlistItems;
    const optimistic = currentlySaved
      ? prev.filter((item) => item.id !== product.id)
      : [product, ...prev];
    persist(optimistic);

    if (user && getStoredToken()) {
      void apiFetch<{
        success?: boolean;
        wishlisted?: boolean;
        products?: GroceryProduct[];
        message?: string;
      }>("/api/wishlist/toggle", {
        method: "POST",
        body: JSON.stringify({ productId: product.id }),
      }).then((res) => {
        if (res.ok && Array.isArray(res.data.products)) {
          persist(res.data.products);
          if (res.data.wishlisted) {
            toast.success(`Saved ${product.name} to wishlist`);
          } else {
            toast.message(`Removed ${product.name} from saved items`);
          }
        } else {
          persist(prev);
          toast.error(res.data.message || "Could not update wishlist.");
        }
      });
      return;
    }

    if (currentlySaved) {
      toast.message(`Removed ${product.name} from saved items`);
    } else {
      toast.success(`Saved ${product.name} to wishlist`);
    }
  };

  const removeFromWishlist = (productId: string) => {
    const prev = wishlistItems;
    persist(prev.filter((item) => item.id !== productId));

    if (user && getStoredToken()) {
      void apiFetch<{
        success?: boolean;
        products?: GroceryProduct[];
        message?: string;
      }>(`/api/wishlist/${encodeURIComponent(productId)}`, {
        method: "DELETE",
      }).then((res) => {
        if (res.ok && Array.isArray(res.data.products)) {
          persist(res.data.products);
        } else {
          persist(prev);
          toast.error(res.data.message || "Could not remove item from wishlist.");
        }
      });
    }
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
