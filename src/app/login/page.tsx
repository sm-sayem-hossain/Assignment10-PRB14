"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { sendPasswordResetEmail } from "firebase/auth";
import { toast } from "sonner";
import { Eye, EyeOff, X } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { AuthShell } from "@/components/shared/AuthShell";
import {
  GoogleMark,
  GreenBasketLogoMark,
} from "@/components/shared/Illustrations";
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
    <AuthShell
      eyebrow="GreenBasket Market"
      tagline="Fresh harvest delivered straight to your doorstep."
    >
      {/* Brand Mark */}
      <Link href="/" className="flex items-center justify-center gap-2 mb-5 group">
        <GreenBasketLogoMark dark className="w-7 h-7 transition-transform duration-300 group-hover:scale-105" />
        <span className="text-base font-bold tracking-tight text-ink">
          GreenBasket
        </span>
      </Link>

      {/* Centered Heading */}
      <div className="text-center mb-6">
        <h1 className="text-3xl sm:text-[34px] font-bold tracking-tight text-ink leading-[1.08]">
          Welcome
          <br />
          back
        </h1>
        {redirectTarget && (
          <p className="mt-2.5 text-[11px] font-medium text-lime bg-green/25 rounded-xl px-3 py-2">
            Sign in to continue to your requested page.
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <input
          id="login-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="w-full rounded-full bg-bg border border-border-subtle px-5 py-3.5 text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/40 transition-all"
        />

        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-full bg-bg border border-border-subtle pl-5 pr-12 py-3.5 text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/40 transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label="Toggle password visibility"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-mute hover:text-lime cursor-pointer"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div className="flex justify-end pr-1">
          <button
            type="button"
            onClick={() => setForgotOpen(true)}
            className="text-[11px] font-medium text-mute hover:text-lime cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-green hover:bg-green-dark disabled:opacity-55 text-white py-3.5 text-sm font-semibold transition-colors cursor-pointer"
        >
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-5 text-center space-y-3">
        <p className="text-[11px] font-medium text-mute">or sign in with</p>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-bg border border-border-subtle hover:bg-green/20 text-ink py-3 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-55"
        >
          <GoogleMark className="w-4 h-4" />
          <span>Continue with Google</span>
        </button>
      </div>

      <div className="mt-5 pt-4 border-t border-border-subtle text-center space-y-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mute block">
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
              className="px-3 py-1 rounded-full bg-bg hover:bg-green hover:text-white text-[11px] font-semibold text-ink/85 transition-colors cursor-pointer"
            >
              {demo.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-center text-xs text-mute mt-5">
        New to GreenBasket?{" "}
        <Link
          href="/register"
          className="font-semibold text-lime hover:underline underline-offset-4"
        >
          Create account
        </Link>
      </p>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {forgotOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setForgotOpen(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="relative z-10 w-full max-w-md rounded-[26px] bg-card border border-border-subtle p-7 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-ink">
                  Reset Password
                </h2>
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="w-8 h-8 rounded-full bg-bg hover:bg-green/25 text-ink flex items-center justify-center cursor-pointer"
                  aria-label="Close modal"
                >
                  <X size={15} />
                </button>
              </div>
              <p className="text-xs text-mute leading-relaxed mb-5">
                Enter your registered email address and we will send a secure password recovery link via Firebase Auth.
              </p>
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-full bg-bg border border-border-subtle px-5 py-3 text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/40"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-green hover:bg-green-dark text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Send Recovery Link
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      <Navbar />
      <main className="flex-1 flex items-center">
        <Suspense
          fallback={
            <div className="w-full py-20 text-center text-xs text-mute">
              Loading sign-in...
            </div>
          }
        >
          <LoginFormContent />
        </Suspense>
      </main>
    </div>
  );
}
