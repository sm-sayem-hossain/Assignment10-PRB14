"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Leaf,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { BotanicalWaves } from "@/components/shared/BotanicalWaves";
import { GreenBasketLogoMark } from "@/components/shared/Illustrations";
import { Reveal, RevealText } from "@/components/shared/MotionPrimitives";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export function Footer({ onDarkBase = false }: { onDarkBase?: boolean }) {
  const { stores } = useAuth();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [alreadySub, setAlreadySub] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    try {
      const res = await apiFetch<{
        success?: boolean;
        alreadySubscribed?: boolean;
        message?: string;
      }>("/api/subscribers", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email: trimmed }),
      });

      if (!res.ok) {
        toast.error(res.data.message || "Could not subscribe right now. Please try again.");
        return;
      }

      setAlreadySub(Boolean(res.data.alreadySubscribed));
      setSubscribed(true);
      setEmail("");
      toast.success(
        res.data.alreadySubscribed
          ? "You are already subscribed!"
          : "Subscribed to Harvest Dispatch!"
      );
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="w-full relative mt-16 sm:mt-24">
      {/* 50% Ivory Canvas / 50% Deep Forest Split Overlapping Banner */}
      <div className="relative w-full">
        <div
          className="absolute inset-0 flex flex-col pointer-events-none -bottom-1"
          aria-hidden="true"
        >
          <div
            className={`h-1/2 w-full ${
              onDarkBase ? "bg-green-dark" : "bg-bg"
            }`}
          />
          <div className="h-1/2 w-full bg-green-dark" />
        </div>

        <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="bg-green rounded-[2rem] sm:rounded-[2.5rem] py-12 sm:py-16 md:py-20 px-6 sm:px-12 md:px-16 shadow-[0_24px_60px_-20px_rgba(15,84,52,0.5)] relative overflow-hidden min-h-[360px] flex flex-col justify-between">
            <div className="absolute inset-0 pointer-events-auto z-0 opacity-75">
              <BotanicalWaves dotColor="rgba(255, 255, 255, 0.24)" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10 my-auto">
              <div className="lg:col-span-7">
                <span className="text-[11px] font-medium tracking-[0.22em] uppercase text-lime mb-3 block">
                  Weekly Harvest Dispatch
                </span>
                <RevealText
                  as="h3"
                  text="Join The GreenBasket Pantry Circle"
                  className="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight text-white mb-3.5 leading-tight"
                  paragraph="Receive early seasonal produce drops, weekly meal-prep bundles, and zero-delivery-fee invitations from neighborhood partner grocers."
                  paragraphClassName="text-xs sm:text-sm text-white/75 max-w-xl leading-relaxed"
                  exitOnScroll={false}
                />
              </div>

              <div className="lg:col-span-5">
                {subscribed ? (
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center gap-3 text-white">
                    <CheckCircle2 className="w-6 h-6 text-lime shrink-0" />
                    <div>
                      <div className="text-xs font-semibold">
                        {alreadySub
                          ? "Already Subscribed to Harvest Dispatch"
                          : "Subscribed to Harvest Dispatch"}
                      </div>
                      <div className="text-[11px] text-white/70">
                        Seasonal market notes will arrive every Thursday morning.
                      </div>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="relative">
                    <div className="relative flex items-center bg-green-dark/85 hover:bg-green-dark focus-within:bg-green-dark backdrop-blur-xl rounded-full border border-white/15 transition-all duration-300 overflow-hidden h-14">
                      <div className="pl-5 pr-2 text-white/55 shrink-0">
                        <Mail size={16} />
                      </div>
                      <input
                        type="email"
                        required
                        placeholder="Enter your email address..."
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-full bg-transparent py-0 px-2 text-xs md:text-sm text-white placeholder:text-white/45 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        className="group relative h-full rounded-full p-1 shrink-0 cursor-pointer active:scale-95 transition-transform disabled:opacity-60"
                      >
                        <div className="relative h-full bg-white text-hero-pale-ink px-6 sm:px-7 rounded-full flex items-center justify-center gap-2 text-xs font-semibold tracking-wide hover:bg-lime transition-colors">
                          <span>{submitting ? "Saving..." : "Subscribe"}</span>
                          <ArrowUpRight
                            size={14}
                            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </div>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Four Trust Pillars Inside Banner */}
            <Reveal delay={0.12} exitOnScroll={false}>
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 p-4 sm:p-5 mt-10 rounded-2xl bg-green-dark/65 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <Leaf className="w-5 h-5 text-lime shrink-0" />
                <div>
                  <div className="text-xs font-medium text-white">
                    Farm-Fresh Standard
                  </div>
                  <div className="text-[10px] text-white/60">
                    Harvested within 24 hours
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-lime shrink-0" />
                <div>
                  <div className="text-xs font-medium text-white">
                    45-Minute Cold Chain
                  </div>
                  <div className="text-[10px] text-white/60">
                    Insulated neighborhood dispatch
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <RotateCcw className="w-5 h-5 text-lime shrink-0" />
                <div>
                  <div className="text-xs font-medium text-white">
                    Instant Replacement
                  </div>
                  <div className="text-[10px] text-white/60">
                    No-questions freshness cover
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-lime shrink-0" />
                <div>
                  <div className="text-xs font-medium text-white">
                    Verified Payments
                  </div>
                  <div className="text-[10px] text-white/60">
                    SSLCommerz, Stripe & COD
                  </div>
                </div>
              </div>
            </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Main 5-Column Directory */}
      <div className="w-full bg-green-dark text-white pt-14 sm:pt-16 pb-20 md:pb-10 -mt-px">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10 pb-10 border-b border-white/10">
            {/* Brand Info */}
            <div className="lg:col-span-1 space-y-4">
              <Link href="/" className="flex items-center gap-2.5">
                <GreenBasketLogoMark dark className="w-8 h-8" />
                <span className="text-xl font-semibold tracking-tight text-white">
                  GreenBasket
                </span>
              </Link>
              <p className="text-xs text-white/65 leading-relaxed">
                Connecting neighborhood organic farms, artisan pantries, and local markets directly to modern kitchens.
              </p>
              <div className="space-y-2 pt-2 text-xs text-white/70">
                <div className="flex items-center gap-2">
                  <MapPin size={13} className="text-lime shrink-0" />
                  <span>Road 68, Gulshan 2, Dhaka 1212</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={13} className="text-lime shrink-0" />
                  <span>+880 1700-442211</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={13} className="text-lime shrink-0" />
                  <span>care@greenbasket.com</span>
                </div>
              </div>

              {/* Social Links including New X Logo */}
              <div className="flex items-center gap-2.5 pt-2">
                <a
                  href="#"
                  aria-label="Instagram"
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-lime hover:text-hero-pale-ink transition-colors"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
                <a
                  href="#"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-lime hover:text-hero-pale-ink transition-colors"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
                <a
                  href="#"
                  aria-label="X"
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-lime hover:text-hero-pale-ink transition-colors"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Aisles */}
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white mb-4">
                Aisles
              </h4>
              <ul className="space-y-2.5 text-xs text-white/65">
                <li>
                  <Link href="/shop?category=Fresh+Produce" className="hover:text-white transition-colors">
                    Fresh Produce
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Dairy+%26+Eggs" className="hover:text-white transition-colors">
                    Dairy & Eggs
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Bakery+%26+Grains" className="hover:text-white transition-colors">
                    Bakery & Grains
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Meat+%26+Seafood" className="hover:text-white transition-colors">
                    Meat & Seafood
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Pantry+Essentials" className="hover:text-white transition-colors">
                    Pantry Essentials
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Beverages" className="hover:text-white transition-colors">
                    Organic Beverages
                  </Link>
                </li>
              </ul>
            </div>

            {/* Partner Grocers */}
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white mb-4">
                Partner Grocers
              </h4>
              <ul className="space-y-2.5 text-xs text-white/65">
                {stores
                  .filter((s) => s.isActive)
                  .slice(0, 4)
                  .map((store) => (
                    <li key={store.id}>
                      <Link
                        href={`/shop?store=${encodeURIComponent(store.id)}`}
                        className="hover:text-white transition-colors"
                      >
                        {store.name}
                      </Link>
                    </li>
                  ))}
                <li>
                  <Link href="/register" className="hover:text-white transition-colors">
                    Become a Store Manager
                  </Link>
                </li>
              </ul>
            </div>

            {/* Customer Care */}
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white mb-4">
                Customer Care
              </h4>
              <ul className="space-y-2.5 text-xs text-white/65">
                <li>
                  <Link href="/cart" className="hover:text-white transition-colors">
                    Shopping Basket
                  </Link>
                </li>
                <li>
                  <Link href="/wishlist" className="hover:text-white transition-colors">
                    Saved Wishlist
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/customer/orders" className="hover:text-white transition-colors">
                    Track Your Order
                  </Link>
                </li>
                <li>
                  <Link href="/#freshness-craft" className="hover:text-white transition-colors">
                    Cold-Chain Standards
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white transition-colors">
                    Account Sign In
                  </Link>
                </li>
              </ul>
            </div>

            {/* Delivery Hubs */}
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white mb-4">
                Delivery Hubs
              </h4>
              <div className="space-y-3 text-xs text-white/65">
                <div>
                  <div className="font-medium text-white">Gulshan North Hub</div>
                  <div className="text-[11px] text-white/50">Express 35 min dispatch</div>
                </div>
                <div>
                  <div className="font-medium text-white">Banani Cold Depot</div>
                  <div className="text-[11px] text-white/50">Chilled dairy & artisan goods</div>
                </div>
                <div>
                  <div className="font-medium text-white">Dhanmondi Central</div>
                  <div className="text-[11px] text-white/50">Morning & evening slots</div>
                </div>
                <div>
                  <div className="font-medium text-white">Uttara Harvest Hub</div>
                  <div className="text-[11px] text-white/50">Fresh bakery & produce</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 text-xs text-white/50">
            <span>© 2026 GreenBasket Marketplace. All rights reserved.</span>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href="/#why-greenbasket" className="hover:text-white transition-colors">
                Freshness Guarantee
              </Link>
              <Link href="/shop" className="hover:text-white transition-colors">
                Marketplace Catalogue
              </Link>
              <Link href="/register" className="hover:text-white transition-colors">
                Partner Onboarding
              </Link>
            </div>
          </div>
        </div>

        {/* Faded Architectural Wordmark Watermark */}
        <div
          className="w-full overflow-hidden pt-6 sm:pt-8 pb-0 flex justify-center items-end select-none pointer-events-none"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.75) 35%, rgba(0,0,0,0.18) 78%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.75) 35%, rgba(0,0,0,0.18) 78%, transparent 100%)",
          }}
        >
          <span className="text-[13.5vw] sm:text-[14vw] font-bold tracking-[-0.04em] leading-[0.75] uppercase text-white/[0.06] whitespace-nowrap block text-center">
            GREENBASKET
          </span>
        </div>
      </div>
    </footer>
  );
}
