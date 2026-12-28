"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Package,
  ShoppingBag,
  Store,
  UserCheck,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  SmoothBarChart,
  SmoothDonutChart,
} from "@/components/dashboard/DashboardCharts";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

interface AdminAnalyticsStats {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const STAT_TINTS = [
  "#5cc46a",
  "#4bb8e8",
  "#9b86f0",
  "#f0707a",
  "#e879b0",
  "#f2b632",
  "#b8f26a",
  "#5cc46a",
] as const;

export default function AdminOverviewPage() {
  const { users, stores } = useAuth();
  const { products, orders, transactions } = useStoreData();
  const [liveStats, setLiveStats] = useState<AdminAnalyticsStats | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ success?: boolean; stats?: AdminAnalyticsStats }>(
      "/api/analytics/admin"
    )
      .then((res) => {
        if (active && res.ok && res.data.stats) {
          setLiveStats(res.data.stats);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const customers =
      liveStats?.totalCustomers ?? users.filter((u) => u.role === "customer").length;
    const managers =
      liveStats?.totalStoreManagers ?? users.filter((u) => u.role === "manager").length;
    const totalStores = liveStats?.totalStores ?? stores.length;
    const totalProducts = liveStats?.totalProducts ?? products.length;
    const totalOrders = liveStats?.totalOrders ?? orders.length;
    const pendingOrders =
      liveStats?.pendingOrders ??
      orders.filter(
        (o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancel"
      ).length;
    const deliveredOrders =
      liveStats?.deliveredOrders ??
      orders.filter((o) => o.orderStatus === "Delivered").length;
    const totalRevenue =
      liveStats?.totalRevenue ??
      transactions
        .filter((t) => t.paymentStatus === "Paid")
        .reduce((sum, t) => sum + t.amount, 0);

    return [
      { label: "Total Customers", value: customers, icon: Users },
      { label: "Store Managers", value: managers, icon: UserCheck },
      { label: "Total Stores", value: totalStores, icon: Store },
      { label: "Total Products", value: totalProducts, icon: Package },
      { label: "Total Orders", value: totalOrders, icon: ShoppingBag },
      { label: "Active Orders", value: pendingOrders, icon: Clock },
      { label: "Delivered Orders", value: deliveredOrders, icon: CheckCircle2 },
      {
        label: "Total Revenue",
        value: formatCurrency(totalRevenue),
        icon: CreditCard,
      },
    ];
  }, [liveStats, users, stores, products, orders, transactions]);

  const revenueChartData = useMemo(() => {
    const now = new Date();
    const buckets: Array<{ key: string; label: string; value: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      buckets.push({ key, label: MONTH_LABELS[d.getMonth()], value: 0 });
    }
    for (const tx of transactions) {
      if (tx.paymentStatus !== "Paid") continue;
      const dt = new Date(tx.timestamp);
      const key = `${dt.getFullYear()}-${dt.getMonth()}`;
      const match = buckets.find((b) => b.key === key);
      if (match) match.value += tx.amount;
    }
    return buckets.map(({ label, value }) => ({ label, value }));
  }, [transactions]);

  const orderSegments = useMemo(() => {
    const delivered = orders.filter((o) => o.orderStatus === "Delivered").length;
    const active = orders.filter(
      (o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancel"
    ).length;
    const cancelled = orders.filter((o) => o.orderStatus === "Cancel").length;
    return [
      { label: "Delivered", value: delivered, color: "#5cc46a" },
      { label: "In Progress", value: active, color: "#f2b632" },
      { label: "Cancelled", value: cancelled, color: "#f0707a" },
    ];
  }, [orders]);

  return (
    <DashboardShell
      allowedRole="admin"
      title="Platform Overview"
      subtitle="Live marketplace metrics across partner stores, orders, and successful payments"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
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

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <SmoothBarChart
              title="Monthly Paid Volume"
              subtitle="Platform revenue trend across settled transactions"
              data={revenueChartData}
            />
          </div>
          <div className="lg:col-span-5">
            <SmoothDonutChart
              title="Order Fulfillment Split"
              subtitle="Real-time status breakdown across all stores"
              centerValue={orders.length}
              centerLabel="Orders"
              segments={orderSegments}
            />
          </div>
        </div>

        {/* Recent Orders Table */}
        <div className="rounded-[24px] bg-card p-6 sm:p-8">
          <h3 className="text-lg font-semibold tracking-tight text-ink mb-5">
            Recent Marketplace Orders
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] font-bold uppercase tracking-[0.18em] text-mute">
                  <th className="pb-4 pl-4 pr-3">Order</th>
                  <th className="pb-4 px-3">Customer</th>
                  <th className="pb-4 px-3">Store</th>
                  <th className="pb-4 px-3">Total</th>
                  <th className="pb-4 px-3">Payment</th>
                  <th className="pb-4 pl-3 pr-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/60">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-green/15 transition-colors">
                    <td className="py-3.5 pl-4 pr-3 font-mono-tabular font-bold text-ink first:rounded-l-2xl">
                      {order.orderNumber}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-ink">{order.customerName}</td>
                    <td className="py-3.5 px-3 text-mute">{order.storeName}</td>
                    <td className="py-3.5 px-3 font-mono-tabular font-bold text-ink">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="py-3.5 px-3 text-lime font-semibold">
                      {order.paymentStatus}
                    </td>
                    <td className="py-3.5 pl-3 pr-4 font-semibold text-ink last:rounded-r-2xl">
                      {order.orderStatus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
