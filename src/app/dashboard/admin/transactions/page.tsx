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
                    ? "bg-[#1E2F20] text-[#FFFFFF]"
                    : "bg-[#F6F7F6] text-[#59665B] hover:text-[#19221B]"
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
          <div className="rounded-[2rem] bg-[#F6F7F6] p-6 sm:p-8 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#59665B]">
                  <th className="pb-4 pr-4">Transaction ID</th>
                  <th className="pb-4 pr-4">Order Number</th>
                  <th className="pb-4 pr-4">Customer</th>
                  <th className="pb-4 pr-4">Method</th>
                  <th className="pb-4 pr-4">Amount</th>
                  <th className="pb-4 pr-4">Date</th>
                  <th className="pb-4">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E5E3]">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#FFFFFF]/60 transition-colors">
                    <td className="py-4 pr-4 font-mono-tabular font-bold text-[#19221B]">
                      {tx.transactionId}
                    </td>
                    <td className="py-4 pr-4 font-mono-tabular text-[#374439]">
                      {tx.orderNumber}
                    </td>
                    <td className="py-4 pr-4 font-semibold">{tx.customerName}</td>
                    <td className="py-4 pr-4 text-[#59665B]">{tx.method}</td>
                    <td className="py-4 pr-4 font-mono-tabular font-semibold">
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="py-4 pr-4 text-[#59665B]">
                      {new Date(tx.timestamp).toLocaleDateString()}
                    </td>
                    <td className="py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 font-bold ${
                          tx.paymentStatus === "Paid"
                            ? "text-[#1E2F20]"
                            : tx.paymentStatus === "Failed"
                            ? "text-[#8C4742]"
                            : "text-[#4E6B50]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            tx.paymentStatus === "Paid"
                              ? "bg-[#1E2F20]"
                              : tx.paymentStatus === "Failed"
                              ? "bg-[#8C4742]"
                              : "bg-[#4E6B50]"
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
