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
              className="rounded-[2rem] bg-[#EEF2EC] p-6 flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden bg-[#E3E9E1] shrink-0">
                    <Image
                      src={mgr.photoUrl}
                      alt={mgr.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[#19221B] truncate">
                      {mgr.name}
                    </h3>
                    <p className="text-xs text-[#59665B] truncate">{mgr.email}</p>
                  </div>
                </div>

                <span
                  className={`flex items-center gap-1.5 text-xs font-bold shrink-0 ${
                    mgr.isActive ? "text-[#1E2F20]" : "text-[#8C4742]"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      mgr.isActive ? "bg-[#1E2F20]" : "bg-[#8C4742]"
                    }`}
                  />
                  {mgr.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="rounded-2xl bg-[#FFFFFF] p-4 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Store size={15} className="text-[#1E2F20] shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-[#19221B] truncate">
                      {mgr.storeName || store?.name || "Assigned Market"}
                    </p>
                    <p className="text-[11px] text-[#59665B]">
                      {store?.location || "Dhaka Metro"}
                    </p>
                  </div>
                </div>
                <span className="font-mono-tabular font-bold text-[#19221B] shrink-0">
                  {itemCount} items
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleToggle(mgr.id, mgr.name, mgr.isActive)}
                className={`w-full py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  mgr.isActive
                    ? "bg-[#FFFFFF] hover:bg-[#F7EFEF] text-[#8C4742]"
                    : "bg-[#1E2F20] hover:bg-[#19221B] text-[#FFFFFF]"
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
