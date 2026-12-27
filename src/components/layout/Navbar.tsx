"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  SlidersHorizontal,
  Store,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { GreenBasketLogoMark } from "@/components/shared/Illustrations";

const SHOP_MEGA_DATA = {
  aisles: [
    { name: "Explore All Groceries", href: "/shop" },
    { name: "Fresh Produce", href: "/shop?category=Fresh+Produce" },
    { name: "Dairy & Eggs", href: "/shop?category=Dairy+%26+Eggs" },
    { name: "Bakery & Grains", href: "/shop?category=Bakery+%26+Grains" },
    { name: "Meat & Seafood", href: "/shop?category=Meat+%26+Seafood" },
    { name: "Pantry Essentials", href: "/shop?category=Pantry+Essentials" },
    { name: "Beverages & Tea", href: "/shop?category=Beverages" },
  ],
  stores: [
    { name: "GreenValley Harvest", href: "/shop?store=store-1" },
    { name: "Artisan Pantry Studio", href: "/shop?store=store-2" },
    { name: "Coastal Fresh & Dairy", href: "/shop?store=store-3" },
    { name: "Dhaka Hearth Bakery", href: "/shop?store=store-4" },
  ],
  curated: [
    { name: "Seasonal Harvest Offers", href: "/#offers" },
    { name: "45-Minute Express Items", href: "/shop?sort=rating" },
    { name: "Farm-to-Door Cold Chain", href: "/#freshness-craft" },
    { name: "Saved Wishlist", href: "/wishlist" },
  ],
};

