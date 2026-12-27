"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ArrowRight, ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useCart } from "@/context/CartContext";
import { useStoreData } from "@/context/StoreDataContext";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { Order } from "@/types";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const sessionId = searchParams.get("session_id");
  const tranId = searchParams.get("tran_id");
  const { orders } = useStoreData();
  const { clearCart } = useCart();

  const [verifiedOrder, setVerifiedOrder] = useState<Order | null>(null);
  const [verifying, setVerifying] = useState(Boolean(sessionId));

  useEffect(() => {
    if (!sessionId) return;
    let active = true;

    const verifyStripe = async () => {
      try {
        const res = await apiFetch<{
          success?: boolean;
          verified?: boolean;
          order?: Order;
        }>("/api/payments/stripe/verify", {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify({
            sessionId,
            transactionId: tranId || undefined,
          }),
        });
        if (active && res.ok && res.data.order) {
          setVerifiedOrder(res.data.order);
          if (res.data.verified) {
            clearCart();
          }
        }
      } catch {
      } finally {
        if (active) setVerifying(false);
      }
    };

    void verifyStripe();
    return () => {
      active = false;
    };
  }, [sessionId, tranId, clearCart]);

  const order = useMemo(
    () => verifiedOrder ?? orders.find((o) => o.id === orderId) ?? orders[0],
    [verifiedOrder, orders, orderId]
  );

  return (
    <div className="max-w-xl w-full mx-auto rounded-[2.2rem] bg-[#FFFFFF] p-8 sm:p-12 text-center space-y-6">
      <div className="w-16 h-16 rounded-full bg-[#132A17] text-[#FFFFFF] flex items-center justify-center mx-auto">
        <CheckCircle2 size={30} />
      </div>

      <div>
        <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#132A17] block mb-2">
          {verifying ? "Verifying Payment" : "Order Confirmed"}
        </span>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0D110D]">
          {verifying
            ? "Confirming your Stripe payment..."
            : "Thank you for your grocery order"}
        </h1>
        <p className="text-xs sm:text-sm text-[#646B64] mt-2 leading-relaxed">
          {verifying
            ? "Please hold on for a moment while we verify your transaction receipt."
            : "Your order has been dispatched to the partner store manager and your basket has been cleared."}
        </p>
      </div>

      {order && (
        <div className="rounded-3xl bg-[#FFFFFF] p-5 text-left space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-[#646B64]">Order Number</span>
            <span className="font-mono-tabular font-bold text-[#0D110D]">
              {order.orderNumber}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#646B64]">Transaction ID</span>
            <span className="font-mono-tabular font-semibold text-[#0D110D]">
              {order.transactionId}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#646B64]">Payment Status</span>
            <span className="font-bold text-[#132A17]">
              {order.paymentStatus} ({order.paymentMethod})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#646B64]">Total Amount</span>
            <span className="font-mono-tabular font-semibold text-[#0D110D]">
              {formatCurrency(order.totalAmount)}
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/dashboard/customer/orders"
          className="inline-flex items-center gap-2 bg-[#0D110D] text-[#FFFFFF] hover:bg-[#132A17] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
        >
          <span>View My Orders</span>
          <ArrowRight size={14} />
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 bg-[#FFFFFF] text-[#0D110D] hover:bg-[#F2F3EF] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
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
    <div className="min-h-screen flex flex-col bg-[#F8F9F5] text-[#0D110D]">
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
