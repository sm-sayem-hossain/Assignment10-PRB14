"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default function ManagerProfilePage() {
  return (
    <DashboardShell
      allowedRole="manager"
      title="Manager Profile"
      subtitle="Update your personal details and partner store name"
    >
      <ProfileEditor />
    </DashboardShell>
  );
}
