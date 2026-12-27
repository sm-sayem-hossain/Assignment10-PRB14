"use client";

import React, { useMemo } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Confirm",
  "Processing",
  "Ready for Delivery",
  "Out for Delivery",
  "Delivered",
  "Cancel",
];

export default function ManagerOrdersPage() {
  const { user } = useAuth();
  const { orders, updateOrderStatus } = useStoreData();

  const storeOrders = useMemo(
    () => orders.filter((o) => o.storeId === user?.storeId),
    [orders, user?.storeId]
  );

  const handleStatusChange = (orderId: string, status: OrderStatus) => {
    updateOrderStatus(orderId, status);
    toast.success(`Order status updated to ${status}`);
  };

  return (
    <DashboardShell
      allowedRole="manager"
      title="Manage Store Orders"
      subtitle="Review incoming customer orders and update fulfillment status"
    >
      {storeOrders.length === 0 ? (
        <EmptyState
          variant="orders"
          title="No orders for your store yet"
          description="Incoming customer orders containing products from your store will appear here in real time."
        />
      ) : (
        <div className="space-y-4">
          {storeOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-[1.9rem] bg-[#F2F1EC] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-mono-tabular font-extrabold text-[#141915]">
                    {order.orderNumber}
                  </span>
                  <span className="text-[#5E665F]">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                  <span className="font-semibold text-[#244232]">
                    {order.paymentStatus} · {order.paymentMethod}
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#141915]">
                  {order.customerName}
                </h3>
                <p className="text-xs text-[#5E665F]">
                  {order.items
                    .map((i) => `${i.quantity}× ${i.name}`)
                    .join(", ")}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <span className="font-mono-tabular text-lg font-extrabold text-[#141915]">
                  {formatCurrency(order.totalAmount)}
                </span>

                <select
                  value={order.orderStatus}
                  onChange={(e) =>
                    handleStatusChange(order.id, e.target.value as OrderStatus)
                  }
                  aria-label={`Order status for ${order.orderNumber}`}
                  className="rounded-full bg-[#FAFAF8] px-4 py-2.5 text-xs font-bold text-[#141915] focus:outline-none cursor-pointer"
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
