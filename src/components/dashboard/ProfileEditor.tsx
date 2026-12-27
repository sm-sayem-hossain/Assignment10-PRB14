"use client";

import React, { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Check, MapPin, Phone, Store, User as UserIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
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

  return (
    <div className="max-w-3xl space-y-6">
      <div className="rounded-[2rem] bg-[#F2F1EC] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-5">
        <div className="relative w-20 h-20 rounded-full overflow-hidden bg-[#E5E3DC] shrink-0">
          <Image
            src={photoUrl || user.photoUrl}
            alt={name || user.name}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
        <div className="text-center sm:text-left">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#244232]">
            {user.role === "admin"
              ? "Platform Administrator"
              : user.role === "manager"
              ? "Partner Store Manager"
              : "Household Customer"}
          </p>
          <h2 className="text-xl font-extrabold text-[#141915] mt-1">
            {name || user.name}
          </h2>
          <p className="text-xs text-[#5E665F] mt-0.5">{user.email}</p>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-[2rem] bg-[#F2F1EC] p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E665F] block mb-2">
              Full Name
            </label>
            <div className="relative">
              <UserIcon
                size={15}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7D857E]"
              />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl bg-[#FAFAF8] pl-10 pr-4 py-3 text-sm text-[#141915] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E665F] block mb-2">
              Contact Phone
            </label>
            <div className="relative">
              <Phone
                size={15}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7D857E]"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 17XX-XXXXXX"
                className="w-full rounded-2xl bg-[#FAFAF8] pl-10 pr-4 py-3 text-sm text-[#141915] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {user.role === "manager" && (
          <div>
            <label className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E665F] block mb-2">
              Assigned Store Name
            </label>
            <div className="relative">
              <Store
                size={15}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7D857E]"
              />
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full rounded-2xl bg-[#FAFAF8] pl-10 pr-4 py-3 text-sm text-[#141915] focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E665F] block mb-2">
            Photo URL
          </label>
          <input
            type="url"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            className="w-full rounded-2xl bg-[#FAFAF8] px-4 py-3 text-sm text-[#141915] focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E665F] block mb-2">
            Address
          </label>
          <div className="relative">
            <MapPin
              size={15}
              className="absolute left-4 top-3.5 text-[#7D857E]"
            />
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House, road, neighborhood"
              className="w-full rounded-2xl bg-[#FAFAF8] pl-10 pr-4 py-3 text-sm text-[#141915] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 bg-[#141915] hover:bg-[#244232] text-[#FAFAF8] px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <Check size={14} />
          <span>Save Changes</span>
        </button>
      </form>
    </div>
  );
}

export function ProfileEditor() {
  const { user, updateProfile } = useAuth();
  if (!user) return null;
  return <ProfileEditorForm key={user.id} user={user} updateProfile={updateProfile} />;
}
