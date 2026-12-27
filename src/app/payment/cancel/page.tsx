"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function PaymentCancelPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#141915]">
      <Navbar />
      <main className="flex-1 flex items-center px-5 py-16">
        <div className="max-w-xl w-full mx-auto rounded-[2.2rem] bg-[#F2F1EC] p-8 sm:p-12 text-center space-y-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8B6644] block mb-2">
              Checkout Cancelled
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141915]">
              Payment session was cancelled
            </h1>
            <p className="text-xs sm:text-sm text-[#5E665F] mt-2 leading-relaxed">
              No charges were made. Your grocery items remain ready in your basket whenever you wish to complete checkout.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 bg-[#141915] text-[#FAFAF8] hover:bg-[#244232] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Return to Basket</span>
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-[#FAFAF8] text-[#141915] hover:bg-[#E7ECE8] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <ShoppingBag size={14} />
              <span>Continue Browsing</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
