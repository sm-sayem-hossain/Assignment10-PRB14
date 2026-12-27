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
  Search,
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

export function Navbar({
  onFilterClick,
  showAfterScroll = false,
}: {
  onFilterClick?: () => void;
  showAfterScroll?: boolean;
}) {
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
    const onScroll = () =>
      setIsScrolled(window.scrollY > (showAfterScroll ? 420 : 20));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [showAfterScroll]);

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
      {/* Full-screen subtle blurred backdrop when Mega Menu opens */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 w-screen h-screen bg-[#141915]/30 backdrop-blur-md z-40"
            onClick={() => setMegaOpen(false)}
          />
        )}
      </AnimatePresence>

      <div
        className={`w-full transition-all duration-300 ${
          showAfterScroll
            ? `fixed top-0 left-0 right-0 z-50 ${
                isScrolled
                  ? "translate-y-0 opacity-100 pointer-events-auto bg-[#FFFFFF]/95 backdrop-blur-md shadow-[0_8px_28px_-16px_rgba(20,26,21,0.18)]"
                  : "-translate-y-full opacity-0 pointer-events-none"
              }`
            : `sticky top-0 z-50 ${
                megaOpen
                  ? "bg-[#FFFFFF]"
                  : isScrolled
                  ? "bg-[#FFFFFF]/92 backdrop-blur-md"
                  : "bg-[#FFFFFF]/90 backdrop-blur-xs"
              }`
        }`}
        onMouseLeave={() => setMegaOpen(false)}
      >
        <header
          className={`w-full max-w-[1400px] mx-auto px-5 md:px-12 flex items-center justify-between transition-all duration-300 ease-out relative ${
            isScrolled ? "py-2" : "py-4 sm:py-5"
          }`}
        >
          {/* Brand Logo */}
          <Link
            href="/"
            className={`flex items-center gap-2.5 group transition-transform duration-300 ${
              isScrolled ? "scale-[0.92] origin-left" : "scale-100"
            }`}
          >
            <GreenBasketLogoMark className="w-8 h-8 transition-transform duration-300 group-hover:scale-105" />
            <div className="flex flex-col leading-none">
              <span className="text-lg sm:text-xl font-extrabold tracking-tight text-[#141915]">
                GreenBasket
              </span>
              <span className="text-[9px] uppercase tracking-[0.22em] text-[#5E665F] font-semibold hidden sm:block mt-0.5">
                Smart Grocery Market
              </span>
            </div>
          </Link>

          {/* Center Navigation Links (Desktop) */}
          <nav
            className={`hidden md:flex items-center gap-7 font-semibold tracking-wider uppercase transition-all duration-300 ${
              isScrolled ? "text-[11px]" : "text-xs"
            }`}
          >
            <Link
              href="/"
              onMouseEnter={() => setMegaOpen(false)}
              className={`py-1.5 transition-colors ${
                pathname === "/"
                  ? "text-[#141915] font-extrabold"
                  : "text-[#5E665F] hover:text-[#141915]"
              }`}
            >
              Home
            </Link>

            <div
              className="relative py-1.5"
              onMouseEnter={() => setMegaOpen(true)}
            >
              <Link
                href="/shop"
                className={`flex items-center gap-1 transition-colors ${
                  megaOpen || isShopPage
                    ? "text-[#141915] font-extrabold"
                    : "text-[#5E665F] hover:text-[#141915]"
                }`}
              >
                <span>Shop</span>
                <ChevronDown
                  size={12}
                  className={`transition-transform duration-300 ${
                    megaOpen ? "rotate-180" : ""
                  }`}
                />
              </Link>
            </div>

            {isAuthReady && user ? (
              <Link
                href={dashboardHref}
                onMouseEnter={() => setMegaOpen(false)}
                className={`py-1.5 transition-colors ${
                  pathname.startsWith("/dashboard")
                    ? "text-[#244232] font-extrabold"
                    : "text-[#5E665F] hover:text-[#141915]"
                }`}
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onMouseEnter={() => setMegaOpen(false)}
                  className={`py-1.5 transition-colors ${
                    pathname === "/login"
                      ? "text-[#141915] font-extrabold"
                      : "text-[#5E665F] hover:text-[#141915]"
                  }`}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onMouseEnter={() => setMegaOpen(false)}
                  className={`py-1.5 transition-colors ${
                    pathname === "/register"
                      ? "text-[#141915] font-extrabold"
                      : "text-[#5E665F] hover:text-[#141915]"
                  }`}
                >
                  Register
                </Link>
              </>
            )}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Filter Toggle on Shop page */}
            {isShopPage && (
              <button
                type="button"
                onClick={() => {
                  onFilterClick?.();
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("open-shop-filter"));
                  }
                }}
                className="lg:hidden w-9 h-9 rounded-full bg-[#F2F1EC] hover:bg-[#E7ECE8] flex items-center justify-center text-[#141915] transition-colors cursor-pointer"
                aria-label="Open catalog filters"
              >
                <SlidersHorizontal size={15} />
              </button>
            )}

            {/* Quick Search Link */}
            <Link
              href="/shop"
              className="hidden sm:flex w-9 h-9 rounded-full bg-[#F2F1EC] hover:bg-[#E7ECE8] items-center justify-center text-[#141915] transition-colors"
              aria-label="Search groceries"
              title="Search groceries"
            >
              <Search size={15} />
            </Link>

            {/* Wishlist Link */}
            <Link
              href="/wishlist"
              className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                pathname === "/wishlist"
                  ? "bg-[#244232] text-[#FAFAF8]"
                  : "bg-[#F2F1EC] hover:bg-[#E7ECE8] text-[#141915]"
              }`}
              aria-label="Saved wishlist"
              title="Wishlist"
            >
              <Heart
                size={15}
                className={
                  wishlistCount > 0 && pathname !== "/wishlist"
                    ? "fill-[#244232] text-[#244232]"
                    : ""
                }
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#8B6644] text-[#FAFAF8] text-[9px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Pill */}
            <Link
              href="/cart"
              className={`hidden sm:flex items-center gap-2 rounded-full transition-all font-semibold tracking-wide ${
                isScrolled ? "px-3 py-1.5 text-[11px]" : "px-4 py-2 text-xs"
              } ${
                pathname === "/cart"
                  ? "bg-[#1F3323] text-[#FAFAF8]"
                  : "bg-[#18251B] text-[#FAFAF8] hover:bg-[#1F3323]"
              }`}
            >
              <ShoppingBag size={14} />
              <span>Basket</span>
              <span className="font-mono-tabular px-1.5 py-0.5 rounded-full bg-[#FAFAF8]/15 text-[10px]">
                {cartCount}
              </span>
            </Link>

            {/* Authenticated Profile Dropdown */}
            {isAuthReady && user && (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((p) => !p)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-[#F2F1EC] hover:bg-[#E7ECE8] transition-colors cursor-pointer"
                  aria-label="Open profile menu"
                >
                  <div className="relative w-7 h-7 rounded-full overflow-hidden bg-[#244232]/15">
                    <Image
                      src={user.photoUrl}
                      alt={user.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <span className="hidden lg:inline text-xs font-semibold text-[#141915] max-w-[110px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown
                    size={12}
                    className={`text-[#5E665F] transition-transform duration-200 ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 top-full mt-3 w-64 rounded-3xl bg-[#FFFFFF] shadow-[0_24px_60px_-15px_rgba(20,25,21,0.2)] p-2 z-50"
                    >
                      <div className="px-3.5 py-3 rounded-2xl bg-[#F2F1EC]/75 mb-1.5">
                        <p className="text-xs font-bold text-[#141915] truncate">
                          {user.name}
                        </p>
                        <p className="text-[11px] text-[#5E665F] truncate">
                          {user.email}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#244232] font-bold mt-1.5">
                          {roleLabel}
                        </p>
                      </div>

                      <Link
                        href={dashboardHref}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-[#141915] hover:bg-[#F2F1EC] transition-colors"
                      >
                        <LayoutDashboard size={14} className="text-[#244232]" />
                        <span>Dashboard Overview</span>
                      </Link>

                      <Link
                        href={`${dashboardHref}/profile`}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-[#141915] hover:bg-[#F2F1EC] transition-colors"
                      >
                        <UserIcon size={14} className="text-[#5E665F]" />
                        <span>Profile Settings</span>
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-[#8C3B3B] hover:bg-[#F9EDED] transition-colors mt-1 cursor-pointer"
                      >
                        <LogOut size={14} />
                        <span>Sign Out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </header>

        {/* Borderless Apple-Style Mega Menu for Shop */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-full left-0 w-full bg-[#FAFAF8] shadow-[0_28px_60px_-20px_rgba(20,25,21,0.18)] z-50 overflow-hidden"
              onMouseLeave={() => setMegaOpen(false)}
            >
              <div className="w-full max-w-[1400px] mx-auto px-6 md:px-16 pt-8 pb-14">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
                  <div className="md:col-span-5 space-y-3">
                    <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#5E665F] block mb-2">
                      Grocery Aisles
                    </span>
                    <ul className="space-y-2">
                      {SHOP_MEGA_DATA.aisles.map((item) => (
                        <li key={item.name}>
                          <Link
                            href={item.href}
                            onClick={() => setMegaOpen(false)}
                            className="text-xl lg:text-2xl font-extrabold text-[#141915] tracking-tight hover:text-[#244232] transition-colors block"
                          >
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="md:col-span-4 space-y-3 pt-1">
                    <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#5E665F] block mb-3">
                      Partner Grocers
                    </span>
                    <ul className="space-y-3">
                      {SHOP_MEGA_DATA.stores.map((item) => (
                        <li key={item.name}>
                          <Link
                            href={item.href}
                            onClick={() => setMegaOpen(false)}
                            className="text-sm font-semibold text-[#3C433D] hover:text-[#141915] transition-colors flex items-center gap-2"
                          >
                            <Store size={14} className="text-[#244232]" />
                            <span>{item.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="md:col-span-3 space-y-3 pt-1">
                    <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#5E665F] block mb-3">
                      Curated Picks
                    </span>
                    <ul className="space-y-3">
                      {SHOP_MEGA_DATA.curated.map((item) => (
                        <li key={item.name}>
                          <Link
                            href={item.href}
                            onClick={() => setMegaOpen(false)}
                            className="text-sm font-semibold text-[#3C433D] hover:text-[#141915] transition-colors block"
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

      {/* Mobile Slide-Up Market Sheet */}
      <AnimatePresence>
        {mobileSheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#141915]/50 backdrop-blur-sm z-[60] md:hidden"
              onClick={() => setMobileSheetOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-0 left-0 right-0 max-h-[82vh] bg-[#FAFAF8] rounded-t-[2rem] shadow-2xl z-[70] md:hidden flex flex-col overflow-hidden pb-8"
            >
              <div className="w-12 h-1.5 bg-[#DFDDD6] rounded-full mx-auto mt-3 mb-2" />
              <div className="flex items-center justify-between px-6 py-3">
                <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#141915]">
                  Browse Market Aisles
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F2F1EC] flex items-center justify-center text-[#141915]"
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
                      className="flex items-center justify-between py-2.5 text-lg font-extrabold text-[#141915]"
                    >
                      <span>{item.name}</span>
                      <ArrowUpRight size={16} className="text-[#5E665F]" />
                    </Link>
                  ))}
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5E665F] block mb-2">
                    Partner Stores
                  </span>
                  <div className="space-y-2">
                    {SHOP_MEGA_DATA.stores.map((s) => (
                      <Link
                        key={s.name}
                        href={s.href}
                        onClick={() => setMobileSheetOpen(false)}
                        className="block py-1 text-sm font-semibold text-[#3C433D]"
                      >
                        {s.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Frosted Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[#FAFAF8]/85 backdrop-blur-2xl shadow-[0_-10px_30px_rgba(20,25,21,0.08)] px-2 pt-2 pb-3">
        <nav className="grid grid-cols-4 items-center max-w-md mx-auto">
          <Link
            href="/"
            className="flex flex-col items-center gap-1 py-1 text-[10px] font-bold"
          >
            <div
              className={`px-3.5 py-1 rounded-full transition-colors ${
                pathname === "/"
                  ? "bg-[#244232] text-[#FAFAF8]"
                  : "text-[#5E665F]"
              }`}
            >
              <Home size={17} />
            </div>
            <span className={pathname === "/" ? "text-[#141915]" : "text-[#5E665F]"}>
              Home
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileSheetOpen((v) => !v)}
            className="flex flex-col items-center gap-1 py-1 text-[10px] font-bold cursor-pointer"
          >
            <div
              className={`relative px-3.5 py-1 rounded-full transition-colors ${
                isShopPage
                  ? "bg-[#244232] text-[#FAFAF8]"
                  : "text-[#5E665F]"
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
            <span className={isShopPage ? "text-[#141915]" : "text-[#5E665F]"}>
              Shop
            </span>
          </button>

          <Link
            href={user ? dashboardHref : "/login"}
            className="flex flex-col items-center gap-1 py-1 text-[10px] font-bold"
          >
            <div
              className={`px-3.5 py-1 rounded-full transition-colors ${
                pathname.startsWith("/dashboard") || pathname === "/login"
                  ? "bg-[#244232] text-[#FAFAF8]"
                  : "text-[#5E665F]"
              }`}
            >
              {user ? <LayoutDashboard size={17} /> : <UserIcon size={17} />}
            </div>
            <span
              className={
                pathname.startsWith("/dashboard") || pathname === "/login"
                  ? "text-[#141915]"
                  : "text-[#5E665F]"
              }
            >
              {user ? "Dashboard" : "Account"}
            </span>
          </Link>

          <Link
            href="/cart"
            className="flex flex-col items-center gap-1 py-1 text-[10px] font-bold"
          >
            <div
              className={`relative px-3.5 py-1 rounded-full transition-colors ${
                pathname === "/cart"
                  ? "bg-[#244232] text-[#FAFAF8]"
                  : "text-[#5E665F]"
              }`}
            >
              <ShoppingBag size={17} />
              {cartCount > 0 && (
                <span className="absolute -top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#8B6644] text-[#FAFAF8] text-[9px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </div>
            <span className={pathname === "/cart" ? "text-[#141915]" : "text-[#5E665F]"}>
              Basket
            </span>
          </Link>
        </nav>
      </div>
    </>
  );
}
