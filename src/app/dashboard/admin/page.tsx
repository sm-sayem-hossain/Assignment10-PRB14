"use client";

import React, { useMemo } from "react";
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
import { formatCurrency } from "@/lib/utils";

export default function AdminOverviewPage() {
  const { users, stores } = useAuth();
  const { products, orders, transactions } = useStoreData();

  const stats = useMemo(() => {
    const customers = users.filter((u) => u.role === "customer").length;
    const managers = users.filter((u) => u.role === "manager").length;
    const pendingOrders = orders.filter(
      (o) =>
        o.orderStatus === "Pending" ||
        o.orderStatus === "Confirm" ||
        o.orderStatus === "Processing" ||
        o.orderStatus === "Ready for Delivery" ||
        o.orderStatus === "Out for Delivery"
    ).length;
    const deliveredOrders = orders.filter(
      (o) => o.orderStatus === "Delivered"
    ).length;
    const totalRevenue = transactions
      .filter((t) => t.paymentStatus === "Paid")
      .reduce((sum, t) => sum + t.amount, 0);

    return [
      { label: "Total Customers", value: customers, icon: Users },
      { label: "Store Managers", value: managers, icon: UserCheck },
      { label: "Total Stores", value: stores.length, icon: Store },
      { label: "Total Products", value: products.length, icon: Package },
      { label: "Total Orders", value: orders.length, icon: ShoppingBag },
      { label: "Pending Orders", value: pendingOrders, icon: Clock },
      { label: "Delivered Orders", value: deliveredOrders, icon: CheckCircle2 },
      {
        label: "Total Revenue",
        value: formatCurrency(totalRevenue),
        icon: CreditCard,
      },
    ];
  }, [users, stores, products, orders, transactions]);

  const revenueChartData = [
    { label: "Jul", value: 18400 },
    { label: "Aug", value: 22100 },
    { label: "Sep", value: 25900 },
    { label: "Oct", value: 24300 },
    { label: "Nov", value: 31200 },
    {
      label: "Dec",
      value: transactions
        .filter((t) => t.paymentStatus === "Paid")
        .reduce((s, t) => s + t.amount, 28500),
    },
  ];

  const orderSegments = useMemo(() => {
    const delivered = orders.filter((o) => o.orderStatus === "Delivered").length;
    const active = orders.filter(
      (o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancel"
    ).length;
    const cancelled = orders.filter((o) => o.orderStatus === "Cancel").length;
    return [
      { label: "Delivered", value: delivered, color: "#244232" },
      { label: "In Progress", value: active, color: "#8B6644" },
      { label: "Cancelled", value: cancelled, color: "#B8A99A" },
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
                className="rounded-[1.75rem] bg-[#F2F1EC] p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5E665F]">
                    {stat.label}
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-[#FAFAF8] text-[#244232] flex items-center justify-center">
                    <Icon size={15} />
                  </div>
                </div>
                <span className="font-mono-tabular text-2xl sm:text-3xl font-extrabold text-[#141915]">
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
        <div className="rounded-[2rem] bg-[#F2F1EC] p-6 sm:p-8">
          <h3 className="text-lg font-extrabold tracking-tight text-[#141915] mb-5">
            Recent Marketplace Orders
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#5E665F]">
                  <th className="pb-4 pr-4">Order</th>
                  <th className="pb-4 pr-4">Customer</th>
                  <th className="pb-4 pr-4">Store</th>
                  <th className="pb-4 pr-4">Total</th>
                  <th className="pb-4 pr-4">Payment</th>
                  <th className="pb-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DA]">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAFAF8]/50 transition-colors">
                    <td className="py-3.5 pr-4 font-mono-tabular font-bold text-[#141915]">
                      {order.orderNumber}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold">{order.customerName}</td>
                    <td className="py-3.5 pr-4 text-[#5E665F]">{order.storeName}</td>
                    <td className="py-3.5 pr-4 font-mono-tabular font-bold">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="py-3.5 pr-4 text-[#244232] font-semibold">
                      {order.paymentStatus}
                    </td>
                    <td className="py-3.5 font-semibold text-[#141915]">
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