export function Navbar({ onFilterClick }: { onFilterClick?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthReady, logout, getDashboardPath } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  const [isScrolled, setIsScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    if (profileOpen) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [profileOpen]);

  const dashboardHref = getDashboardPath();
  const isShopPage = pathname.startsWith("/shop");

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    router.push("/");
  };

  const roleLabel =
    user?.role === "admin"
      ? "Administrator"
      : user?.role === "manager"
      ? "Store Manager"
      : "Customer";

  return (
    <>
      {/* Backdrop overlay when Mega Menu opens */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 w-screen h-screen bg-[#0D110D]/25 backdrop-blur-sm z-40"
            onClick={() => setMegaOpen(false)}
          />
        )}
      </AnimatePresence>

      <div
        className={`sticky top-0 z-50 w-full transition-all duration-300 border-b ${
          megaOpen
            ? "bg-[#F8F9F5] border-[#E6E8E3]"
            : isScrolled
            ? "bg-[#F8F9F5]/95 backdrop-blur-md border-[#E6E8E3]"
            : "bg-[#F8F9F5] border-[#E6E8E3]"
        }`}
        onMouseLeave={() => setMegaOpen(false)}
      >
        <header className="w-full max-w-[1320px] mx-auto px-5 md:px-10 h-[72px] grid grid-cols-3 items-center relative">
          {/* Left: Minimal Menu + Links */}
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setMegaOpen((v) => !v)}
              className="hidden md:inline-flex items-center gap-2 text-xs font-medium text-[#0D110D] hover:opacity-65 transition-opacity cursor-pointer"
              aria-label="Toggle Menu"
            >
              <Menu size={16} strokeWidth={1.8} />
              <span>Menu</span>
            </button>

            <nav className="hidden lg:flex items-center gap-5 text-xs font-medium">
              <Link
                href="/"
                className={
                  pathname === "/"
                    ? "text-[#0D110D] font-semibold"
                    : "text-[#646B64] hover:text-[#0D110D] transition-colors"
                }
              >
                Home
              </Link>
              <Link
                href="/shop"
                onMouseEnter={() => setMegaOpen(true)}
                className={
                  isShopPage
                    ? "text-[#0D110D] font-semibold"
                    : "text-[#646B64] hover:text-[#0D110D] transition-colors"
                }
              >
                Shop
              </Link>
              {isAuthReady && user && (
                <Link
                  href={dashboardHref}
                  className={
                    pathname.startsWith("/dashboard")
                      ? "text-[#132A17] font-semibold"
                      : "text-[#646B64] hover:text-[#0D110D] transition-colors"
                  }
                >
                  Dashboard
                </Link>
              )}
            </nav>

            {/* Mobile Filter Button on Shop */}
            {isShopPage && (
              <button
                type="button"
                onClick={() => {
                  onFilterClick?.();
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("open-shop-filter"));
                  }
                }}
                className="lg:hidden w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#0D110D] shadow-xs cursor-pointer"
                aria-label="Open catalog filters"
              >
                <SlidersHorizontal size={15} />
              </button>
            )}
          </div>

          {/* Center: Clean Brand Logo & Wordmark */}
          <div className="flex justify-center">
            <Link href="/" className="flex items-center gap-2 group">
              <GreenBasketLogoMark className="w-7 h-7 transition-transform duration-300 group-hover:scale-105" />
              <span className="text-base sm:text-lg font-semibold tracking-tight text-[#0D110D]">
                GreenBasket
              </span>
            </Link>
          </div>

          {/* Right: Icons + Primary Dark Pill CTA */}
          <div className="flex items-center justify-end gap-2 sm:gap-3">
            <Link
              href="/wishlist"
              className="relative hidden sm:flex w-9 h-9 rounded-full items-center justify-center text-[#0D110D] hover:bg-white transition-colors"
              aria-label="Wishlist"
            >
              <Heart
                size={16}
                className={wishlistCount > 0 ? "fill-[#132A17] text-[#132A17]" : ""}
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#132A17] text-white text-[9px] font-semibold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              className="relative flex w-9 h-9 rounded-full items-center justify-center text-[#0D110D] hover:bg-white transition-colors"
              aria-label="Shopping Basket"
            >
              <ShoppingBag size={16} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#132A17] text-white text-[9px] font-semibold flex items-center justify-center font-mono-tabular">
                  {cartCount}
                </span>
              )}
            </Link>

            {isAuthReady && user ? (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((p) => !p)}
                  className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-[#0D110D] text-white text-xs font-medium cursor-pointer hover:bg-[#132A17] transition-colors"
                  aria-label="Profile menu"
                >
                  <div className="relative w-6 h-6 rounded-full overflow-hidden bg-white/15">
                    <Image
                      src={user.photoUrl}
                      alt={user.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <span className="hidden sm:inline max-w-[90px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown
                    size={12}
                    className={`transition-transform ${profileOpen ? "rotate-180" : ""}`}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 top-full mt-3 w-60 rounded-2xl bg-white shadow-[0_20px_50px_-15px_rgba(13,17,13,0.18)] p-2 z-50"
                    >
                      <div className="px-3 py-2.5 rounded-xl bg-[#F8F9F5] mb-1">
                        <p className="text-xs font-semibold text-[#0D110D] truncate">
                          {user.name}
                        </p>
                        <p className="text-[11px] text-[#646B64] truncate">
                          {user.email}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#132A17] font-semibold mt-1">
                          {roleLabel}
                        </p>
                      </div>
                      <Link
                        href={dashboardHref}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#0D110D] hover:bg-[#F8F9F5]"
                      >
                        <LayoutDashboard size={14} className="text-[#132A17]" />
                        <span>Dashboard</span>
                      </Link>
                      <Link
                        href={`${dashboardHref}/profile`}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#0D110D] hover:bg-[#F8F9F5]"
                      >
                        <UserIcon size={14} className="text-[#646B64]" />
                        <span>Profile</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#8C4742] hover:bg-[#F7EFEF] mt-1 cursor-pointer"
                      >
                        <LogOut size={14} />
                        <span>Sign out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/register"
                  className="hidden md:inline-block text-xs font-medium text-[#646B64] hover:text-[#0D110D] px-2 transition-colors"
                >
                  Register
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-xl bg-[#0D110D] hover:bg-[#132A17] text-white px-4 sm:px-5 py-2 text-xs font-medium transition-colors"
                >
                  Sign in
                </Link>
              </div>
            )}
          </div>
        </header>

        {/* Clean Full-Width Mega Menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-full left-0 w-full bg-[#F8F9F5] shadow-[0_24px_50px_-20px_rgba(13,17,13,0.16)] z-50"
              onMouseLeave={() => setMegaOpen(false)}
            >
              <div className="w-full max-w-[1320px] mx-auto px-6 md:px-12 pt-8 pb-12">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                  <div className="md:col-span-5 space-y-2.5">
                    <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#646B64] block mb-2">
                      Grocery Aisles
                    </span>
                    <ul className="space-y-1.5">
                      {SHOP_MEGA_DATA.aisles.map((item) => (
                        <li key={item.name}>
                          <Link
                            href={item.href}
                            onClick={() => setMegaOpen(false)}
                            className="text-xl lg:text-2xl font-medium text-[#0D110D] hover:text-[#132A17] transition-colors block"
                          >
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="md:col-span-4 space-y-2.5">
                    <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#646B64] block mb-2">
                      Partner Stores
                    </span>
                    <ul className="space-y-2.5">
                      {SHOP_MEGA_DATA.stores.map((item) => (
                        <li key={item.name}>
                          <Link
                            href={item.href}
                            onClick={() => setMegaOpen(false)}
                            className="text-sm text-[#0D110D] hover:text-[#132A17] flex items-center gap-2 transition-colors"
                          >
                            <Store size={14} className="text-[#132A17]" />
                            <span>{item.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="md:col-span-3 space-y-2.5">
                    <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#646B64] block mb-2">
                      Quick Access
                    </span>
                    <ul className="space-y-2.5">
                      {SHOP_MEGA_DATA.curated.map((item) => (
                        <li key={item.name}>
                          <Link
                            href={item.href}
                            onClick={() => setMegaOpen(false)}
                            className="text-sm text-[#0D110D] hover:text-[#132A17] block transition-colors"
                          >
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Slide-Up Sheet */}
      <AnimatePresence>
        {mobileSheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#0D110D]/45 backdrop-blur-sm z-[60] md:hidden"
              onClick={() => setMobileSheetOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-0 left-0 right-0 max-h-[82vh] bg-[#F8F9F5] rounded-t-[2rem] shadow-2xl z-[70] md:hidden flex flex-col overflow-hidden pb-8"
            >
              <div className="w-10 h-1 bg-[#D6D9D2] rounded-full mx-auto mt-3 mb-2" />
              <div className="flex items-center justify-between px-6 py-3">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0D110D]">
                  Browse Aisles
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#0D110D]"
                  aria-label="Close drawer"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="overflow-y-auto px-6 py-2 space-y-5">
                <div className="space-y-1">
                  {SHOP_MEGA_DATA.aisles.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileSheetOpen(false)}
                      className="flex items-center justify-between py-2.5 text-lg font-medium text-[#0D110D]"
                    >
                      <span>{item.name}</span>
                      <ArrowUpRight size={16} className="text-[#646B64]" />
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[#F8F9F5]/92 backdrop-blur-xl border-t border-[#E6E8E3] px-2 pt-2 pb-3">
        <nav className="grid grid-cols-4 items-center max-w-md mx-auto">
          <Link
            href="/"
            className="flex flex-col items-center gap-1 py-1 text-[10px] font-medium"
          >
            <div
              className={`px-3.5 py-1 rounded-full transition-colors ${
                pathname === "/"
                  ? "bg-[#132A17] text-white"
                  : "text-[#646B64]"
              }`}
            >
              <Home size={17} />
            </div>
            <span className={pathname === "/" ? "text-[#0D110D]" : "text-[#646B64]"}>
              Home
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileSheetOpen((v) => !v)}
            className="flex flex-col items-center gap-1 py-1 text-[10px] font-medium cursor-pointer"
          >
            <div
              className={`relative px-3.5 py-1 rounded-full transition-colors ${
                isShopPage ? "bg-[#132A17] text-white" : "text-[#646B64]"
              }`}
            >
              <Store size={17} />
              <ChevronUp
                size={9}
                className={`absolute -top-0.5 right-1 transition-transform ${
                  mobileSheetOpen ? "rotate-180" : ""
                }`}
              />
            </div>
            <span className={isShopPage ? "text-[#0D110D]" : "text-[#646B64]"}>
              Shop
            </span>
          </button>

          <Link
            href={user ? dashboardHref : "/login"}
            className="flex flex-col items-center gap-1 py-1 text-[10px] font-medium"
          >
            <div
              className={`px-3.5 py-1 rounded-full transition-colors ${
                pathname.startsWith("/dashboard") || pathname === "/login"
                  ? "bg-[#132A17] text-white"
                  : "text-[#646B64]"
              }`}
            >
              {user ? <LayoutDashboard size={17} /> : <UserIcon size={17} />}
            </div>
            <span
              className={
                pathname.startsWith("/dashboard") || pathname === "/login"
                  ? "text-[#0D110D]"
                  : "text-[#646B64]"
              }
            >
              {user ? "Dashboard" : "Account"}
            </span>
          </Link>

          <Link
            href="/cart"
            className="flex flex-col items-center gap-1 py-1 text-[10px] font-medium"
          >
            <div
              className={`relative px-3.5 py-1 rounded-full transition-colors ${
                pathname === "/cart"
                  ? "bg-[#132A17] text-white"
                  : "text-[#646B64]"
              }`}
            >
              <ShoppingBag size={17} />
              {cartCount > 0 && (
                <span className="absolute -top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#132A17] text-white text-[9px] font-semibold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </div>
            <span className={pathname === "/cart" ? "text-[#0D110D]" : "text-[#646B64]"}>
              Basket
            </span>
          </Link>
        </nav>
      </div>
    </>
  );
}
