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
              className="rounded-[2rem] bg-[#F2F1EC] p-6 flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden bg-[#E5E3DC] shrink-0">
                    <Image
                      src={mgr.photoUrl}
                      alt={mgr.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold text-[#141915] truncate">
                      {mgr.name}
                    </h3>
                    <p className="text-xs text-[#5E665F] truncate">{mgr.email}</p>
                  </div>
                </div>

                <span
                  className={`flex items-center gap-1.5 text-xs font-bold shrink-0 ${
                    mgr.isActive ? "text-[#244232]" : "text-[#8C3B3B]"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      mgr.isActive ? "bg-[#244232]" : "bg-[#8C3B3B]"
                    }`}
                  />
                  {mgr.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="rounded-2xl bg-[#FAFAF8] p-4 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Store size={15} className="text-[#244232] shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-[#141915] truncate">
                      {mgr.storeName || store?.name || "Assigned Market"}
                    </p>
                    <p className="text-[11px] text-[#5E665F]">
                      {store?.location || "Dhaka Metro"}
                    </p>
                  </div>
                </div>
                <span className="font-mono-tabular font-bold text-[#141915] shrink-0">
                  {itemCount} items
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleToggle(mgr.id, mgr.name, mgr.isActive)}
                className={`w-full py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  mgr.isActive
                    ? "bg-[#FAFAF8] hover:bg-[#F9EDED] text-[#8C3B3B]"
                    : "bg-[#244232] hover:bg-[#141915] text-[#FAFAF8]"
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
