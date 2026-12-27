"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { sendPasswordResetEmail } from "firebase/auth";
import { toast } from "sonner";
import { Eye, EyeOff, X } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  GoogleMark,
  GreenBasketLogoMark,
} from "@/components/shared/Illustrations";
import { LoginIllustration } from "@/components/shared/LoginIllustration";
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
    <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
      {/* Main Split Showcase Frame (#1C2F1C deep forest base + #F9FAF4 ivory form card) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-[2.2rem] sm:rounded-[2.8rem] bg-[#1C2F1C] p-3 sm:p-5 overflow-hidden shadow-[0_32px_80px_-28px_rgba(20,36,20,0.45)]"
      >
        {/* Inner Studio Canvas */}
        <div className="relative rounded-[1.8rem] sm:rounded-[2.2rem] bg-[#E8EDE2] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
          {/* Left Custom Illustration Stage */}
          <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-end overflow-hidden bg-[#1C2F1C]">
            <LoginIllustration className="w-full h-full object-cover" />
            <div className="absolute top-7 left-7 right-7 pointer-events-none">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#1C2F1C]/70">
                GreenBasket Market
              </p>
              <p className="text-lg font-semibold tracking-tight text-[#1C2F1C] mt-1 leading-snug max-w-[260px]">
                Fresh harvest delivered straight to your doorstep.
              </p>
            </div>
          </div>

          {/* Right Floating Whitish Form Card */}
          <div className="lg:col-span-6 bg-[#E8EDE2] lg:bg-[#1C2F1C]/0 relative flex items-center justify-center p-4 sm:p-6 lg:p-8">
            {/* Subtle background continuation on desktop */}
            <div
              aria-hidden
              className="hidden lg:block absolute inset-0 bg-gradient-to-b from-[#DCE5D5] via-[#E8EDE2] to-[#1C2F1C]"
            />

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="relative z-10 w-full max-w-[430px] rounded-[2rem] bg-[#FFFFFF] p-7 sm:p-9 shadow-[0_24px_60px_-24px_rgba(28,47,28,0.22)]"
            >
              {/* Brand Mark */}
              <Link
                href="/"
                className="flex items-center justify-center gap-2 mb-5 group"
              >
                <GreenBasketLogoMark className="w-7 h-7 transition-transform duration-300 group-hover:scale-105" />
                <span className="text-base font-bold tracking-tight text-[#1C2F1C]">
                  GreenBasket
                </span>
              </Link>

              {/* Centered Heading */}
              <div className="text-center mb-6">
                <h1 className="text-3xl sm:text-[34px] font-bold tracking-tight text-[#0D110D] leading-[1.08]">
                  Welcome
                  <br />
                  back
                </h1>
                {redirectTarget && (
                  <p className="mt-2.5 text-[11px] font-medium text-[#1C2F1C] bg-[#F9FAF4] rounded-xl px-3 py-2">
                    Sign in to continue to your requested page.
                  </p>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full rounded-full bg-[#F9FAF4] px-5 py-3.5 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none focus:ring-2 focus:ring-[#1C2F1C]/20 transition-all"
                  />
                </div>

                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full rounded-full bg-[#F9FAF4] pl-5 pr-12 py-3.5 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none focus:ring-2 focus:ring-[#1C2F1C]/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password visibility"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#646B64] hover:text-[#1C2F1C] cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div className="flex justify-end pr-1">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="text-[11px] font-medium text-[#646B64] hover:text-[#1C2F1C] cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-[#1C2F1C] hover:bg-[#142414] disabled:opacity-55 text-[#F9FAF4] py-3.5 text-sm font-semibold transition-colors cursor-pointer"
                >
                  {submitting ? "Signing in..." : "Sign in"}
                </button>
              </form>

              {/* Social Sign-In */}
              <div className="mt-5 text-center space-y-3">
                <p className="text-[11px] font-medium text-[#646B64]">
                  or sign in with
                </p>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#F9FAF4] hover:bg-[#EFF2E9] text-[#0D110D] py-3 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-55"
                >
                  <GoogleMark className="w-4 h-4" />
                  <span>Continue with Google</span>
                </button>
              </div>

              {/* Subtle Quick Role Fill */}
              <div className="mt-5 pt-4 border-t border-[#F0F2EC] text-center space-y-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A817A] block">
                  Demo role fill
                </span>
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  {[
                    { label: "Customer", email: "customer@greenbasket.com" },
                    { label: "Manager", email: "manager@greenbasket.com" },
                    { label: "Admin", email: "admin@greenbasket.com" },
                  ].map((demo) => (
                    <button
                      key={demo.label}
                      type="button"
                      onClick={() => handleQuickFill(demo.email)}
                      className="px-3 py-1 rounded-full bg-[#F9FAF4] hover:bg-[#1C2F1C] hover:text-[#F9FAF4] text-[11px] font-semibold text-[#3F463F] transition-colors cursor-pointer"
                    >
                      {demo.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom Switch Link */}
              <p className="text-center text-xs text-[#646B64] mt-5">
                New to GreenBasket?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[#1C2F1C] hover:underline underline-offset-4"
                >
                  Create account
                </Link>
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {forgotOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setForgotOpen(false)}
              className="fixed inset-0 bg-[#142414]/55 backdrop-blur-sm"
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
                  className="w-8 h-8 rounded-full bg-[#F9FAF4] hover:bg-[#EFF2E9] flex items-center justify-center cursor-pointer"
                  aria-label="Close modal"
                >
                  <X size={15} />
                </button>
              </div>
              <p className="text-xs text-[#646B64] leading-relaxed mb-5">
                Enter your registered email address and we will send a secure password recovery link via Firebase Auth.
              </p>
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-full bg-[#F9FAF4] px-5 py-3 text-sm text-[#0D110D] focus:outline-none focus:ring-2 focus:ring-[#1C2F1C]/20"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#1C2F1C] text-[#F9FAF4] text-xs font-semibold uppercase tracking-wider hover:bg-[#142414] transition-colors cursor-pointer"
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
    <div className="min-h-screen flex flex-col bg-[#F9FAF4] text-[#0D110D]">
      <Navbar />
      <main className="flex-1 flex items-center">
        <Suspense
          fallback={
            <div className="w-full py-20 text-center text-xs text-[#646B64]">
              Loading sign-in...
            </div>
          }
        >
          <LoginFormContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
