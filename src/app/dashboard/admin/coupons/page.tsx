"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Plus, Tag } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency } from "@/lib/utils";

export default function AdminCouponsPage() {
  const { coupons, createCoupon, toggleCoupon } = useStoreData();

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "flat">("percent");
  const [value, setValue] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("500");
  const [expiresAt, setExpiresAt] = useState("2027-06-30");
  const [usageLimit, setUsageLimit] = useState("100");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    createCoupon({
      code,
      discountType,
      value: Number(value) || 10,
      minOrderAmount: Number(minOrderAmount) || 0,
      expiresAt,
      usageLimit: Number(usageLimit) || 50,
      isActive: true,
    });
    toast.success(`Coupon ${code.trim().toUpperCase()} created`);
    setCode("");
  };

  return (
    <DashboardShell
      allowedRole="admin"
      title="Discount Coupons"
      subtitle="Create seasonal promotional codes with expiry dates and usage limits"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 rounded-[24px] bg-card p-6 sm:p-8 space-y-4"
        >
          <h2 className="text-lg font-semibold text-ink">
            Create New Coupon
          </h2>

          <div>
            <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
              Coupon Code
            </label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. WINTER20"
              className="w-full rounded-2xl bg-bg px-4 py-3 text-sm uppercase text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/35"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Type
              </label>
              <select
                value={discountType}
                onChange={(e) =>
                  setDiscountType(e.target.value as "percent" | "flat")
                }
                className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
              >
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount (৳)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Discount Value
              </label>
              <input
                type="number"
                required
                min={1}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Min Order (৳)
              </label>
              <input
                type="number"
                required
                min={0}
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
                className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Usage Limit
              </label>
              <input
                type="number"
                required
                min={1}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
              Expiration Date
            </label>
            <input
              type="date"
              required
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 bg-green hover:bg-green-dark text-white py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <Plus size={15} />
            <span>Create Coupon</span>
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {coupons.map((c) => (
            <div
              key={c.id}
              className="rounded-[22px] bg-card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-green text-lime flex items-center justify-center shrink-0">
                  <Tag size={17} />
                </div>
                <div>
                  <p className="font-mono-tabular text-base font-semibold text-ink">
                    {c.code}
                  </p>
                  <p className="text-xs text-mute">
                    {c.discountType === "percent"
                      ? `${c.value}% off`
                      : `${formatCurrency(c.value)} off`}{" "}
                    · Min {formatCurrency(c.minOrderAmount)} · Expires {c.expiresAt}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-mono-tabular text-xs font-semibold text-mute">
                  {c.usedCount}/{c.usageLimit} used
                </span>
                <button
                  type="button"
                  onClick={() => toggleCoupon(c.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    c.isActive
                      ? "bg-green/25 text-lime hover:bg-green/40"
                      : "bg-bg text-mute hover:text-ink"
                  }`}
                >
                  {c.isActive ? "Active" : "Paused"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
