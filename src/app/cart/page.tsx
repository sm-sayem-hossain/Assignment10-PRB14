"use client";

import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartView } from "@/components/cart/CartView";

export default function CartPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#141915]">
      <Navbar />
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-5 md:px-10 py-10 sm:py-14">
        <div className="mb-8 sm:mb-10">
          <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#5E665F] block mb-2">
            Basket Review
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141915]">
            My Shopping Cart
          </h1>
        </div>
        <CartView />
      </main>
      <Footer />
    </div>
  );
}
