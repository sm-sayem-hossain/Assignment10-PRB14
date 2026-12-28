"use client";

import React from "react";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthContext";
import { StoreDataProvider } from "@/context/StoreDataContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { AIAssistant } from "@/components/shared/AIAssistant";
import { SmoothScrollProvider } from "@/components/shared/SmoothScrollProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <StoreDataProvider>
        <CartProvider>
          <WishlistProvider>
            <SmoothScrollProvider>
              {children}
              <AIAssistant />
              <Toaster
                position="bottom-right"
                toastOptions={{
                  style: {
                    background: "var(--green)",
                    color: "var(--card)",
                    border: "none",
                    borderRadius: "16px",
                    boxShadow: "0 18px 40px -12px rgba(16, 35, 26, 0.35)",
                    fontSize: "13px",
                    fontWeight: 500,
                  },
                }}
              />
            </SmoothScrollProvider>
          </WishlistProvider>
        </CartProvider>
      </StoreDataProvider>
    </AuthProvider>
  );
}
