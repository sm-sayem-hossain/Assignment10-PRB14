"use client";

import React, { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Check, ImagePlus, Mail, MapPin, Phone, ShieldCheck, Store, User as UserIcon } from "lucide-react";
import { SavedAddressesManager } from "@/components/dashboard/SavedAddressesManager";
import { useAuth } from "@/context/AuthContext";
import { uploadImageToImgBB } from "@/lib/imgbb";
import type { User } from "@/types";

function ProfileEditorForm({
  user,
  updateProfile,
}: {
  user: User;
  updateProfile: (
    updates: Partial<Pick<User, "name" | "phone" | "address" | "photoUrl" | "storeName">>
  ) => void;
}) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || "");
  const [address, setAddress] = useState(user.address || "");
  const [photoUrl, setPhotoUrl] = useState(user.photoUrl);
  const [storeName, setStoreName] = useState(user.storeName || "");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    const res = await uploadImageToImgBB(file);
    setUploadingPhoto(false);
    if (res.ok && res.url) {
      setPhotoUrl(res.url);
      toast.success("Profile photo uploaded to ImgBB");
    } else {
      toast.error(res.error || "Photo upload failed");
    }
    e.target.value = "";
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || user.name,
      phone: phone.trim(),
      address: address.trim(),
      photoUrl: photoUrl.trim() || user.photoUrl,
      ...(user.role === "manager" ? { storeName: storeName.trim() } : {}),
    });
    toast.success("Profile information updated");
  };

  const roleLabel =
    user.role === "admin"
      ? "Platform Administrator"
      : user.role === "manager"
      ? "Partner Store Manager"
      : "Household Customer";

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left Sticky Profile Identity Card */}
      <div className="xl:col-span-4 xl:sticky xl:top-6 space-y-5">
        <div className="rounded-[24px] bg-card p-6 sm:p-8 flex flex-col items-center text-center gap-4">
          <div className="relative w-28 h-28 rounded-full overflow-hidden bg-bg ring-2 ring-lime/40">
            <Image
              src={photoUrl || user.photoUrl}
              alt={name || user.name}
              fill
              className="object-cover"
              unoptimized
            />
          </div>

          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green/25 text-lime text-[10px] font-bold uppercase tracking-[0.18em]">
              <ShieldCheck size={12} />
              <span>{roleLabel}</span>
            </span>
            <h2 className="text-xl font-semibold text-ink pt-1.5">
              {name || user.name}
            </h2>
            <p className="text-xs text-mute flex items-center justify-center gap-1.5">
              <Mail size={12} />
              <span className="truncate max-w-[220px]">{user.email}</span>
            </p>
          </div>

          <label className="w-full mt-2 flex items-center justify-center gap-2 rounded-full bg-bg hover:bg-green/25 px-4 py-2.5 text-xs font-semibold text-ink cursor-pointer transition-colors">
            <ImagePlus size={14} className="text-lime" />
            <span>{uploadingPhoto ? "Uploading..." : "Change Profile Photo"}</span>
            <input
              type="file"
              accept="image/*"
              disabled={uploadingPhoto}
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Account Summary Pill Card */}
        <div className="rounded-[24px] bg-card p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-mute">Account Status</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-lime">
              <span className="w-2 h-2 rounded-full bg-lime" />
              Active
            </span>
          </div>
          {user.storeName && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-mute">Assigned Store</span>
              <span className="font-semibold text-ink truncate">{user.storeName}</span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-mute">Contact Phone</span>
            <span className="font-mono-tabular font-semibold text-ink">
              {phone || "Not added"}
            </span>
          </div>
        </div>
      </div>

      {/* Right Full-Height Forms & Addresses */}
      <div className="xl:col-span-8 space-y-6">
        <form
          onSubmit={handleSave}
          className="rounded-[24px] bg-card p-6 sm:p-8 space-y-5"
        >
          <div className="pb-1">
            <h3 className="text-lg font-semibold tracking-tight text-ink">
              Personal Details
            </h3>
            <p className="text-xs text-mute mt-0.5">
              Keep your name, contact number, and avatar up to date across orders.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Full Name
              </label>
              <div className="relative">
                <UserIcon
                  size={15}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-mute"
                />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl bg-bg pl-10 pr-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Contact Phone
              </label>
              <div className="relative">
                <Phone
                  size={15}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-mute"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 17XX-XXXXXX"
                  className="w-full rounded-2xl bg-bg pl-10 pr-4 py-3 text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/35"
                />
              </div>
            </div>
          </div>

          {user.role === "manager" && (
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Assigned Store Name
              </label>
              <div className="relative">
                <Store
                  size={15}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-mute"
                />
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full rounded-2xl bg-bg pl-10 pr-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
              Photo URL
            </label>
            <input
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
              Primary Address
            </label>
            <div className="relative">
              <MapPin
                size={15}
                className="absolute left-4 top-3.5 text-mute"
              />
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, road, neighborhood"
                className="w-full rounded-2xl bg-bg pl-10 pr-4 py-3 text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/35"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-green hover:bg-green-dark text-white px-7 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <Check size={14} />
            <span>Save Changes</span>
          </button>
        </form>

        {user.role === "customer" && <SavedAddressesManager />}
      </div>
    </div>
  );
}

export function ProfileEditor() {
  const { user, updateProfile } = useAuth();
  if (!user) return null;
  return <ProfileEditorForm key={user.id} user={user} updateProfile={updateProfile} />;
}
