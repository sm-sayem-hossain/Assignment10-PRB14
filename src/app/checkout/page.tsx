"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BangladeshLocationPicker } from "@/components/shared/BangladeshLocationPicker";
import { EmptyState } from "@/components/shared/EmptyState";
import { DashboardSkeleton } from "@/components/shared/SkeletonLoaders";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useStoreData } from "@/context/StoreDataContext";
import {
  MAX_SAVED_ADDRESSES,
  getDeliveryChargeByDistrict,
  getDeliveryZone,
  getDeliveryZoneLabel,
} from "@/data/bangladeshLocations";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { Order, PaymentMethod, SavedAddress } from "@/types";

const ADDRESS_LABELS = ["Home", "Office", "Other"] as const;

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isAuthReady, saveAddresses } = useAuth();
  const {
    cartItems,
    cartSubtotal,
    deliverySlot,
    appliedCouponCode,
    clearCart,
  } = useCart();
  const { validateCoupon } = useStoreData();

  const savedAddresses = useMemo(() => user?.savedAddresses ?? [], [user?.savedAddresses]);
  const defaultSaved = useMemo(
    () => savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0] ?? null,
    [savedAddresses]
  );

  const [selectedAddressId, setSelectedAddressId] = useState<string | "new">(
    () => defaultSaved?.id ?? "new"
  );
  const [addressLabel, setAddressLabel] = useState<string>("Home");
  const [customerName, setCustomerName] = useState(
    () => defaultSaved?.recipientName || user?.name || ""
  );
  const [contactNumber, setContactNumber] = useState(
    () => defaultSaved?.contactNumber || user?.phone || ""
  );
  const [division, setDivision] = useState(() => defaultSaved?.division || "Dhaka");
  const [district, setDistrict] = useState(() => defaultSaved?.district || "Dhaka");
  const [thana, setThana] = useState(() => defaultSaved?.thana || "");
  const [streetAddress, setStreetAddress] = useState(
    () => defaultSaved?.streetAddress || ""
  );
  const [saveAsDefault, setSaveAsDefault] = useState(true);
  const [note, setNote] = useState("");
  const [addressConfirmed, setAddressConfirmed] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Stripe");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (isAuthReady && !user) {
      router.replace("/login?redirect=/checkout");
    }
  }, [isAuthReady, user, router]);

  const activeSavedAddress = useMemo(() => {
    if (selectedAddressId === "new") return null;
    return savedAddresses.find((a) => a.id === selectedAddressId) ?? null;
  }, [selectedAddressId, savedAddresses]);

  const effectiveDivision = activeSavedAddress?.division ?? division;
  const effectiveDistrict = activeSavedAddress?.district ?? district;
  const effectiveThana = activeSavedAddress?.thana ?? thana;
  const effectiveStreet = activeSavedAddress?.streetAddress ?? streetAddress;
  const effectiveName = activeSavedAddress?.recipientName ?? customerName;
  const effectivePhone = activeSavedAddress?.contactNumber ?? contactNumber;

  const couponEval = useMemo(() => {
    if (!appliedCouponCode) return { valid: false, discount: 0 };
    return validateCoupon(appliedCouponCode, cartSubtotal);
  }, [appliedCouponCode, cartSubtotal, validateCoupon]);

  const discount = couponEval.valid ? couponEval.discount : 0;
  const deliveryCharge =
    cartSubtotal <= 0
      ? 0
      : effectiveDistrict
      ? getDeliveryChargeByDistrict(effectiveDistrict)
      : 60;
  const zoneLabel = effectiveDistrict ? getDeliveryZoneLabel(effectiveDistrict) : "Select District";
  const totalAmount = Math.max(0, cartSubtotal - discount + deliveryCharge);

  const canSaveMoreAddresses = savedAddresses.length < MAX_SAVED_ADDRESSES;

  const handleSelectSaved = (addr: SavedAddress) => {
    setSelectedAddressId(addr.id);
    setAddressConfirmed(false);
  };

  const handleStartNewAddress = () => {
    setSelectedAddressId("new");
    setAddressLabel(
      savedAddresses.some((a) => a.label === "Home")
        ? savedAddresses.some((a) => a.label === "Office")
          ? "Other"
          : "Office"
        : "Home"
    );
    setCustomerName(user?.name || "");
    setContactNumber(user?.phone || "");
    setDivision("Dhaka");
    setDistrict("Dhaka");
    setThana("");
    setStreetAddress("");
    setAddressConfirmed(false);
  };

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

  const handleConfirmAddress = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !effectiveName.trim() ||
      !effectivePhone.trim() ||
      !effectiveDivision ||
      !effectiveDistrict ||
      !effectiveThana ||
      !effectiveStreet.trim()
    ) {
      toast.error(
        "Please complete recipient name, phone, division, district, thana, and street address."
      );
      return;
    }

    if (selectedAddressId === "new" && saveAsDefault && canSaveMoreAddresses) {
      const newEntry: SavedAddress = {
        id: `addr-${Date.now()}`,
        label: addressLabel,
        recipientName: effectiveName.trim(),
        contactNumber: effectivePhone.trim(),
        division: effectiveDivision,
        district: effectiveDistrict,
        thana: effectiveThana,
        streetAddress: effectiveStreet.trim(),
        isDefault: true,
      };
      const nextList: SavedAddress[] = [
        newEntry,
        ...savedAddresses.map((a) => ({ ...a, isDefault: false })),
      ].slice(0, MAX_SAVED_ADDRESSES);

      const savedRes = await saveAddresses(nextList);
      if (savedRes.ok) {
        setSelectedAddressId(newEntry.id);
        toast.success(`Saved "${addressLabel}" as your default address`);
      }
    }

    setAddressConfirmed(true);
    toast.success(`Delivery confirmed (${getDeliveryZoneLabel(effectiveDistrict)} · ${formatCurrency(getDeliveryChargeByDistrict(effectiveDistrict))})`);
  };

  const finalizeOrder = async () => {
    setProcessing(true);
    try {
      const fullAddress = `${effectiveStreet.trim()}, ${effectiveThana}, ${effectiveDistrict}, ${effectiveDivision}`;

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
            customerName: effectiveName.trim(),
            contactNumber: effectivePhone.trim(),
            deliveryAddress: fullAddress,
            division: effectiveDivision,
            district: effectiveDistrict,
            thana: effectiveThana,
            streetAddress: effectiveStreet.trim(),
            deliveryZone: getDeliveryZone(effectiveDistrict),
            deliverySlot,
            note: note.trim() || undefined,
          },
          paymentMethod,
          couponCode: couponEval.valid ? appliedCouponCode ?? undefined : undefined,
        }),
      });

      if (!orderRes.ok || !orderRes.data.order?.id) {
        setProcessing(false);
        toast.error(orderRes.data.message || "Could not place your order. Please try again.");
        return;
      }

      const createdOrder = orderRes.data.order;

      if (paymentMethod === "Stripe") {
        const stripeRes = await apiFetch<{
          success?: boolean;
          url?: string;
          message?: string;
        }>("/api/payments/stripe/init", {
          method: "POST",
          body: JSON.stringify({ orderId: createdOrder.id }),
        });

        if (!stripeRes.ok || !stripeRes.data.url) {
          setProcessing(false);
          toast.error(stripeRes.data.message || "Could not start Stripe Checkout session.");
          return;
        }

        toast.success("Redirecting to Stripe Checkout...");
        window.location.href = stripeRes.data.url;
        return;
      }

      if (paymentMethod === "SSLCommerz") {
        const sslRes = await apiFetch<{
          success?: boolean;
          gatewayUrl?: string;
          message?: string;
        }>("/api/payments/sslcommerz/init", {
          method: "POST",
          body: JSON.stringify({ orderId: createdOrder.id }),
        });

        if (!sslRes.ok || !sslRes.data.gatewayUrl) {
          setProcessing(false);
          toast.error(sslRes.data.message || "SSLCommerz gateway is unavailable right now.");
          return;
        }

        clearCart();
        window.location.href = sslRes.data.gatewayUrl;
        return;
      }

      clearCart();
      setProcessing(false);
      toast.success("Order placed with Cash on Delivery");
      router.push(`/payment/success?orderId=${encodeURIComponent(createdOrder.id)}`);
    } catch {
      setProcessing(false);
      toast.error("Unable to complete checkout. Please check your connection and try again.");
    }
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
          <p className="text-xs sm:text-sm text-[#646B64] mt-1.5">
            Inside Dhaka {formatCurrency(60)} · Outside Dhaka {formatCurrency(120)} · Save up to {MAX_SAVED_ADDRESSES} delivery addresses
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Delivery + Payment */}
          <div className="lg:col-span-7 space-y-6">
            <form
              onSubmit={handleConfirmAddress}
              className="rounded-[2rem] bg-[#FFFFFF] p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#132A17] block mb-1">
                    Step 01
                  </span>
                  <h2 className="text-xl font-semibold text-[#0D110D]">
                    Delivery Address
                  </h2>
                </div>
                {addressConfirmed && (
                  <button
                    type="button"
                    onClick={() => setAddressConfirmed(false)}
                    className="text-xs font-bold text-[#132A17] hover:underline cursor-pointer"
                  >
                    Change
                  </button>
                )}
              </div>

              {/* Saved Addresses Picker (up to 3) */}
              {savedAddresses.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.14em] text-[#646B64]">
                    <span>Saved Addresses ({savedAddresses.length}/{MAX_SAVED_ADDRESSES})</span>
                    {canSaveMoreAddresses && !addressConfirmed && selectedAddressId !== "new" && (
                      <button
                        type="button"
                        onClick={handleStartNewAddress}
                        className="inline-flex items-center gap-1 text-[#132A17] hover:underline cursor-pointer normal-case tracking-normal text-xs font-semibold"
                      >
                        <Plus size={13} />
                        <span>Add New Address</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {savedAddresses.map((addr) => {
                      const active = selectedAddressId === addr.id;
                      return (
                        <button
                          key={addr.id}
                          type="button"
                          disabled={addressConfirmed}
                          onClick={() => handleSelectSaved(addr)}
                          className={`rounded-2xl p-4 text-left transition-all cursor-pointer disabled:cursor-default ${
                            active
                              ? "bg-[#132A17] text-[#FFFFFF]"
                              : "bg-[#F8F9F5] text-[#0D110D] hover:bg-[#EFF1EB]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-xs font-bold">{addr.label}</span>
                            <span
                              className={`text-[10px] font-semibold ${
                                active ? "text-[#C9DC73]" : "text-[#646B64]"
                              }`}
                            >
                              {addr.isDefault ? "Default" : formatCurrency(getDeliveryChargeByDistrict(addr.district))}
                            </span>
                          </div>
                          <p className={`text-xs font-semibold truncate ${active ? "text-[#FFFFFF]" : "text-[#0D110D]"}`}>
                            {addr.recipientName} · {addr.contactNumber}
                          </p>
                          <p
                            className={`text-[11px] mt-1 line-clamp-2 leading-relaxed ${
                              active ? "text-[#D2DED3]" : "text-[#646B64]"
                            }`}
                          >
                            {addr.streetAddress}, {addr.thana}, {addr.district}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* New Address Form */}
              {(selectedAddressId === "new" || savedAddresses.length === 0) && (
                <div className="space-y-4 pt-1">
                  {savedAddresses.length > 0 && !addressConfirmed && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#0D110D]">
                        New Delivery Address
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (defaultSaved) setSelectedAddressId(defaultSaved.id);
                        }}
                        className="text-xs text-[#646B64] hover:text-[#0D110D] cursor-pointer"
                      >
                        Use saved address
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    {ADDRESS_LABELS.map((lbl) => (
                      <button
                        key={lbl}
                        type="button"
                        disabled={addressConfirmed}
                        onClick={() => setAddressLabel(lbl)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          addressLabel === lbl
                            ? "bg-[#132A17] text-[#FFFFFF]"
                            : "bg-[#F8F9F5] text-[#646B64] hover:text-[#0D110D]"
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#646B64] block mb-1.5">
                        Recipient Name
                      </label>
                      <div className="relative">
                        <UserIcon size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#646B64]" />
                        <input
                          type="text"
                          required
                          disabled={addressConfirmed}
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Full name"
                          className="w-full rounded-2xl bg-[#F8F9F5] disabled:opacity-70 pl-10 pr-4 py-3 text-sm text-[#0D110D] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#646B64] block mb-1.5">
                        Contact Number
                      </label>
                      <div className="relative">
                        <Phone size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#646B64]" />
                        <input
                          type="tel"
                          required
                          disabled={addressConfirmed}
                          value={contactNumber}
                          onChange={(e) => setContactNumber(e.target.value)}
                          placeholder="01XXXXXXXXX"
                          className="w-full rounded-2xl bg-[#F8F9F5] disabled:opacity-70 pl-10 pr-4 py-3 text-sm text-[#0D110D] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <BangladeshLocationPicker
                    division={division}
                    district={district}
                    thana={thana}
                    disabled={addressConfirmed}
                    onChange={(next) => {
                      setDivision(next.division);
                      setDistrict(next.district);
                      setThana(next.thana);
                    }}
                  />

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#646B64] block mb-1.5">
                      House / Road / Area Details
                    </label>
                    <div className="relative">
                      <MapPin size={15} className="absolute left-4 top-3.5 text-[#646B64]" />
                      <textarea
                        required
                        rows={2}
                        disabled={addressConfirmed}
                        value={streetAddress}
                        onChange={(e) => setStreetAddress(e.target.value)}
                        placeholder="House 14, Road 7, Block D..."
                        className="w-full rounded-2xl bg-[#F8F9F5] disabled:opacity-70 pl-10 pr-4 py-3 text-sm text-[#0D110D] focus:outline-none"
                      />
                    </div>
                  </div>

                  {canSaveMoreAddresses && !addressConfirmed && (
                    <label className="inline-flex items-center gap-2.5 text-xs text-[#3F463F] cursor-pointer select-none">
                      <button
                        type="button"
                        onClick={() => setSaveAsDefault((v) => !v)}
                        className={`w-4.5 h-4.5 rounded-md flex items-center justify-center transition-colors ${
                          saveAsDefault ? "bg-[#132A17] text-[#FFFFFF]" : "bg-[#E6E8E3]"
                        }`}
                        aria-label="Toggle save as default address"
                      >
                        {saveAsDefault && <Check size={12} />}
                      </button>
                      <span>Save this as my default delivery address</span>
                    </label>
                  )}
                </div>
              )}

              <div>
                <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#646B64] block mb-1.5">
                  Courier Note (Optional)
                </label>
                <input
                  type="text"
                  disabled={addressConfirmed}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Call upon arrival at the main gate"
                  className="w-full rounded-2xl bg-[#F8F9F5] disabled:opacity-70 px-4 py-3 text-sm text-[#0D110D] focus:outline-none"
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
                      id: "Stripe" as const,
                      label: "Stripe Checkout",
                      detail: "Global Debit & Credit",
                      icon: CreditCard,
                    },
                    {
                      id: "SSLCommerz" as const,
                      label: "SSLCommerz",
                      detail: "Cards, bKash, Nagad",
                      icon: ShieldCheck,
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
                            : "bg-[#F8F9F5] text-[#0D110D] hover:bg-[#EFF1EB]"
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

                <button
                  type="button"
                  disabled={processing}
                  onClick={() => void finalizeOrder()}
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
                <div className="flex justify-between text-[#C9DC73]">
                  <span>Coupon Savings</span>
                  <span className="font-mono-tabular">
                    −{formatCurrency(discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Fee ({zoneLabel})</span>
                <span className="font-mono-tabular text-[#FFFFFF]">
                  {formatCurrency(deliveryCharge)}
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
