"use client";

import React from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Store } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";

export default function AdminManagersPage() {
  const { users, stores, toggleManagerStatus } = useAuth();
  const { products } = useStoreData();

  const managers = users.filter((u) => u.role === "manager");

  const handleToggle = (id: string, name: string, currentActive: boolean) => {
    toggleManagerStatus(id);
    toast.success(
      currentActive
        ? `Deactivated ${name}'s store account`
        : `Activated ${name}'s store account`
    );
  };

  return (
    <DashboardShell
      allowedRole="admin"
      title="Manage Store Managers"
      subtitle="Activate or deactivate registered grocery store partners"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {managers.map((mgr) => {
          const store = stores.find((s) => s.id === mgr.storeId);
          const itemCount = products.filter((p) => p.storeId === mgr.storeId).length;

          return (
            <div
              key={mgr.id}
              className="rounded-[24px] bg-card p-6 flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden bg-bg shrink-0">
                    <Image
                      src={mgr.photoUrl}
                      alt={mgr.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-ink truncate">
                      {mgr.name}
                    </h3>
                    <p className="text-xs text-mute truncate">{mgr.email}</p>
                  </div>
                </div>

                <span
                  className={`flex items-center gap-1.5 text-xs font-bold shrink-0 ${
                    mgr.isActive ? "text-lime" : "text-[#f0707a]"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      mgr.isActive ? "bg-lime" : "bg-[#f0707a]"
                    }`}
                  />
                  {mgr.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="rounded-2xl bg-bg p-4 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Store size={15} className="text-lime shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-ink truncate">
                      {mgr.storeName || store?.name || "Assigned Market"}
                    </p>
                    <p className="text-[11px] text-mute">
                      {store?.location || "Dhaka Metro"}
                    </p>
                  </div>
                </div>
                <span className="font-mono-tabular font-bold text-ink shrink-0">
                  {itemCount} items
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleToggle(mgr.id, mgr.name, mgr.isActive)}
                className={`w-full py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  mgr.isActive
                    ? "bg-bg hover:bg-[#f0707a]/20 text-[#f0707a]"
                    : "bg-green hover:bg-green-dark text-white"
                }`}
              >
                {mgr.isActive ? "Deactivate Manager" : "Activate Manager"}
              </button>
            </div>
          );
        })}
      </div>
    </DashboardShell>
  );
}
