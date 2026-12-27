"use client";

import React, { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ArrowRight, ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency } from "@/lib/utils";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const { orders } = useStoreData();

  const order = useMemo(
    () => orders.find((o) => o.id === orderId) ?? orders[0],
    [orders, orderId]
  );

  return (
    <div className="max-w-xl w-full mx-auto rounded-[2.2rem] bg-[#F2F1EC] p-8 sm:p-12 text-center space-y-6">
      <div className="w-16 h-16 rounded-full bg-[#244232] text-[#FAFAF8] flex items-center justify-center mx-auto">
        <CheckCircle2 size={30} />
      </div>

      <div>
        <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#244232] block mb-2">
          Order Confirmed
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141915]">
          Thank you for your grocery order
        </h1>
        <p className="text-xs sm:text-sm text-[#5E665F] mt-2 leading-relaxed">
          Your order has been dispatched to the partner store manager and your basket has been cleared.
        </p>
      </div>

      {order && (
        <div className="rounded-3xl bg-[#FAFAF8] p-5 text-left space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-[#5E665F]">Order Number</span>
            <span className="font-mono-tabular font-bold text-[#141915]">
              {order.orderNumber}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5E665F]">Transaction ID</span>
            <span className="font-mono-tabular font-semibold text-[#141915]">
              {order.transactionId}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5E665F]">Payment Status</span>
            <span className="font-bold text-[#244232]">
              {order.paymentStatus} ({order.paymentMethod})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5E665F]">Total Amount</span>
            <span className="font-mono-tabular font-extrabold text-[#141915]">
              {formatCurrency(order.totalAmount)}
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/dashboard/customer/orders"
          className="inline-flex items-center gap-2 bg-[#141915] text-[#FAFAF8] hover:bg-[#244232] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
        >
          <span>View My Orders</span>
          <ArrowRight size={14} />
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 bg-[#FAFAF8] text-[#141915] hover:bg-[#E7ECE8] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
        >
          <ShoppingBag size={14} />
          <span>Continue Shopping</span>
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#141915]">
      <Navbar />
      <main className="flex-1 flex items-center px-5 py-16">
        <Suspense fallback={<div className="w-full text-center text-xs">Loading receipt...</div>}>
          <PaymentSuccessContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
