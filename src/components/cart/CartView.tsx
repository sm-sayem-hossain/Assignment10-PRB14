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

import {
  INSIDE_DHAKA_CHARGE,
  OUTSIDE_DHAKA_CHARGE,
  getDeliveryChargeByDistrict,
  getDeliveryZoneLabel,
} from "@/data/bangladeshLocations";

const DELIVERY_SLOTS = [
  "Express (45 min)",
  "Morning (8 AM - 11 AM)",
  "Evening (5 PM - 8 PM)",
];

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

  const defaultAddr = useMemo(() => {
    const list = user?.savedAddresses ?? [];
    return list.find((a) => a.isDefault) ?? list[0] ?? null;
  }, [user?.savedAddresses]);

  const discount = couponEval.valid ? couponEval.discount : 0;
  const deliveryCharge =
    cartSubtotal === 0
      ? 0
      : defaultAddr
      ? getDeliveryChargeByDistrict(defaultAddr.district)
      : INSIDE_DHAKA_CHARGE;
  const deliveryLabel = defaultAddr
    ? getDeliveryZoneLabel(defaultAddr.district)
    : "Inside Dhaka";
  const totalPayable = Math.max(0, cartSubtotal - discount + deliveryCharge);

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
    <div className="space-y-6">
      {/* Delivery Rate Banner */}
      <div className="rounded-[22px] bg-green text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-green-dark flex items-center justify-center shrink-0">
            <Truck size={18} className="text-lime" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold">
              Inside Dhaka {formatCurrency(INSIDE_DHAKA_CHARGE)} · Outside Dhaka {formatCurrency(OUTSIDE_DHAKA_CHARGE)}
            </p>
            <p className="text-[11px] text-white/80">
              {cartCount} {cartCount === 1 ? "item" : "items"} ready for {deliverySlot}
              {defaultAddr ? ` · Default: ${defaultAddr.thana}, ${defaultAddr.district}` : ""}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Items */}
        <div className="lg:col-span-7 space-y-4">
          {cartItems.map(({ product, quantity }) => {
            const unitPrice = product.discountPrice ?? product.price;
            const lineTotal = unitPrice * quantity;

            return (
              <div
                key={product.id}
                className="rounded-[22px] bg-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <Link
                    href={`/shop/${product.id}`}
                    className="relative w-20 h-20 rounded-2xl overflow-hidden bg-bg shrink-0"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-mute truncate">
                      {product.storeName} · {product.unit}
                    </p>
                    <Link href={`/shop/${product.id}`}>
                      <h3 className="text-sm sm:text-base font-bold text-ink hover:text-lime line-clamp-1 transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="font-mono-tabular text-xs font-semibold text-mute mt-1">
                      {formatCurrency(unitPrice)} each
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="flex items-center gap-1.5 bg-bg rounded-full p-1">
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 rounded-full hover:bg-card flex items-center justify-center text-ink cursor-pointer transition-colors"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="font-mono-tabular text-xs font-bold w-6 text-center text-ink">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={quantity >= product.stock}
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      aria-label="Increase quantity"
                      className="w-8 h-8 rounded-full hover:bg-card disabled:opacity-35 flex items-center justify-center text-ink cursor-pointer transition-colors"
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  <span className="font-mono-tabular text-base font-semibold text-lime min-w-[72px] text-right">
                    {formatCurrency(lineTotal)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="w-9 h-9 rounded-full bg-bg hover:bg-[#f0707a]/20 text-mute hover:text-[#f0707a] flex items-center justify-center transition-colors cursor-pointer"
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
          <div className="rounded-[24px] bg-card p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-mute">
              <Clock size={13} className="text-lime" />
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
                        ? "bg-green text-white"
                        : "bg-bg text-ink/85 hover:bg-sky/35"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Coupon & Totals */}
          <div className="rounded-[24px] bg-card p-5 sm:p-6 space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-mute block mb-2.5">
                Harvest Coupon
              </span>
              {appliedCouponCode && couponEval.valid ? (
                <div className="flex items-center justify-between bg-green/25 text-lime px-4 py-2.5 rounded-2xl text-xs font-bold">
                  <span className="flex items-center gap-2">
                    <Tag size={13} />
                    {appliedCouponCode} applied (-{formatCurrency(discount)})
                  </span>
                  <button
                    type="button"
                    onClick={() => setAppliedCouponCode(null)}
                    className="p-1 hover:text-white cursor-pointer"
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
                    className="flex-1 rounded-2xl bg-bg px-4 py-2.5 text-xs text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/35"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-2xl bg-green hover:bg-green-dark text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
              )}
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm pt-2">
              <div className="flex justify-between text-mute">
                <span>Subtotal ({cartCount} items)</span>
                <span className="font-mono-tabular font-semibold text-ink">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-lime">
                  <span>Coupon Discount</span>
                  <span className="font-mono-tabular font-semibold">
                    −{formatCurrency(discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-mute">
                <span>Delivery ({deliveryLabel})</span>
                <span className="font-mono-tabular font-semibold text-ink">
                  {formatCurrency(deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-border-subtle text-base font-semibold text-ink">
                <span>Total Payable</span>
                <span className="font-mono-tabular text-2xl text-lime">
                  {formatCurrency(totalPayable)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceed}
              className="w-full inline-flex items-center justify-center gap-2 bg-green hover:bg-green-dark text-white py-4 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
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
