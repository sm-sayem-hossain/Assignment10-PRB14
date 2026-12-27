"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { ArrowRight, Eye, EyeOff, Lock, Mail, X } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GoogleMark } from "@/components/shared/Illustrations";
import { sendPasswordResetEmail } from "firebase/auth";
import { useAuth } from "@/context/AuthContext";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect");
  const { login, loginWithGoogle, getDashboardPath } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const res = await login(email, password);
    setSubmitting(false);

    if (!res.ok || !res.user) {
      toast.error(res.error || "Unable to sign in with those credentials.");
      return;
    }

    toast.success(`Welcome back, ${res.user.name}`);
    const fallbackRoute =
      res.user.role === "customer" ? "/shop" : getDashboardPath(res.user.role);
    router.push(redirectTarget || fallbackRoute);
  };

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    const res = await loginWithGoogle("customer");
    setSubmitting(false);

    if (res.ok && res.user) {
      toast.success(`Signed in with Google as ${res.user.name}`);
      const fallbackRoute =
        res.user.role === "customer" ? "/shop" : getDashboardPath(res.user.role);
      router.push(redirectTarget || fallbackRoute);
    } else {
      toast.error(res.error || "Google sign-in failed.");
    }
  };

  const handleQuickFill = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("Password1");
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = resetEmail.trim();
    if (!trimmed) return;
    if (!isFirebaseConfigured()) {
      toast.error("Password reset service is not configured.");
      return;
    }
    try {
      await sendPasswordResetEmail(getFirebaseAuth(), trimmed);
      toast.success(`Password reset link sent to ${trimmed}`);
      setResetEmail("");
      setForgotOpen(false);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/invalid-email") {
        toast.error("Please enter a valid email address.");
      } else {
        toast.error("Could not send password reset email. Please try again.");
      }
    }
  };

  return (
    <div className="w-full max-w-[1100px] mx-auto px-5 md:px-10 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left Editorial Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-5 space-y-6"
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#132A17] block mb-2.5">
              Member Access
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[#0D110D] leading-[1.06]">
              Welcome back to the market
            </h1>
            <p className="text-sm text-[#646B64] leading-relaxed mt-3">
              Sign in to inspect product provenance, manage your neighborhood store, or track live cold-chain deliveries.
            </p>
          </div>

          {redirectTarget && (
            <div className="rounded-2xl bg-[#F2F3EF] p-4 text-xs text-[#132A17] font-medium">
              Sign in to continue directly to your requested product or checkout page.
            </div>
          )}

          {/* Subtle Demo Account Access */}
          <div className="rounded-3xl bg-[#FFFFFF] p-5 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#646B64] block">
              Quick Role Fill (Preview)
            </span>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Customer", email: "customer@greenbasket.com" },
                { label: "Store Manager", email: "manager@greenbasket.com" },
                { label: "Admin", email: "admin@greenbasket.com" },
              ].map((demo) => (
                <button
                  key={demo.label}
                  type="button"
                  onClick={() => handleQuickFill(demo.email)}
                  className="px-3.5 py-1.5 rounded-full bg-[#FFFFFF] hover:bg-[#0D110D] hover:text-[#FFFFFF] text-xs font-semibold text-[#0D110D] transition-colors cursor-pointer"
                >
                  {demo.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#646B64]">
              Clicking a role fills email & password automatically so you can test each dashboard.
            </p>
          </div>
        </motion.div>

        {/* Right Form Surface (100% Borderless) */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="lg:col-span-7 rounded-[2.2rem] bg-[#FFFFFF] p-6 sm:p-10 shadow-[0_24px_60px_-24px_rgba(20,25,21,0.14)]"
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="text-xs font-bold uppercase tracking-[0.16em] text-[#646B64] block mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#646B64]"
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl bg-[#FFFFFF] focus:bg-[#FFFFFF] pl-11 pr-4 py-3.5 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="login-password"
                  className="text-xs font-bold uppercase tracking-[0.16em] text-[#646B64]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-xs font-semibold text-[#132A17] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#646B64]"
                />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-2xl bg-[#FFFFFF] focus:bg-[#FFFFFF] pl-11 pr-11 py-3.5 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#646B64] hover:text-[#0D110D] cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#0D110D] hover:bg-[#132A17] disabled:opacity-50 text-[#FFFFFF] py-4 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <span>{submitting ? "Signing In..." : "Sign In to GreenBasket"}</span>
              <ArrowRight size={15} />
            </button>
          </form>

          <div className="my-6 flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#646B64]">
            <span className="flex-1 h-px bg-[#E6E8E3]" />
            <span>Or continue with</span>
            <span className="flex-1 h-px bg-[#E6E8E3]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-3 bg-[#FFFFFF] hover:bg-[#FFFFFF] text-[#0D110D] py-3.5 rounded-full text-xs font-bold transition-colors shadow-[0_8px_20px_-14px_rgba(20,25,21,0.2)] cursor-pointer"
          >
            <GoogleMark className="w-4 h-4" />
            <span>Continue with Google</span>
          </button>

          <p className="text-center text-xs text-[#646B64] mt-6">
            New to GreenBasket?{" "}
            <Link
              href="/register"
              className="font-bold text-[#0D110D] hover:text-[#132A17] underline underline-offset-4"
            >
              Create an account
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {forgotOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setForgotOpen(false)}
              className="fixed inset-0 bg-[#0D110D]/45 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="relative z-10 w-full max-w-md rounded-[2rem] bg-[#FFFFFF] p-7 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#0D110D]">
                  Reset Password
                </h2>
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#FFFFFF] flex items-center justify-center cursor-pointer"
                  aria-label="Close modal"
                >
                  <X size={15} />
                </button>
              </div>
              <p className="text-xs text-[#646B64] leading-relaxed mb-5">
                Enter your registered email address and we will send a secure password recovery link.
              </p>
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl bg-[#FFFFFF] px-4 py-3 text-sm text-[#0D110D] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#132A17] text-[#FFFFFF] text-xs font-bold uppercase tracking-wider hover:bg-[#0D110D] transition-colors cursor-pointer"
                >
                  Send Recovery Link
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F5] text-[#0D110D]">
      <Navbar />
      <main className="flex-1 flex items-center">
        <Suspense fallback={<div className="w-full py-20 text-center text-xs text-[#646B64]">Loading sign-in...</div>}>
          <LoginFormContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
