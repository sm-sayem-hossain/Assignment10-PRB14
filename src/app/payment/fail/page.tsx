"use client";

import React, { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, RotateCcw, ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useStoreData } from "@/context/StoreDataContext";

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const { orders } = useStoreData();
  const order = useMemo(
    () => orders.find((o) => o.id === orderId),
    [orders, orderId]
  );

  return (
    <div className="max-w-xl w-full mx-auto rounded-[2.2rem] bg-[#FFFFFF] p-8 sm:p-12 text-center space-y-6">
      <div className="w-16 h-16 rounded-full bg-[#F7EFEF] text-[#8C4742] flex items-center justify-center mx-auto">
        <AlertCircle size={30} />
      </div>

      <div>
        <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8C4742] block mb-2">
          Payment Declined
        </span>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0D110D]">
          We could not complete your payment
        </h1>
        <p className="text-xs sm:text-sm text-[#646B64] mt-2 leading-relaxed">
          Your basket items are still preserved. Please verify your card or mobile banking limit and try again.
        </p>
      </div>

      {order && (
        <div className="rounded-3xl bg-[#FFFFFF] p-5 text-left space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-[#646B64]">Reference Order</span>
            <span className="font-mono-tabular font-bold">{order.orderNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#646B64]">Transaction Status</span>
            <span className="font-bold text-[#8C4742]">Failed</span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/checkout"
          className="inline-flex items-center gap-2 bg-[#0D110D] text-[#FFFFFF] hover:bg-[#132A17] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
        >
          <RotateCcw size={14} />
          <span>Retry Payment</span>
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 bg-[#FFFFFF] text-[#0D110D] hover:bg-[#F2F3EF] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
        >
          <ShoppingBag size={14} />
          <span>Return to Shop</span>
        </Link>
      </div>
    </div>
  );
}

export default function PaymentFailPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F5] text-[#0D110D]">
      <Navbar />
      <main className="flex-1 flex items-center px-5 py-16">
        <Suspense fallback={<div className="w-full text-center text-xs">Loading...</div>}>
          <PaymentFailContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
