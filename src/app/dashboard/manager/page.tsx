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

const STAT_TINTS = [
  "#5cc46a",
  "#4bb8e8",
  "#f2b632",
  "#f0707a",
  "#9b86f0",
  "#e879b0",
  "#b8f26a",
  "#5cc46a",
] as const;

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
      { label: "Active Orders", value: pendingOrders, icon: Clock },
      { label: "Completed (Delivered)", value: completedOrders, icon: CheckCircle2 },
      { label: "Total Sales", value: formatCurrency(totalSales), icon: Banknote },
    ];
  }, [storeProducts, storeOrders]);

  const inventorySegments = useMemo(() => {
    const healthy = storeProducts.filter((p) => p.stock > 6).length;
    const low = storeProducts.filter((p) => p.stock > 0 && p.stock <= 6).length;
    const empty = storeProducts.filter((p) => p.stock <= 0).length;
    return [
      { label: "Healthy Stock", value: healthy, color: "#5cc46a" },
      { label: "Low Stock (1–6)", value: low, color: "#f2b632" },
      { label: "Out of Stock", value: empty, color: "#f0707a" },
    ];
  }, [storeProducts]);

  const salesTrend = useMemo(() => {
    const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const now = new Date();
    const buckets: Array<{ key: string; label: string; value: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      buckets.push({
        key,
        label: i === 0 ? "Today" : dayLabels[d.getDay()],
        value: 0,
      });
    }
    for (const order of storeOrders) {
      if (order.orderStatus === "Cancel") continue;
      const dt = new Date(order.createdAt);
      const key = `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
      const match = buckets.find((b) => b.key === key);
      if (match) match.value += order.totalAmount;
    }
    return buckets.map(({ label, value }) => ({ label, value }));
  }, [storeOrders]);

  return (
    <DashboardShell
      allowedRole="manager"
      title={user?.storeName || "Store Overview"}
      subtitle="Inventory health, incoming store orders, and sales analytics"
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
