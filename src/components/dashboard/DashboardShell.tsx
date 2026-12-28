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
  Mail,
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
    { label: "Subscribers", href: "/dashboard/admin/subscribers", icon: Mail },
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
      <div className="min-h-screen bg-bg text-ink p-6 md:p-12 max-w-[1440px] mx-auto">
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
          <GreenBasketLogoMark dark className="w-8 h-8" />
          <div>
            <span className="text-base font-semibold tracking-tight text-ink block leading-none">
              GreenBasket
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-lime font-semibold mt-1 block">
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
                    ? "text-white"
                    : "text-mute hover:text-ink hover:bg-bg/70"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`dash-nav-${allowedRole}`}
                    className="absolute inset-0 rounded-2xl bg-green"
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
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-bg hover:bg-green/25 text-xs font-semibold text-ink transition-colors"
        >
          <ArrowLeft size={14} className="text-lime" />
          <span>Back to Storefront</span>
        </Link>

        <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-bg">
          <div className="relative w-9 h-9 rounded-full overflow-hidden bg-green/30 shrink-0">
            <Image
              src={user.photoUrl}
              alt={user.name}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-ink truncate">
              {user.name}
            </p>
            <p className="text-[11px] text-mute truncate">
              {user.storeName || user.email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs font-semibold text-[#f0707a] hover:bg-[#f0707a]/15 transition-colors cursor-pointer"
        >
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg text-ink flex">
      {/* Desktop Sidebar */}
      <aside
        data-lenis-prevent
        className="hidden lg:block w-72 shrink-0 bg-card p-6 sticky top-0 h-screen overflow-y-auto no-scrollbar"
      >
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
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-72 max-w-[85vw] bg-card p-6 h-full overflow-y-auto shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close dashboard navigation"
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-bg text-ink flex items-center justify-center cursor-pointer"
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
        <header className="px-5 sm:px-8 lg:px-10 pt-6 pb-4">
          <div className="rounded-[24px] bg-banner-gradient px-5 sm:px-7 py-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="lg:hidden w-10 h-10 rounded-full bg-card text-ink flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Menu size={18} />
              </button>
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink truncate">
                  {title}
                </h1>
                <p className="text-xs sm:text-sm text-mute truncate mt-0.5">
                  {subtitle}
                </p>
              </div>
            </div>

            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-green hover:bg-green-dark text-white text-xs font-semibold transition-colors shrink-0"
            >
              <span>Public Home</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 px-5 sm:px-8 lg:px-10 py-4 pb-16">
          {children}
        </main>
      </div>
    </div>
  );
}
