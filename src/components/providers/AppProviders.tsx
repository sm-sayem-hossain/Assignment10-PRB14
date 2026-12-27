"use client";

import React from "react";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthContext";
import { StoreDataProvider } from "@/context/StoreDataContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { AIAssistant } from "@/components/shared/AIAssistant";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <StoreDataProvider>
        <CartProvider>
          <WishlistProvider>
            {children}
            <AIAssistant />
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: "#151B16",
                  color: "#FAFAF8",
                  border: "none",
                  borderRadius: "16px",
                  boxShadow: "0 18px 40px -12px rgba(20, 25, 21, 0.35)",
                  fontSize: "13px",
                  fontWeight: 500,
                },
              }}
            />
          </WishlistProvider>
        </CartProvider>
      </StoreDataProvider>
    </AuthProvider>
  );
}
