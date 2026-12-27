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
                    ? "bg-[#244232] text-[#FAFAF8]"
                    : "bg-[#F2F1EC] text-[#5E665F] hover:text-[#141915]"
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
          <div className="rounded-[2rem] bg-[#F2F1EC] p-6 sm:p-8 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#5E665F]">
                  <th className="pb-4 pr-4">Transaction ID</th>
                  <th className="pb-4 pr-4">Order Number</th>
                  <th className="pb-4 pr-4">Customer</th>
                  <th className="pb-4 pr-4">Method</th>
                  <th className="pb-4 pr-4">Amount</th>
                  <th className="pb-4 pr-4">Date</th>
                  <th className="pb-4">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DA]">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#FAFAF8]/60 transition-colors">
                    <td className="py-4 pr-4 font-mono-tabular font-bold text-[#141915]">
                      {tx.transactionId}
                    </td>
                    <td className="py-4 pr-4 font-mono-tabular text-[#3C433D]">
                      {tx.orderNumber}
                    </td>
                    <td className="py-4 pr-4 font-semibold">{tx.customerName}</td>
                    <td className="py-4 pr-4 text-[#5E665F]">{tx.method}</td>
                    <td className="py-4 pr-4 font-mono-tabular font-extrabold">
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="py-4 pr-4 text-[#5E665F]">
                      {new Date(tx.timestamp).toLocaleDateString()}
                    </td>
                    <td className="py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 font-bold ${
                          tx.paymentStatus === "Paid"
                            ? "text-[#244232]"
                            : tx.paymentStatus === "Failed"
                            ? "text-[#8C3B3B]"
                            : "text-[#8B6644]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            tx.paymentStatus === "Paid"
                              ? "bg-[#244232]"
                              : tx.paymentStatus === "Failed"
                              ? "bg-[#8C3B3B]"
                              : "bg-[#8B6644]"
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
