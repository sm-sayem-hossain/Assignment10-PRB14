"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default function CustomerProfilePage() {
  return (
    <DashboardShell
      allowedRole="customer"
      title="Profile Management"
      subtitle="Update your contact number, avatar, and saved delivery address"
    >
      <ProfileEditor />
    </DashboardShell>
  );
}
