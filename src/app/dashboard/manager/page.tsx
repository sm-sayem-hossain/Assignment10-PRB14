"use client";

import React, { useMemo } from "react";
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Clock,
  Package,
  PackageCheck,
  PackageX,
  ShoppingBag,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  SmoothBarChart,
  SmoothDonutChart,
} from "@/components/dashboard/DashboardCharts";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency } from "@/lib/utils";

export default function ManagerOverviewPage() {
  const { user } = useAuth();
  const { products, orders } = useStoreData();

  const storeProducts = useMemo(
    () => products.filter((p) => p.storeId === user?.storeId),
    [products, user?.storeId]
  );

  const storeOrders = useMemo(
    () => orders.filter((o) => o.storeId === user?.storeId),
    [orders, user?.storeId]
  );

  const stats = useMemo(() => {
    const available = storeProducts.filter((p) => p.stock > 6).length;
    const lowStock = storeProducts.filter((p) => p.stock > 0 && p.stock <= 6).length;
    const outOfStock = storeProducts.filter((p) => p.stock <= 0).length;

    const pendingOrders = storeOrders.filter(
      (o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancel"
    ).length;
    const completedOrders = storeOrders.filter(
      (o) => o.orderStatus === "Delivered"
    ).length;
    const totalSales = storeOrders
      .filter((o) => o.orderStatus !== "Cancel")
      .reduce((sum, o) => sum + o.totalAmount, 0);

    return [
      { label: "Total Products", value: storeProducts.length, icon: Package },
      { label: "Available Products", value: available, icon: PackageCheck },
      { label: "Low Stock Products", value: lowStock, icon: AlertTriangle },
      { label: "Out of Stock", value: outOfStock, icon: PackageX },
      { label: "Total Orders", value: storeOrders.length, icon: ShoppingBag },
      { label: "Pending Orders", value: pendingOrders, icon: Clock },
      { label: "Completed Orders", value: completedOrders, icon: CheckCircle2 },
      { label: "Total Sales", value: formatCurrency(totalSales), icon: Banknote },
    ];
  }, [storeProducts, storeOrders]);

  const inventorySegments = useMemo(() => {
    const healthy = storeProducts.filter((p) => p.stock > 6).length;
    const low = storeProducts.filter((p) => p.stock > 0 && p.stock <= 6).length;
    const empty = storeProducts.filter((p) => p.stock <= 0).length;
    return [
      { label: "Healthy Stock", value: healthy, color: "#244232" },
      { label: "Low Stock (1–6)", value: low, color: "#8B6644" },
      { label: "Out of Stock", value: empty, color: "#B8A99A" },
    ];
  }, [storeProducts]);

  const salesTrend = [
    { label: "Mon", value: 3200 },
    { label: "Tue", value: 4100 },
    { label: "Wed", value: 2900 },
    { label: "Thu", value: 5200 },
    { label: "Fri", value: 6800 },
    {
      label: "Today",
      value: storeOrders.reduce((s, o) => s + o.totalAmount, 2100),
    },
  ];

  return (
    <DashboardShell
      allowedRole="manager"
      title={user?.storeName || "Store Overview"}
      subtitle="Inventory health, incoming store orders, and sales analytics"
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <SmoothBarChart
              title="Weekly Store Sales"
              subtitle="Daily order value routed through your store"
              data={salesTrend}
            />
          </div>
          <div className="lg:col-span-5">
            <SmoothDonutChart
              title="Inventory Health"
              subtitle="Current stock status across your listings"
              centerValue={storeProducts.length}
              centerLabel="SKUs"
              segments={inventorySegments}
            />
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
