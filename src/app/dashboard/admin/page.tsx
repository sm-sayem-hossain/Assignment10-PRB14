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
      { label: "Pending Orders", value: pendingOrders, icon: Clock },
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
      { label: "Delivered", value: delivered, color: "#132A17" },
      { label: "In Progress", value: active, color: "#739162" },
      { label: "Cancelled", value: cancelled, color: "#D2D8CE" },
    ];
  }, [orders]);

  return (
    <DashboardShell
      allowedRole="admin"
      title="Platform Overview"
      subtitle="Live marketplace metrics across partner stores, orders, and successful payments"
    >
      <div className="space-y-8">
        {/* 8 Required Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-[1.75rem] bg-[#FFFFFF] p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#646B64]">
                    {stat.label}
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-[#FFFFFF] text-[#132A17] flex items-center justify-center">
                    <Icon size={15} />
                  </div>
                </div>
                <span className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#0D110D]">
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
        <div className="rounded-[2rem] bg-[#FFFFFF] p-6 sm:p-8">
          <h3 className="text-lg font-semibold tracking-tight text-[#0D110D] mb-5">
            Recent Marketplace Orders
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#646B64]">
                  <th className="pb-4 pr-4">Order</th>
                  <th className="pb-4 pr-4">Customer</th>
                  <th className="pb-4 pr-4">Store</th>
                  <th className="pb-4 pr-4">Total</th>
                  <th className="pb-4 pr-4">Payment</th>
                  <th className="pb-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E8E3]">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-[#FFFFFF]/50 transition-colors">
                    <td className="py-3.5 pr-4 font-mono-tabular font-bold text-[#0D110D]">
                      {order.orderNumber}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold">{order.customerName}</td>
                    <td className="py-3.5 pr-4 text-[#646B64]">{order.storeName}</td>
                    <td className="py-3.5 pr-4 font-mono-tabular font-bold">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="py-3.5 pr-4 text-[#132A17] font-semibold">
                      {order.paymentStatus}
                    </td>
                    <td className="py-3.5 font-semibold text-[#0D110D]">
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
