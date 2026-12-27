"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  Banknote,
  CreditCard,
  MapPin,
  Phone,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { EmptyState } from "@/components/shared/EmptyState";
import { DashboardSkeleton } from "@/components/shared/SkeletonLoaders";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useStoreData } from "@/context/StoreDataContext";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { Order, PaymentMethod } from "@/types";

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isAuthReady } = useAuth();
  const {
    cartItems,
    cartSubtotal,
    deliverySlot,
    appliedCouponCode,
    clearCart,
  } = useCart();
  const { createOrder, validateCoupon } = useStoreData();

  const [customerName, setCustomerName] = useState(() => user?.name || "");
  const [contactNumber, setContactNumber] = useState(() => user?.phone || "");
  const [deliveryAddress, setDeliveryAddress] = useState(() => user?.address || "");
  const [note, setNote] = useState("");
  const [addressConfirmed, setAddressConfirmed] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Stripe");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (isAuthReady && !user) {
      router.replace("/login?redirect=/checkout");
    }
  }, [isAuthReady, user, router]);

  const couponEval = useMemo(() => {
    if (!appliedCouponCode) return { valid: false, discount: 0 };
    return validateCoupon(appliedCouponCode, cartSubtotal);
  }, [appliedCouponCode, cartSubtotal, validateCoupon]);

  const discount = couponEval.valid ? couponEval.discount : 0;
  const deliveryCharge = cartSubtotal >= 1500 || cartSubtotal === 0 ? 0 : 60;
  const totalAmount = Math.max(0, cartSubtotal - discount + deliveryCharge);

  if (!isAuthReady || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9F5]">
        <Navbar />
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-5 py-14">
          <DashboardSkeleton />
        </main>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9F5]">
        <Navbar />
        <main className="flex-1 max-w-[1000px] w-full mx-auto px-5 py-16">
          <EmptyState
            variant="cart"
            title="Your basket is empty"
            description="Add groceries to your basket before proceeding to delivery details and checkout."
            actionLabel="Browse Groceries"
            actionHref="/shop"
          />
        </main>
        <Footer />
      </div>
    );
  }

  const handleConfirmAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !contactNumber.trim() || !deliveryAddress.trim()) {
      toast.error("Please fill in your name, contact number, and delivery address.");
      return;
    }
    setAddressConfirmed(true);
    toast.success("Delivery address confirmed. Select a payment method.");
  };

  const finalizeOrder = async (outcome: "success" | "fail" | "cancel") => {
    setProcessing(true);

    if (paymentMethod === "Stripe" && outcome === "success") {
      try {
        const orderRes = await apiFetch<{
          success?: boolean;
          order?: Order;
          message?: string;
        }>("/api/orders", {
          method: "POST",
          body: JSON.stringify({
            items: cartItems.map(({ product, quantity }) => ({
              productId: product.id,
              quantity,
            })),
            deliveryInfo: {
              customerName: customerName.trim(),
              contactNumber: contactNumber.trim(),
              deliveryAddress: deliveryAddress.trim(),
              deliverySlot,
              note: note.trim() || undefined,
            },
            paymentMethod: "Stripe",
            couponCode: couponEval.valid ? appliedCouponCode ?? undefined : undefined,
          }),
        });

        if (!orderRes.ok || !orderRes.data.order?.id) {
          setProcessing(false);
          toast.error(orderRes.data.message || "Could not create order for Stripe checkout.");
          return;
        }

        const stripeRes = await apiFetch<{
          success?: boolean;
          url?: string;
          message?: string;
        }>("/api/payments/stripe/init", {
          method: "POST",
          body: JSON.stringify({ orderId: orderRes.data.order.id }),
        });

        if (!stripeRes.ok || !stripeRes.data.url) {
          setProcessing(false);
          toast.error(stripeRes.data.message || "Could not start Stripe Checkout session.");
          return;
        }

        toast.success("Redirecting to Stripe Checkout...");
        window.location.href = stripeRes.data.url;
        return;
      } catch {
        setProcessing(false);
        toast.error("Unable to connect to Stripe Checkout. Please try again.");
        return;
      }
    }

    const isPaid = outcome === "success" && paymentMethod !== "Cash on Delivery";
    const order = createOrder({
      customerId: user.id,
      customerName: customerName.trim(),
      customerEmail: user.email,
      items: cartItems.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        image: product.image,
        unit: product.unit,
        price: product.discountPrice ?? product.price,
        quantity,
        storeId: product.storeId,
        storeName: product.storeName,
      })),
      subtotal: cartSubtotal,
      discount,
      couponCode: couponEval.valid ? appliedCouponCode ?? undefined : undefined,
      deliveryCharge,
      totalAmount,
      paymentMethod,
      paymentStatus:
        outcome === "fail" ? "Failed" : isPaid ? "Paid" : "Unpaid",
      deliveryInfo: {
        customerName: customerName.trim(),
        contactNumber: contactNumber.trim(),
        deliveryAddress: deliveryAddress.trim(),
        deliverySlot,
        note: note.trim() || undefined,
      },
    });

    setTimeout(() => {
      setProcessing(false);
      if (outcome === "success") {
        clearCart();
        router.push(`/payment/success?orderId=${order.id}`);
      } else if (outcome === "fail") {
        router.push(`/payment/fail?orderId=${order.id}`);
      } else {
        router.push(`/payment/cancel?orderId=${order.id}`);
      }
    }, 650);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F5] text-[#0D110D]">
      <Navbar />

      <main className="flex-1 w-full max-w-[1220px] mx-auto px-5 md:px-10 py-10 sm:py-14">
        <div className="mb-8 sm:mb-10">
          <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#646B64] block mb-2">
            Step-by-Step Fulfillment
          </span>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#0D110D]">
            Delivery & Checkout
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Delivery Address + Payment Gateway */}
          <div className="lg:col-span-7 space-y-6">
            {/* Delivery Address Form */}
            <form
              onSubmit={handleConfirmAddress}
              className="rounded-[2rem] bg-[#FFFFFF] p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#132A17] block mb-1">
                    Step 01
                  </span>
                  <h2 className="text-xl font-semibold text-[#0D110D]">
                    Delivery Address Details
                  </h2>
                </div>
                {addressConfirmed && (
                  <button
                    type="button"
                    onClick={() => setAddressConfirmed(false)}
                    className="text-xs font-semibold text-[#132A17] underline cursor-pointer"
                  >
                    Edit Address
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-[0.14em] text-[#646B64] block mb-2">
                    Customer Name
                  </label>
                  <div className="relative">
                    <UserIcon
                      size={15}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#646B64]"
                    />
                    <input
                      type="text"
                      required
                      disabled={addressConfirmed}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full recipient name"
                      className="w-full rounded-2xl bg-[#FFFFFF] disabled:opacity-70 pl-10 pr-4 py-3 text-sm text-[#0D110D] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-[0.14em] text-[#646B64] block mb-2">
                    Contact Number
                  </label>
                  <div className="relative">
                    <Phone
                      size={15}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#646B64]"
                    />
                    <input
                      type="tel"
                      required
                      disabled={addressConfirmed}
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="+880 17XX-XXXXXX"
                      className="w-full rounded-2xl bg-[#FFFFFF] disabled:opacity-70 pl-10 pr-4 py-3 text-sm text-[#0D110D] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-[0.14em] text-[#646B64] block mb-2">
                  Delivery Address
                </label>
                <div className="relative">
                  <MapPin
                    size={15}
                    className="absolute left-4 top-4 text-[#646B64]"
                  />
                  <textarea
                    rows={2}
                    required
                    disabled={addressConfirmed}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House, road, apartment, neighborhood..."
                    className="w-full rounded-2xl bg-[#FFFFFF] disabled:opacity-70 pl-10 pr-4 py-3 text-sm text-[#0D110D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-[0.14em] text-[#646B64] block mb-2">
                  Courier Note (Optional)
                </label>
                <input
                  type="text"
                  disabled={addressConfirmed}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Call upon arrival at the main gate"
                  className="w-full rounded-2xl bg-[#FFFFFF] disabled:opacity-70 px-4 py-3 text-sm text-[#0D110D] focus:outline-none"
                />
              </div>

              {!addressConfirmed && (
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-[#0D110D] hover:bg-[#132A17] text-[#FFFFFF] px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </form>

            {/* Step 02: Payment Selection */}
            {addressConfirmed && (
              <div className="rounded-[2rem] bg-[#FFFFFF] p-6 sm:p-8 space-y-5">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#132A17] block mb-1">
                    Step 02
                  </span>
                  <h2 className="text-xl font-semibold text-[#0D110D]">
                    Select Payment Method
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: "SSLCommerz" as const,
                      label: "SSLCommerz",
                      detail: "Cards, bKash, Nagad",
                      icon: ShieldCheck,
                    },
                    {
                      id: "Stripe" as const,
                      label: "Stripe Checkout",
                      detail: "Global Debit & Credit",
                      icon: CreditCard,
                    },
                    {
                      id: "Cash on Delivery" as const,
                      label: "Cash on Delivery",
                      detail: "Pay at doorstep",
                      icon: Banknote,
                    },
                  ].map((method) => {
                    const Icon = method.icon;
                    const active = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setPaymentMethod(method.id)}
                        className={`p-4 rounded-2xl text-left transition-all cursor-pointer ${
                          active
                            ? "bg-[#132A17] text-[#FFFFFF]"
                            : "bg-[#FFFFFF] text-[#0D110D] hover:bg-[#FFFFFF]"
                        }`}
                      >
                        <Icon size={18} className="mb-2.5" />
                        <p className="text-xs font-bold">{method.label}</p>
                        <p
                          className={`text-[11px] mt-0.5 ${
                            active ? "text-[#D2DED3]" : "text-[#646B64]"
                          }`}
                        >
                          {method.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 space-y-3">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() => finalizeOrder("success")}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#0D110D] hover:bg-[#132A17] disabled:opacity-50 text-[#FFFFFF] py-4 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <span>
                      {processing
                        ? "Processing Order..."
                        : paymentMethod === "Cash on Delivery"
                        ? `Place COD Order · ${formatCurrency(totalAmount)}`
                        : `Pay ${formatCurrency(totalAmount)} via ${paymentMethod}`}
                    </span>
                    <ArrowRight size={15} />
                  </button>

                  {paymentMethod !== "Cash on Delivery" && (
                    <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#646B64] pt-1">
                      <button
                        type="button"
                        disabled={processing}
                        onClick={() => finalizeOrder("fail")}
                        className="hover:text-[#8C4742] underline cursor-pointer"
                      >
                        Test Failed Payment Route
                      </button>
                      <button
                        type="button"
                        disabled={processing}
                        onClick={() => finalizeOrder("cancel")}
                        className="hover:text-[#0D110D] underline cursor-pointer"
                      >
                        Test Cancelled Payment Route
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Order Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28 rounded-[2rem] bg-[#132A17] text-[#FFFFFF] p-6 sm:p-8 space-y-5">
            <h2 className="text-lg font-semibold tracking-tight">
              Order Summary
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto no-scrollbar">
              {cartItems.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between text-xs gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#FFFFFF] truncate">
                      {quantity} × {product.name}
                    </p>
                    <p className="text-[11px] text-[#9FB0A1]">
                      {product.storeName} · {product.unit}
                    </p>
                  </div>
                  <span className="font-mono-tabular font-bold shrink-0">
                    {formatCurrency(
                      (product.discountPrice ?? product.price) * quantity
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 space-y-2 text-xs text-[#C4D1C5]">
              <div className="flex justify-between">
                <span>Delivery Slot</span>
                <span className="text-[#FFFFFF] font-semibold">{deliverySlot}</span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono-tabular text-[#FFFFFF]">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#A5BDA2]">
                  <span>Coupon Savings</span>
                  <span className="font-mono-tabular">
                    −{formatCurrency(discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span className="font-mono-tabular text-[#FFFFFF]">
                  {deliveryCharge === 0 ? "Free" : formatCurrency(deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-3 text-base font-semibold text-[#FFFFFF]">
                <span>Total Payable</span>
                <span className="font-mono-tabular text-2xl">
                  {formatCurrency(totalAmount)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
