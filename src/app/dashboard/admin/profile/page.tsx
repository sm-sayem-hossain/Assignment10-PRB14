"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default function AdminProfilePage() {
  return (
    <DashboardShell
      allowedRole="admin"
      title="Admin Profile"
      subtitle="Manage administrator contact details and avatar"
    >
      <ProfileEditor />
    </DashboardShell>
  );
}
