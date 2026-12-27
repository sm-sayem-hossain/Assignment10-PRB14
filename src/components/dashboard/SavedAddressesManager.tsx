"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Check, MapPin, Plus, Trash2 } from "lucide-react";
import { BangladeshLocationPicker } from "@/components/shared/BangladeshLocationPicker";
import { useAuth } from "@/context/AuthContext";
import {
  MAX_SAVED_ADDRESSES,
  getDeliveryChargeByDistrict,
  getDeliveryZoneLabel,
} from "@/data/bangladeshLocations";
import { formatCurrency } from "@/lib/utils";
import type { SavedAddress } from "@/types";

const LABELS = ["Home", "Office", "Other"] as const;

export function SavedAddressesManager() {
  const { user, saveAddresses } = useAuth();
  const addresses = user?.savedAddresses ?? [];

  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [label, setLabel] = useState<string>("Home");
  const [recipientName, setRecipientName] = useState(() => user?.name || "");
  const [contactNumber, setContactNumber] = useState(() => user?.phone || "");
  const [division, setDivision] = useState("Dhaka");
  const [district, setDistrict] = useState("Dhaka");
  const [thana, setThana] = useState("");
  const [streetAddress, setStreetAddress] = useState("");

  if (!user) return null;

  const canAddMore = addresses.length < MAX_SAVED_ADDRESSES;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !contactNumber.trim() || !division || !district || !thana || !streetAddress.trim()) {
      toast.error("Please fill out recipient name, phone, division, district, thana, and street address.");
      return;
    }

    setSaving(true);
    const newEntry: SavedAddress = {
      id: `addr-${Date.now()}`,
      label,
      recipientName: recipientName.trim(),
      contactNumber: contactNumber.trim(),
      division,
      district,
      thana,
      streetAddress: streetAddress.trim(),
      isDefault: addresses.length === 0,
    };

    const res = await saveAddresses([newEntry, ...addresses].slice(0, MAX_SAVED_ADDRESSES));
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Could not save address.");
      return;
    }

    setAdding(false);
    setThana("");
    setStreetAddress("");
    toast.success(`Saved "${label}" address`);
  };

  const handleSetDefault = async (id: string) => {
    setSaving(true);
    const next = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    const res = await saveAddresses(next);
    setSaving(false);
    if (res.ok) toast.success("Default delivery address updated");
    else toast.error(res.error || "Could not update default address");
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    const remaining = addresses.filter((a) => a.id !== id);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    const res = await saveAddresses(remaining);
    setSaving(false);
    if (res.ok) toast.message("Address removed");
    else toast.error(res.error || "Could not remove address");
  };

  return (
    <div className="rounded-[2rem] bg-[#FFFFFF] p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-[#0D110D]">
            Saved Delivery Addresses ({addresses.length}/{MAX_SAVED_ADDRESSES})
          </h3>
          <p className="text-xs text-[#646B64] mt-0.5">
            Your default address auto-fills during checkout (Inside Dhaka {formatCurrency(60)} · Outside {formatCurrency(120)})
          </p>
        </div>

        {canAddMore && !adding && (
          <button
            type="button"
            onClick={() => {
              setLabel(
                addresses.some((a) => a.label === "Home")
                  ? addresses.some((a) => a.label === "Office")
                    ? "Other"
                    : "Office"
                  : "Home"
              );
              setRecipientName(user.name || "");
              setContactNumber(user.phone || "");
              setAdding(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#132A17] hover:bg-[#0D110D] text-[#FFFFFF] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Address</span>
          </button>
        )}
      </div>

      {addresses.length === 0 && !adding && (
        <div className="rounded-2xl bg-[#F8F9F5] p-6 text-center text-xs text-[#646B64]">
          No saved addresses yet. Add up to {MAX_SAVED_ADDRESSES} addresses so you never have to re-select your location at checkout.
        </div>
      )}

      {addresses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`rounded-2xl p-5 space-y-2.5 ${
                addr.isDefault ? "bg-[#132A17] text-[#FFFFFF]" : "bg-[#F8F9F5] text-[#0D110D]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                  <MapPin size={13} className={addr.isDefault ? "text-[#C9DC73]" : "text-[#132A17]"} />
                  {addr.label}
                </span>
                <span
                  className={`text-[10px] font-semibold ${
                    addr.isDefault ? "text-[#C9DC73]" : "text-[#646B64]"
                  }`}
                >
                  {addr.isDefault ? "Default" : getDeliveryZoneLabel(addr.district)}
                </span>
              </div>
              <p className="text-xs font-semibold">
                {addr.recipientName} · {addr.contactNumber}
              </p>
              <p
                className={`text-xs leading-relaxed ${
                  addr.isDefault ? "text-[#D2DED3]" : "text-[#646B64]"
                }`}
              >
                {addr.streetAddress}, {addr.thana}, {addr.district}, {addr.division}
              </p>
              <div className="flex items-center justify-between pt-2 text-[11px]">
                <span
                  className={`font-mono-tabular font-semibold ${
                    addr.isDefault ? "text-[#FFFFFF]" : "text-[#132A17]"
                  }`}
                >
                  {getDeliveryZoneLabel(addr.district)} · {formatCurrency(getDeliveryChargeByDistrict(addr.district))}
                </span>
                <div className="flex items-center gap-3">
                  {!addr.isDefault && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSetDefault(addr.id)}
                      className="inline-flex items-center gap-1 font-semibold text-[#132A17] hover:underline cursor-pointer"
                    >
                      <Check size={12} />
                      <span>Set Default</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleDelete(addr.id)}
                    className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                      addr.isDefault ? "text-[#F0C7C3] hover:text-[#FFFFFF]" : "text-[#8C4742] hover:underline"
                    }`}
                  >
                    <Trash2 size={12} />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {adding && (
        <form onSubmit={handleAdd} className="rounded-2xl bg-[#F8F9F5] p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {LABELS.map((lbl) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setLabel(lbl)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  label === lbl
                    ? "bg-[#132A17] text-[#FFFFFF]"
                    : "bg-[#FFFFFF] text-[#646B64] hover:text-[#0D110D]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              type="text"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Recipient name"
              className="w-full rounded-2xl bg-[#FFFFFF] px-4 py-3 text-sm text-[#0D110D] focus:outline-none"
            />
            <input
              type="tel"
              required
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="Contact phone (01XXXXXXXXX)"
              className="w-full rounded-2xl bg-[#FFFFFF] px-4 py-3 text-sm text-[#0D110D] focus:outline-none"
            />
          </div>

          <div className="rounded-2xl bg-[#FFFFFF] p-3">
            <BangladeshLocationPicker
              division={division}
              district={district}
              thana={thana}
              onChange={(next) => {
                setDivision(next.division);
                setDistrict(next.district);
                setThana(next.thana);
              }}
            />
          </div>

          <textarea
            required
            rows={2}
            value={streetAddress}
            onChange={(e) => setStreetAddress(e.target.value)}
            placeholder="House, road, block, flat number..."
            className="w-full rounded-2xl bg-[#FFFFFF] px-4 py-3 text-sm text-[#0D110D] focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#132A17] hover:bg-[#0D110D] disabled:opacity-50 text-[#FFFFFF] px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              {saving ? "Saving..." : "Save Address"}
            </button>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="rounded-full bg-[#FFFFFF] text-[#646B64] hover:text-[#0D110D] px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
