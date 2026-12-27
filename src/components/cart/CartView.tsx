"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  Clock,
  Minus,
  Plus,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useStoreData } from "@/context/StoreDataContext";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatCurrency } from "@/lib/utils";

const DELIVERY_SLOTS = [
  "Express (45 min)",
  "Morning (8 AM - 11 AM)",
  "Evening (5 PM - 8 PM)",
];

const FREE_DELIVERY_THRESHOLD = 1500;
const STANDARD_DELIVERY_FEE = 60;

export function CartView({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const { user } = useAuth();
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    deliverySlot,
    setDeliverySlot,
    appliedCouponCode,
    setAppliedCouponCode,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const { validateCoupon } = useStoreData();

  const [couponInput, setCouponInput] = useState("");

  const couponEval = useMemo(() => {
    if (!appliedCouponCode) return { valid: false, discount: 0, message: "" };
    return validateCoupon(appliedCouponCode, cartSubtotal);
  }, [appliedCouponCode, cartSubtotal, validateCoupon]);

  const discount = couponEval.valid ? couponEval.discount : 0;
  const deliveryCharge =
    cartSubtotal === 0 || cartSubtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE;
  const totalPayable = Math.max(0, cartSubtotal - discount + deliveryCharge);
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - cartSubtotal);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = validateCoupon(couponInput, cartSubtotal);
    if (!res.valid) {
      toast.error(res.message);
      return;
    }
    setAppliedCouponCode(couponInput.trim().toUpperCase());
    setCouponInput("");
    toast.success(res.message);
  };

  const handleProceed = () => {
    if (!user) {
      router.push("/login?redirect=/checkout");
      return;
    }
    router.push("/checkout");
  };

  if (cartItems.length === 0) {
    return (
      <EmptyState
        variant="cart"
        title="Your grocery basket is empty"
        description="Explore fresh produce, pasture dairy, and artisan pantry items to fill your basket for 45-minute delivery."
        actionLabel="Browse Fresh Catalogue"
        actionHref="/shop"
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Free Delivery Progress */}
      <div className="rounded-3xl bg-[#151B16] text-[#FAFAF8] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-[#244232] flex items-center justify-center shrink-0">
            <Truck size={18} className="text-[#9BC2AA]" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold">
              {remainingForFree === 0
                ? "Complimentary cold-chain delivery unlocked on this basket"
                : `Add ${formatCurrency(remainingForFree)} more for complimentary delivery`}
            </p>
            <p className="text-[11px] text-[#A3ADA5]">
              {cartCount} {cartCount === 1 ? "item" : "items"} ready for {deliverySlot}
            </p>
          </div>
        </div>
        <div className="w-full sm:w-44 shrink-0">
          <div className="w-full h-1.5 rounded-full bg-[#FAFAF8]/15 overflow-hidden">
            <div
              className="h-full bg-[#9BC2AA] rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((cartSubtotal / FREE_DELIVERY_THRESHOLD) * 100)
                )}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Items */}
        <div className="lg:col-span-7 space-y-4">
          {cartItems.map(({ product, quantity }) => {
            const unitPrice = product.discountPrice ?? product.price;
            const lineTotal = unitPrice * quantity;

            return (
              <div
                key={product.id}
                className="rounded-[1.75rem] bg-[#F2F1EC] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <Link
                    href={`/shop/${product.id}`}
                    className="relative w-20 h-20 rounded-2xl overflow-hidden bg-[#E5E3DC] shrink-0"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#5E665F] truncate">
                      {product.storeName} · {product.unit}
                    </p>
                    <Link href={`/shop/${product.id}`}>
                      <h3 className="text-sm sm:text-base font-bold text-[#141915] hover:text-[#244232] line-clamp-1">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="font-mono-tabular text-xs font-semibold text-[#5E665F] mt-1">
                      {formatCurrency(unitPrice)} each
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="flex items-center gap-1.5 bg-[#FAFAF8] rounded-full p-1">
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 rounded-full hover:bg-[#F2F1EC] flex items-center justify-center text-[#141915] cursor-pointer"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="font-mono-tabular text-xs font-bold w-6 text-center">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={quantity >= product.stock}
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      aria-label="Increase quantity"
                      className="w-8 h-8 rounded-full hover:bg-[#F2F1EC] disabled:opacity-35 flex items-center justify-center text-[#141915] cursor-pointer"
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  <span className="font-mono-tabular text-base font-extrabold text-[#141915] min-w-[72px] text-right">
                    {formatCurrency(lineTotal)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="w-9 h-9 rounded-full bg-[#FAFAF8] hover:bg-[#F9EDED] text-[#5E665F] hover:text-[#8C3B3B] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Summary & Delivery Slot */}
        <aside className={`lg:col-span-5 space-y-5 ${compact ? "" : "lg:sticky lg:top-28"}`}>
          {/* Delivery Window */}
          <div className="rounded-[1.9rem] bg-[#F2F1EC] p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#5E665F]">
              <Clock size={13} className="text-[#244232]" />
              <span>Preferred Delivery Window</span>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {DELIVERY_SLOTS.map((slot) => {
                const active = deliverySlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setDeliverySlot(slot)}
                    className={`text-left px-4 py-2.5 rounded-2xl text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#244232] text-[#FAFAF8]"
                        : "bg-[#FAFAF8] text-[#3C433D] hover:bg-[#FFFFFF]"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Coupon & Totals */}
          <div className="rounded-[1.9rem] bg-[#F2F1EC] p-5 sm:p-6 space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#5E665F] block mb-2.5">
                Harvest Coupon
              </span>
              {appliedCouponCode && couponEval.valid ? (
                <div className="flex items-center justify-between bg-[#E6ECE7] text-[#244232] px-4 py-2.5 rounded-2xl text-xs font-bold">
                  <span className="flex items-center gap-2">
                    <Tag size={13} />
                    {appliedCouponCode} applied (-{formatCurrency(discount)})
                  </span>
                  <button
                    type="button"
                    onClick={() => setAppliedCouponCode(null)}
                    className="p-1 hover:text-[#141915] cursor-pointer"
                    aria-label="Remove coupon"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Try GREEN10 or FRESH150"
                    className="flex-1 rounded-2xl bg-[#FAFAF8] px-4 py-2.5 text-xs text-[#141915] placeholder:text-[#8A918B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-2xl bg-[#141915] text-[#FAFAF8] text-xs font-bold hover:bg-[#244232] transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
              )}
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm pt-2">
              <div className="flex justify-between text-[#5E665F]">
                <span>Subtotal ({cartCount} items)</span>
                <span className="font-mono-tabular font-semibold text-[#141915]">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#244232]">
                  <span>Coupon Discount</span>
                  <span className="font-mono-tabular font-semibold">
                    −{formatCurrency(discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#5E665F]">
                <span>Cold-Chain Delivery</span>
                <span className="font-mono-tabular font-semibold text-[#141915]">
                  {deliveryCharge === 0 ? "Free" : formatCurrency(deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-3 text-base font-extrabold text-[#141915]">
                <span>Total Payable</span>
                <span className="font-mono-tabular text-2xl">
                  {formatCurrency(totalPayable)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceed}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#141915] hover:bg-[#244232] text-[#FAFAF8] py-4 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
