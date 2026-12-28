"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Package, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SmoothBarChart } from "@/components/dashboard/DashboardCharts";
import { EmptyState } from "@/components/shared/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency } from "@/lib/utils";

const STAT_TINTS = ["#5cc46a", "#f2b632", "#4bb8e8", "#f0707a"] as const;

export default function CustomerOverviewPage() {
  const { user } = useAuth();
  const { orders } = useStoreData();

  const myOrders = useMemo(
    () => orders.filter((o) => o.customerId === user?.id),
    [orders, user?.id]
  );

  const stats = useMemo(() => {
    const pending = myOrders.filter(
      (o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancel"
    ).length;
    const completed = myOrders.filter(
      (o) => o.orderStatus === "Delivered"
    ).length;
    const cancelled = myOrders.filter((o) => o.orderStatus === "Cancel").length;

    return [
      { label: "Total Orders", value: myOrders.length, icon: Package },
      { label: "Pending Orders", value: pending, icon: Clock },
      { label: "Completed Orders", value: completed, icon: CheckCircle2 },
      { label: "Cancelled Orders", value: cancelled, icon: XCircle },
    ];
  }, [myOrders]);

  const spendingData = useMemo(() => {
    const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    const buckets: Array<{ key: string; label: string; value: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      buckets.push({ key, label: monthLabels[d.getMonth()], value: 0 });
    }
    for (const order of myOrders) {
      if (order.orderStatus === "Cancel") continue;
      const dt = new Date(order.createdAt);
      const key = `${dt.getFullYear()}-${dt.getMonth()}`;
      const match = buckets.find((b) => b.key === key);
      if (match) match.value += order.totalAmount;
    }
    return buckets.map(({ label, value }) => ({ label, value }));
  }, [myOrders]);

  return (
    <DashboardShell
      allowedRole="customer"
      title={`Welcome, ${user?.name.split(" ")[0] || "Shopper"}`}
      subtitle="Track recent grocery orders, active deliveries, and weekly pantry spending"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            const tint = STAT_TINTS[idx % STAT_TINTS.length];
            return (
              <div
                key={stat.label}
                style={{ "--cat-tint": tint } as React.CSSProperties}
                className="category-tint rounded-[22px] p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/80">
                    {stat.label}
                  </span>
                  <div
                    style={{ backgroundColor: tint }}
                    className="w-8 h-8 rounded-xl text-[#0c1812] flex items-center justify-center shrink-0"
                  >
                    <Icon size={15} />
                  </div>
                </div>
                <span className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-ink">
                  {stat.value}
                </span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6">
            <SmoothBarChart
              title="Weekly Pantry Activity"
              subtitle="Overview of your grocery basket totals"
              data={spendingData}
            />
          </div>

          <div className="lg:col-span-6 rounded-[24px] bg-card p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-semibold tracking-tight text-ink">
                Recent Orders
              </h3>
              <Link
                href="/dashboard/customer/orders"
                className="inline-flex items-center gap-1 text-xs font-bold text-lime hover:underline"
              >
                <span>View All</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            {myOrders.length === 0 ? (
              <EmptyState
                variant="orders"
                title="No orders placed yet"
                description="Browse fresh groceries to place your first order."
                actionLabel="Start Shopping"
                actionHref="/shop"
              />
            ) : (
              <div className="space-y-3">
                {myOrders.slice(0, 4).map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl bg-bg p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-mono-tabular text-xs font-semibold text-ink">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-mute truncate mt-0.5">
                        {order.storeName} · {order.items.length} items
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono-tabular text-sm font-semibold text-ink">
                        {formatCurrency(order.totalAmount)}
                      </p>
                      <p className="text-[11px] font-semibold text-lime">
                        {order.orderStatus}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
