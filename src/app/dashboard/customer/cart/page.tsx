"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { CartView } from "@/components/cart/CartView";

export default function CustomerCartPage() {
  return (
    <DashboardShell
      allowedRole="customer"
      title="My Shopping Cart"
      subtitle="Adjust item quantities, select a delivery slot, and proceed to checkout"
    >
      <CartView compact />
    </DashboardShell>
  );
}
