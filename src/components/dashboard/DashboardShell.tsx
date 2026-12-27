"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ClipboardList,
  Cpu,
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ShoppingBag,
  Store,
  Tag,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { GreenBasketLogoMark } from "@/components/shared/Illustrations";
import { DashboardSkeleton } from "@/components/shared/SkeletonLoaders";
import type { UserRole } from "@/types";

interface DashNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, DashNavItem[]> = {
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Store Managers", href: "/dashboard/admin/managers", icon: Users },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
    { label: "Coupons", href: "/dashboard/admin/coupons", icon: Tag },
    { label: "AI Providers", href: "/dashboard/admin/ai-settings", icon: Cpu },
    { label: "Admin Profile", href: "/dashboard/admin/profile", icon: UserIcon },
  ],
  manager: [
    { label: "Overview", href: "/dashboard/manager", icon: LayoutDashboard },
    { label: "My Store", href: "/dashboard/manager/store", icon: Store },
    { label: "Add Products", href: "/dashboard/manager/add-product", icon: PlusCircle },
    { label: "Manage Orders", href: "/dashboard/manager/orders", icon: ClipboardList },
    { label: "Manager Profile", href: "/dashboard/manager/profile", icon: UserIcon },
  ],
  customer: [
    { label: "Home", href: "/", icon: Home },
    { label: "Browse Shop", href: "/shop", icon: Store },
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    { label: "My Cart", href: "/dashboard/customer/cart", icon: ShoppingBag },
    { label: "My Orders", href: "/dashboard/customer/orders", icon: Package },
    { label: "Profile Settings", href: "/dashboard/customer/profile", icon: UserIcon },
  ],
};

export function DashboardShell({
  allowedRole,
  title,
  subtitle,
  children,
}: {
  allowedRole: UserRole;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthReady, logout, getDashboardPath } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isAuthReady) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.role !== allowedRole) {
      router.replace(getDashboardPath(user.role));
    }
  }, [isAuthReady, user, allowedRole, pathname, router, getDashboardPath]);

  if (!isAuthReady || !user || user.role !== allowedRole) {
    return (
      <div className="min-h-screen bg-[#F8F9F5] p-6 md:p-12 max-w-[1440px] mx-auto">
        <DashboardSkeleton />
      </div>
    );
  }

  const navItems = NAV_BY_ROLE[allowedRole];

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full justify-between">
      <div>
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 px-2 mb-8">
          <GreenBasketLogoMark className="w-8 h-8" />
          <div>
            <span className="text-base font-semibold tracking-tight text-[#0D110D] block leading-none">
              GreenBasket
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#646B64] font-semibold mt-1 block">
              {allowedRole === "admin"
                ? "Admin Control"
                : allowedRole === "manager"
                ? "Store Console"
                : "Customer Hub"}
            </span>
          </div>
        </Link>

        {/* Nav Links */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isRoot =
              item.href === "/" ||
              item.href === `/dashboard/${allowedRole}` ||
              item.href === "/dashboard/manager";
            const active = isRoot
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`relative flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-colors ${
                  active
                    ? "text-[#FFFFFF]"
                    : "text-[#646B64] hover:text-[#0D110D] hover:bg-[#FFFFFF]/70"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`dash-nav-${allowedRole}`}
                    className="absolute inset-0 rounded-2xl bg-[#132A17]"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  />
                )}
                <Icon size={16} className="relative z-10 shrink-0" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile & Back to Store */}
      <div className="space-y-3 pt-6">
        <Link
          href="/shop"
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FFFFFF] hover:bg-[#F2F3EF] text-xs font-semibold text-[#0D110D] transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Storefront</span>
        </Link>

        <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-[#F8F9F5]">
          <div className="relative w-9 h-9 rounded-full overflow-hidden bg-[#F2F3EF] shrink-0">
            <Image
              src={user.photoUrl}
              alt={user.name}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#0D110D] truncate">
              {user.name}
            </p>
            <p className="text-[11px] text-[#646B64] truncate">
              {user.storeName || user.email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs font-semibold text-[#8C4742] hover:bg-[#F7EFEF] transition-colors cursor-pointer"
        >
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9F5] text-[#0D110D] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 bg-[#FFFFFF] p-6 sticky top-0 h-screen overflow-y-auto">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#0D110D]/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-72 max-w-[85vw] bg-[#FFFFFF] p-6 h-full overflow-y-auto shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close dashboard navigation"
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FFFFFF] flex items-center justify-center"
              >
                <X size={15} />
              </button>
              {renderSidebarBody()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="px-5 sm:px-8 lg:px-10 pt-6 pb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-10 h-10 rounded-full bg-[#FFFFFF] flex items-center justify-center shrink-0"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0D110D] truncate">
                {title}
              </h1>
              <p className="text-xs sm:text-sm text-[#646B64] truncate mt-0.5">
                {subtitle}
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFFFF] hover:bg-[#F2F3EF] text-xs font-semibold text-[#0D110D] transition-colors shrink-0"
          >
            <span>Public Home</span>
          </Link>
        </header>

        <main className="flex-1 px-5 sm:px-8 lg:px-10 py-6 pb-16">
          {children}
        </main>
      </div>
    </div>
  );
}
