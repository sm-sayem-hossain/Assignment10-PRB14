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
        <div className="space-y-4">
          {storeOrders.map((order) => {
            const isCancelled = order.orderStatus === "Cancel";
            const currentIndex = PIPELINE_STEPS.findIndex(
              (s) => s.status === order.orderStatus
            );
            const nextAction = NEXT_STEP[order.orderStatus];

            return (
              <div
                key={order.id}
                className="rounded-[24px] bg-card p-6 sm:p-7 space-y-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-mono-tabular font-semibold text-ink">
                        {order.orderNumber}
                      </span>
                      <span className="text-mute">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                      <span className="font-semibold text-lime">
                        {order.paymentStatus} · {order.paymentMethod}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-ink">
                      {order.customerName}
                    </h3>
                    <p className="text-xs text-ink/80">
                      {order.items
                        .map((i) => `${i.quantity}× ${i.name}`)
                        .join(", ")}
                    </p>
                    {order.deliveryInfo?.deliveryAddress && (
                      <p className="text-[11px] text-mute">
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
                    <span className="font-mono-tabular text-lg font-semibold text-ink mr-1">
                      {formatCurrency(order.totalAmount)}
                    </span>

                    {nextAction && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order.id, nextAction.next)}
                        className="inline-flex items-center gap-2 rounded-full bg-green hover:bg-green-dark text-white px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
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
                      className="rounded-full bg-bg px-4 py-2.5 text-xs font-semibold text-ink focus:outline-none cursor-pointer"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Step-by-Step Fulfillment Progress */}
                {isCancelled ? (
                  <div className="text-xs font-semibold text-[#f0707a] pt-2">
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
                              done ? "bg-lime" : "bg-border-subtle"
                            }`}
                          />
                          <div className="flex items-center gap-1 text-[11px]">
                            {done && idx < currentIndex && (
                              <Check size={11} className="text-lime shrink-0" />
                            )}
                            <span
                              className={
                                isCurrent
                                  ? "font-bold text-ink"
                                  : done
                                  ? "font-medium text-lime"
                                  : "text-mute"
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
