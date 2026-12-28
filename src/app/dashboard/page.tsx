"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { DashboardSkeleton } from "@/components/shared/SkeletonLoaders";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { user, isAuthReady, getDashboardPath } = useAuth();

  useEffect(() => {
    if (!isAuthReady) return;
    if (!user) {
      router.replace("/login?redirect=/dashboard");
    } else {
      router.replace(getDashboardPath(user.role));
    }
  }, [isAuthReady, user, router, getDashboardPath]);

  return (
    <div className="min-h-screen bg-bg text-ink p-8 max-w-[1400px] mx-auto">
      <DashboardSkeleton />
    </div>
  );
}
