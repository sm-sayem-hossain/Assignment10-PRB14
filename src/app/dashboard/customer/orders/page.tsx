"use client";

import React, { useMemo } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const TRACKING_STEPS: OrderStatus[] = [
  "Pending",
  "Confirm",
  "Processing",
  "Ready for Delivery",
  "Out for Delivery",
  "Delivered",
];

export default function CustomerOrdersPage() {
  const { user } = useAuth();
  const { orders, updateOrderStatus } = useStoreData();

  const myOrders = useMemo(
    () => orders.filter((o) => o.customerId === user?.id),
    [orders, user?.id]
  );

  const handleCancelOrder = (orderId: string, orderNumber: string) => {
    updateOrderStatus(orderId, "Cancel");
    toast.message(`Cancelled order ${orderNumber}`);
  };

  return (
    <DashboardShell
      allowedRole="customer"
      title="My Orders"
      subtitle="Monitor live delivery progress and manage active grocery orders"
    >
      {myOrders.length === 0 ? (
        <EmptyState
          variant="orders"
          title="You have not placed any orders yet"
          description="Explore neighborhood stores and place your first order for chilled express delivery."
          actionLabel="Explore Marketplace"
          actionHref="/shop"
        />
      ) : (
        <div className="space-y-5">
          {myOrders.map((order) => {
            const stepIdx = TRACKING_STEPS.indexOf(order.orderStatus);
            const isCancelled = order.orderStatus === "Cancel";
            const canCancel =
              order.orderStatus === "Pending" || order.orderStatus === "Confirm";

            return (
              <div
                key={order.id}
                className="rounded-[2rem] bg-[#EEF2EC] p-6 sm:p-7 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-mono-tabular font-semibold text-[#19221B]">
                        {order.orderNumber}
                      </span>
                      <span className="text-[#59665B]">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                      <span className="text-[#59665B]">
                        {order.storeName}
                      </span>
                    </div>
                    <p className="text-xs text-[#374439] mt-2">
                      {order.items
                        .map((i) => `${i.quantity}× ${i.name}`)
                        .join(" · ")}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-mono-tabular text-lg font-semibold text-[#19221B]">
                        {formatCurrency(order.totalAmount)}
                      </p>
                      <p className="text-[11px] font-semibold text-[#59665B]">
                        {order.paymentStatus} · {order.paymentMethod}
                      </p>
                    </div>

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCancelOrder(order.id, order.orderNumber)
                        }
                        className="px-4 py-2 rounded-full bg-[#FFFFFF] hover:bg-[#F7EFEF] text-xs font-bold text-[#8C4742] transition-colors cursor-pointer"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>

                {/* Calm Delivery Stepper */}
                {isCancelled ? (
                  <div className="rounded-2xl bg-[#F7EFEF] px-4 py-3 text-xs font-semibold text-[#8C4742]">
                    Order Status: Cancelled
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#FFFFFF] p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1E2F20]">
                        Status: {order.orderStatus}
                      </span>
                      <span className="text-[#59665B]">
                        {order.deliveryInfo.deliverySlot || "Express Delivery"}
                      </span>
                    </div>
                    <div className="grid grid-cols-6 gap-1.5">
                      {TRACKING_STEPS.map((step, i) => (
                        <div
                          key={step}
                          title={step}
                          className={`h-1.5 rounded-full transition-colors ${
                            i <= stepIdx ? "bg-[#1E2F20]" : "bg-[#DCE3DA]"
                          }`}
                        />
                      ))}
                    </div>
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
