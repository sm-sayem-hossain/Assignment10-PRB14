"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { CartItem, GroceryProduct } from "@/types";

interface CartContextValue {
  cartItems: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  deliverySlot: string;
  setDeliverySlot: (slot: string) => void;
  appliedCouponCode: string | null;
  setAppliedCouponCode: (code: string | null) => void;
  addToCart: (product: GroceryProduct, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const KEY_CART = "gb_cart_items_v1";
const KEY_SLOT = "gb_delivery_slot_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [deliverySlot, setDeliverySlotState] = useState("Express (45 min)");
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(KEY_CART);
        const savedSlot = localStorage.getItem(KEY_SLOT);
        if (saved) setCartItems(JSON.parse(saved));
        if (savedSlot) setDeliverySlotState(savedSlot);
      } catch {}
    });
  }, []);

  const persistCart = (next: CartItem[]) => {
    setCartItems(next);
    try {
      localStorage.setItem(KEY_CART, JSON.stringify(next));
    } catch {}
  };

  const setDeliverySlot = (slot: string) => {
    setDeliverySlotState(slot);
    try {
      localStorage.setItem(KEY_SLOT, slot);
    } catch {}
  };

  const addToCart = (product: GroceryProduct, quantity = 1) => {
    if (product.stock <= 0) {
      toast.error(`${product.name} is currently out of stock.`);
      return;
    }

    const existing = cartItems.find((item) => item.product.id === product.id);
    if (existing) {
      const nextQty = Math.min(product.stock, existing.quantity + quantity);
      const next = cartItems.map((item) =>
        item.product.id === product.id ? { ...item, quantity: nextQty } : item
      );
      persistCart(next);
      toast.success(`Updated ${product.name} quantity to ${nextQty}`);
      return;
    }

    const initialQty = Math.min(product.stock, Math.max(1, quantity));
    persistCart([...cartItems, { product, quantity: initialQty }]);
    toast.success(`Added ${product.name} to your basket`);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const next = cartItems.map((item) => {
      if (item.product.id !== productId) return item;
      const clamped = Math.min(item.product.stock, quantity);
      return { ...item, quantity: clamped };
    });
    persistCart(next);
  };

  const removeFromCart = (productId: string) => {
    const target = cartItems.find((i) => i.product.id === productId);
    persistCart(cartItems.filter((item) => item.product.id !== productId));
    if (target) {
      toast.message(`Removed ${target.product.name} from basket`);
    }
  };

  const clearCart = () => {
    persistCart([]);
    setAppliedCouponCode(null);
  };

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) =>
          sum + (item.product.discountPrice ?? item.product.price) * item.quantity,
        0
      ),
    [cartItems]
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartSubtotal,
        deliverySlot,
        setDeliverySlot,
        appliedCouponCode,
        setAppliedCouponCode,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
