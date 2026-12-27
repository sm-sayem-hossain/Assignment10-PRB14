"use client";

import React, { useMemo } from "react";
import { ArrowRight, Check } from "lucide-react";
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

const PIPELINE_STEPS: Array<{ status: OrderStatus; shortLabel: string }> = [
  { status: "Pending", shortLabel: "Pending" },
  { status: "Confirm", shortLabel: "Confirmed" },
  { status: "Processing", shortLabel: "Processing" },
  { status: "Ready for Delivery", shortLabel: "Ready" },
  { status: "Out for Delivery", shortLabel: "On the Way" },
  { status: "Delivered", shortLabel: "Delivered" },
];

const NEXT_STEP: Partial<Record<OrderStatus, { next: OrderStatus; cta: string }>> = {
  Pending: { next: "Confirm", cta: "Confirm Order" },
  Confirm: { next: "Processing", cta: "Start Processing" },
  Processing: { next: "Ready for Delivery", cta: "Mark Ready" },
  "Ready for Delivery": { next: "Out for Delivery", cta: "Send for Delivery" },
  "Out for Delivery": { next: "Delivered", cta: "Mark Delivered" },
};

export default function ManagerOrdersPage() {
  const { user } = useAuth();
  const { orders, updateOrderStatus } = useStoreData();

  const storeOrders = useMemo(
    () => orders.filter((o) => o.storeId === user?.storeId),
    [orders, user?.storeId]
  );

  const handleStatusChange = (orderId: string, status: OrderStatus) => {
    updateOrderStatus(orderId, status);
    toast.success(`Order moved to ${status}`);
  };

  return (
    <DashboardShell
      allowedRole="manager"
      title="Manage Store Orders"
      subtitle="Move each order step-by-step from Confirm to Delivered — completed count updates on Delivered"
    >
      {storeOrders.length === 0 ? (
        <EmptyState
          variant="orders"
          title="No orders for your store yet"
          description="Incoming customer orders containing products from your store will appear here in real time."
        />
      ) : (
        <div className="space-y-5">
          {storeOrders.map((order) => {
            const isCancelled = order.orderStatus === "Cancel";
            const currentIndex = PIPELINE_STEPS.findIndex(
              (s) => s.status === order.orderStatus
            );
            const nextAction = NEXT_STEP[order.orderStatus];

            return (
              <div
                key={order.id}
                className="rounded-[2rem] bg-[#FFFFFF] p-6 sm:p-7 space-y-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-mono-tabular font-semibold text-[#0D110D]">
                        {order.orderNumber}
                      </span>
                      <span className="text-[#646B64]">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                      <span className="font-semibold text-[#132A17]">
                        {order.paymentStatus} · {order.paymentMethod}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#0D110D]">
                      {order.customerName}
                    </h3>
                    <p className="text-xs text-[#646B64]">
                      {order.items
                        .map((i) => `${i.quantity}× ${i.name}`)
                        .join(", ")}
                    </p>
                    {order.deliveryInfo?.deliveryAddress && (
                      <p className="text-[11px] text-[#646B64]">
                        {order.deliveryInfo.deliveryAddress}
                        {order.deliveryInfo.deliveryZone
                          ? ` · ${
                              order.deliveryInfo.deliveryZone === "inside_dhaka"
                                ? "Inside Dhaka"
                                : "Outside Dhaka"
                            }`
                          : ""}
                        {order.deliveryInfo.deliverySlot
                          ? ` · ${order.deliveryInfo.deliverySlot}`
                          : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono-tabular text-lg font-semibold text-[#0D110D] mr-1">
                      {formatCurrency(order.totalAmount)}
                    </span>

                    {nextAction && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order.id, nextAction.next)}
                        className="inline-flex items-center gap-2 rounded-full bg-[#132A17] hover:bg-[#0D110D] text-[#FFFFFF] px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <span>{nextAction.cta}</span>
                        <ArrowRight size={13} />
                      </button>
                    )}

                    <select
                      value={order.orderStatus}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value as OrderStatus)
                      }
                      aria-label={`Order status for ${order.orderNumber}`}
                      className="rounded-full bg-[#F8F9F5] px-4 py-2.5 text-xs font-semibold text-[#0D110D] focus:outline-none cursor-pointer"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Clear Step-by-Step Fulfillment Progress */}
                {isCancelled ? (
                  <div className="text-xs font-semibold text-[#8C4742] pt-2">
                    Order cancelled — no further fulfillment needed.
                  </div>
                ) : (
                  <div className="pt-2 grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                    {PIPELINE_STEPS.map((step, idx) => {
                      const done = currentIndex >= idx;
                      const isCurrent = currentIndex === idx;
                      return (
                        <div key={step.status} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-colors ${
                              done ? "bg-[#132A17]" : "bg-[#E6E8E3]"
                            }`}
                          />
                          <div className="flex items-center gap-1 text-[11px]">
                            {done && idx < currentIndex && (
                              <Check size={11} className="text-[#132A17] shrink-0" />
                            )}
                            <span
                              className={
                                isCurrent
                                  ? "font-bold text-[#0D110D]"
                                  : done
                                  ? "font-medium text-[#132A17]"
                                  : "text-[#7A817A]"
                              }
                            >
                              {step.shortLabel}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
