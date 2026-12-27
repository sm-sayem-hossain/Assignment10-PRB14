"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ImageIcon,
  Lock,
  Mail,
  Store,
  User as UserIcon,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GoogleMark } from "@/components/shared/Illustrations";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { register, loginWithGoogle, getDashboardPath } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"customer" | "manager">("customer");
  const [storeName, setStoreName] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const passwordChecks = useMemo(
    () => ({
      hasUpper: /[A-Z]/.test(password),
      hasLower: /[a-z]/.test(password),
      hasMinLen: password.length >= 6,
    }),
    [password]
  );

  const isPasswordValid =
    passwordChecks.hasUpper &&
    passwordChecks.hasLower &&
    passwordChecks.hasMinLen;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!isPasswordValid) {
      const msg =
        "Password must include uppercase, lowercase, and at least 6 characters.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (role === "manager" && !storeName.trim()) {
      const msg = "Please enter your store name to register as a Store Manager.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    const res = await register({
      name,
      email,
      photoUrl,
      password,
      role,
      storeName: role === "manager" ? storeName : undefined,
    });
    setSubmitting(false);

    if (!res.ok) {
      const msg = res.error || "Registration failed.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    toast.success("Account created. Please sign in to continue.");
    router.push("/login");
  };

  const handleGoogleRegister = async () => {
    setSubmitting(true);
    const res = await loginWithGoogle(role);
    setSubmitting(false);

    if (res.ok && res.user) {
      toast.success(`Signed in with Google as ${res.user.name}`);
      router.push(
        res.user.role === "customer" ? "/shop" : getDashboardPath(res.user.role)
      );
    } else {
      toast.error(res.error || "Google sign-in failed.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F5] text-[#0D110D]">
      <Navbar />

      <main className="flex-1 w-full max-w-[1140px] mx-auto px-5 md:px-10 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 space-y-6 lg:sticky lg:top-28"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#132A17] block mb-2.5">
                Join GreenBasket
              </span>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[#0D110D] leading-[1.06]">
                Create your market profile
              </h1>
              <p className="text-sm text-[#646B64] leading-relaxed mt-3">
                Shop neighborhood groceries as a household customer or onboard your independent market as a Store Manager.
              </p>
            </div>

            {/* Live Avatar Preview */}
            <div className="rounded-3xl bg-[#FFFFFF] p-5 flex items-center gap-4">
              <div className="relative w-14 h-14 rounded-full overflow-hidden bg-[#F2F3EF] shrink-0 flex items-center justify-center">
                {photoUrl.trim() ? (
                  <Image
                    src={photoUrl.trim()}
                    alt="Profile preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <UserIcon size={22} className="text-[#646B64]" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0D110D] truncate">
                  {name.trim() || "Your Display Name"}
                </p>
                <p className="text-xs text-[#646B64] truncate">
                  {role === "manager"
                    ? `Store Manager · ${storeName.trim() || "Your Market"}`
                    : "Customer Account"}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="lg:col-span-7 rounded-[2.2rem] bg-[#FFFFFF] p-6 sm:p-10 shadow-[0_24px_60px_-24px_rgba(20,25,21,0.14)]"
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Role Selection */}
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#646B64] block mb-2.5">
                  Account Role
                </span>
                <div className="grid grid-cols-2 gap-2.5 bg-[#FFFFFF] p-1.5 rounded-2xl">
                  {[
                    { id: "customer", label: "Normal User" },
                    { id: "manager", label: "Store Manager" },
                  ].map((option) => {
                    const active = role === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() =>
                          setRole(option.id as "customer" | "manager")
                        }
                        className={`relative py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? "text-[#FFFFFF]"
                            : "text-[#646B64] hover:text-[#0D110D]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="register-role-pill"
                            className="absolute inset-0 rounded-xl bg-[#132A17]"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                          />
                        )}
                        <span className="relative z-10">{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conditional Store Name for Store Manager */}
              <AnimatePresence>
                {role === "manager" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <label
                      htmlFor="reg-store"
                      className="text-xs font-bold uppercase tracking-[0.16em] text-[#646B64] block mb-2"
                    >
                      Grocery Store Name
                    </label>
                    <div className="relative">
                      <Store
                        size={16}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#646B64]"
                      />
                      <input
                        id="reg-store"
                        type="text"
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        placeholder="e.g. Dhaka Fresh Collective"
                        className="w-full rounded-2xl bg-[#FFFFFF] focus:bg-[#FFFFFF] pl-11 pr-4 py-3.5 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="text-xs font-bold uppercase tracking-[0.16em] text-[#646B64] block mb-2"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#646B64]"
                    />
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Amina Tasnim"
                      className="w-full rounded-2xl bg-[#FFFFFF] focus:bg-[#FFFFFF] pl-11 pr-4 py-3.5 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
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
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-2xl bg-[#FFFFFF] focus:bg-[#FFFFFF] pl-11 pr-4 py-3.5 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-photo"
                  className="text-xs font-bold uppercase tracking-[0.16em] text-[#646B64] block mb-2"
                >
                  Photo URL
                </label>
                <div className="relative">
                  <ImageIcon
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#646B64]"
                  />
                  <input
                    id="reg-photo"
                    type="url"
                    required
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full rounded-2xl bg-[#FFFFFF] focus:bg-[#FFFFFF] pl-11 pr-4 py-3.5 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="text-xs font-bold uppercase tracking-[0.16em] text-[#646B64] block mb-2"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#646B64]"
                  />
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 chars, upper & lowercase"
                    className="w-full rounded-2xl bg-[#FFFFFF] focus:bg-[#FFFFFF] pl-11 pr-11 py-3.5 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none"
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

                {/* Live Password Validation Checklist */}
                <div className="flex flex-wrap gap-4 mt-3 text-[11px]">
                  {[
                    { ok: passwordChecks.hasUpper, label: "One uppercase letter" },
                    { ok: passwordChecks.hasLower, label: "One lowercase letter" },
                    { ok: passwordChecks.hasMinLen, label: "At least 6 characters" },
                  ].map((item) => (
                    <span
                      key={item.label}
                      className={`flex items-center gap-1.5 font-medium transition-colors ${
                        item.ok ? "text-[#132A17]" : "text-[#646B64]"
                      }`}
                    >
                      <Check
                        size={12}
                        className={item.ok ? "opacity-100" : "opacity-35"}
                      />
                      <span>{item.label}</span>
                    </span>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="rounded-2xl bg-[#F7EFEF] text-[#8C4742] px-4 py-3 text-xs font-semibold">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#0D110D] hover:bg-[#132A17] disabled:opacity-50 text-[#FFFFFF] py-4 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <span>{submitting ? "Creating Account..." : "Register Account"}</span>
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
              onClick={handleGoogleRegister}
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-3 bg-[#FFFFFF] hover:bg-[#FFFFFF] text-[#0D110D] py-3.5 rounded-full text-xs font-bold transition-colors shadow-[0_8px_20px_-14px_rgba(20,25,21,0.2)] cursor-pointer"
            >
              <GoogleMark className="w-4 h-4" />
              <span>Register with Google</span>
            </button>

            <p className="text-center text-xs text-[#646B64] mt-6">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-[#0D110D] hover:text-[#132A17] underline underline-offset-4"
              >
                Sign in here
              </Link>
            </p>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
