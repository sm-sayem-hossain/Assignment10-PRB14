"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Check, Eye, EyeOff, ImagePlus } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AuthShell } from "@/components/shared/AuthShell";
import {
  GoogleMark,
  GreenBasketLogoMark,
} from "@/components/shared/Illustrations";
import { useAuth } from "@/context/AuthContext";
import { uploadImageToImgBB } from "@/lib/imgbb";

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
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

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

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    const res = await uploadImageToImgBB(file);
    setUploadingPhoto(false);
    if (res.ok && res.url) {
      setPhotoUrl(res.url);
      toast.success("Photo uploaded to ImgBB");
    } else {
      toast.error(res.error || "Photo upload failed");
    }
    e.target.value = "";
  };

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
    <div className="min-h-screen flex flex-col bg-[#F9FAF4] text-[#0D110D]">
      <Navbar />
      <main className="flex-1 flex items-center">
        <AuthShell
          eyebrow="Join GreenBasket"
          tagline="Shop fresh groceries or bring your neighborhood store online."
        >
          {/* Brand Mark */}
          <Link
            href="/"
            className="flex items-center justify-center gap-2 mb-4 group"
          >
            <GreenBasketLogoMark className="w-7 h-7 transition-transform duration-300 group-hover:scale-105" />
            <span className="text-base font-bold tracking-tight text-[#1C2F1C]">
              GreenBasket
            </span>
          </Link>

          <div className="text-center mb-5">
            <h1 className="text-3xl font-bold tracking-tight text-[#0D110D] leading-[1.08]">
              Create
              <br />
              account
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Role Toggle */}
            <div className="grid grid-cols-2 gap-1.5 bg-[#F4F6EE] p-1 rounded-full">
              {[
                { id: "customer", label: "Customer" },
                { id: "manager", label: "Store Manager" },
              ].map((option) => {
                const active = role === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setRole(option.id as "customer" | "manager")}
                    className={`relative py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "text-[#F9FAF4]"
                        : "text-[#646B64] hover:text-[#0D110D]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="register-role-pill"
                        className="absolute inset-0 rounded-full bg-[#1C2F1C]"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{option.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {role === "manager" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <input
                    id="reg-store"
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="Grocery store name"
                    className="w-full rounded-full bg-[#F4F6EE] ring-1 ring-[#E2E6DC] px-5 py-3 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none focus:ring-2 focus:ring-[#1C2F1C]/35"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="w-full rounded-full bg-[#F4F6EE] ring-1 ring-[#E2E6DC] px-5 py-3 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none focus:ring-2 focus:ring-[#1C2F1C]/35"
            />

            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-full bg-[#F4F6EE] ring-1 ring-[#E2E6DC] px-5 py-3 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none focus:ring-2 focus:ring-[#1C2F1C]/35"
            />

            <div className="flex gap-2">
              <input
                id="reg-photo"
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="Photo URL (optional)"
                className="flex-1 min-w-0 rounded-full bg-[#F4F6EE] ring-1 ring-[#E2E6DC] px-5 py-3 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none focus:ring-2 focus:ring-[#1C2F1C]/35"
              />
              <label
                title="Upload photo"
                className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F4F6EE] ring-1 ring-[#E2E6DC] hover:bg-[#E9EDE3] px-4 py-3 text-xs font-semibold text-[#1C2F1C] cursor-pointer transition-colors"
              >
                <ImagePlus size={15} />
                <span className="hidden sm:inline">
                  {uploadingPhoto ? "..." : "Upload"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingPhoto}
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-full bg-[#F4F6EE] ring-1 ring-[#E2E6DC] pl-5 pr-12 py-3 text-sm text-[#0D110D] placeholder:text-[#7A817A] focus:outline-none focus:ring-2 focus:ring-[#1C2F1C]/35"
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

            {/* Compact Password Checklist */}
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 pt-0.5 text-[10.5px]">
              {[
                { ok: passwordChecks.hasUpper, label: "Uppercase" },
                { ok: passwordChecks.hasLower, label: "Lowercase" },
                { ok: passwordChecks.hasMinLen, label: "6+ chars" },
              ].map((item) => (
                <span
                  key={item.label}
                  className={`flex items-center gap-1 font-medium ${
                    item.ok ? "text-[#1C2F1C]" : "text-[#7A817A]"
                  }`}
                >
                  <Check size={11} className={item.ok ? "opacity-100" : "opacity-35"} />
                  <span>{item.label}</span>
                </span>
              ))}
            </div>

            {formError && (
              <p className="rounded-2xl bg-[#F7EFEF] text-[#8C4742] px-4 py-2.5 text-xs font-semibold text-center">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#1C2F1C] hover:bg-[#142414] disabled:opacity-55 text-[#F9FAF4] py-3.5 text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <div className="mt-4 text-center space-y-2.5">
            <p className="text-[11px] font-medium text-[#646B64]">or sign up with</p>
            <button
              type="button"
              onClick={handleGoogleRegister}
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#F4F6EE] ring-1 ring-[#E2E6DC] hover:bg-[#E9EDE3] text-[#0D110D] py-3 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-55"
            >
              <GoogleMark className="w-4 h-4" />
              <span>Continue with Google</span>
            </button>
          </div>

          <p className="text-center text-xs text-[#646B64] mt-5">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#1C2F1C] hover:underline underline-offset-4"
            >
              Log in
            </Link>
          </p>
        </AuthShell>
      </main>
      <Footer />
    </div>
  );
}
