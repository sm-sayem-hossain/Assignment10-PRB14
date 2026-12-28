"use client";

import React, { useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency } from "@/lib/utils";
import type { PaymentStatus } from "@/types";

const STATUS_FILTERS: ("All" | PaymentStatus)[] = [
  "All",
  "Paid",
  "Unpaid",
  "Failed",
  "Refunded",
];

export default function AdminTransactionsPage() {
  const { transactions } = useStoreData();
  const [statusFilter, setStatusFilter] = useState<"All" | PaymentStatus>("All");

  const filtered = useMemo(() => {
    if (statusFilter === "All") return transactions;
    return transactions.filter((t) => t.paymentStatus === statusFilter);
  }, [transactions, statusFilter]);

  return (
    <DashboardShell
      allowedRole="admin"
      title="Manage Transactions"
      subtitle="Audit all payment records across SSLCommerz, Stripe, and Cash on Delivery"
    >
      <div className="space-y-6">
        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? "bg-green text-white"
                    : "bg-card text-mute hover:text-ink"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            variant="transactions"
            title={`No ${statusFilter.toLowerCase()} transactions`}
            description="No payment records currently match the selected filter."
            actionLabel="Show All Transactions"
            onAction={() => setStatusFilter("All")}
          />
        ) : (
          <div className="rounded-[24px] bg-card p-6 sm:p-8 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] font-bold uppercase tracking-[0.18em] text-mute">
                  <th className="pb-4 pl-4 pr-3">Transaction ID</th>
                  <th className="pb-4 px-3">Order Number</th>
                  <th className="pb-4 px-3">Customer</th>
                  <th className="pb-4 px-3">Method</th>
                  <th className="pb-4 px-3">Amount</th>
                  <th className="pb-4 px-3">Date</th>
                  <th className="pb-4 pl-3 pr-4">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/60">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-green/15 transition-colors">
                    <td className="py-4 pl-4 pr-3 font-mono-tabular font-bold text-ink first:rounded-l-2xl">
                      {tx.transactionId}
                    </td>
                    <td className="py-4 px-3 font-mono-tabular text-ink/80">
                      {tx.orderNumber}
                    </td>
                    <td className="py-4 px-3 font-semibold text-ink">{tx.customerName}</td>
                    <td className="py-4 px-3 text-mute">{tx.method}</td>
                    <td className="py-4 px-3 font-mono-tabular font-semibold text-ink">
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="py-4 px-3 text-mute">
                      {new Date(tx.timestamp).toLocaleDateString()}
                    </td>
                    <td className="py-4 pl-3 pr-4 last:rounded-r-2xl">
                      <span
                        className={`inline-flex items-center gap-1.5 font-bold ${
                          tx.paymentStatus === "Paid"
                            ? "text-lime"
                            : tx.paymentStatus === "Failed"
                            ? "text-[#f0707a]"
                            : "text-[#f2b632]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            tx.paymentStatus === "Paid"
                              ? "bg-lime"
                              : tx.paymentStatus === "Failed"
                              ? "bg-[#f0707a]"
                              : "bg-[#f2b632]"
                          }`}
                        />
                        {tx.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
