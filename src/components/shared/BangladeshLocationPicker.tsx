"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { ChevronDown, MapPin, Search } from "lucide-react";
import {
  BD_DIVISIONS,
  getDeliveryChargeByDistrict,
  getDeliveryZoneLabel,
  getDistrictsByDivision,
  getThanasByDistrict,
} from "@/data/bangladeshLocations";
import { formatCurrency } from "@/lib/utils";

interface SearchableSelectProps {
  label: string;
  placeholder: string;
  value: string;
  options: string[];
  disabled?: boolean;
  onSelect: (val: string) => void;
}

function SearchableSelect({
  label,
  placeholder,
  value,
  options,
  disabled,
  onSelect,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div ref={containerRef} className="relative">
      <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-mute block mb-1.5">
        {label}
      </label>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 rounded-2xl bg-bg disabled:opacity-55 px-4 py-3 text-sm text-left text-ink cursor-pointer disabled:cursor-not-allowed transition-colors hover:bg-green/20"
      >
        <span className={value ? "text-ink font-medium truncate" : "text-mute truncate"}>
          {value || placeholder}
        </span>
        <ChevronDown
          size={15}
          className={`text-mute shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && !disabled && (
        <div className="absolute z-40 mt-2 w-full rounded-2xl bg-card border border-border-subtle shadow-[0_20px_50px_-16px_rgba(0,0,0,0.5)] overflow-hidden">
          <div className="p-2.5 bg-bg flex items-center gap-2">
            <Search size={14} className="text-mute shrink-0 ml-1" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}...`}
              className="w-full bg-transparent text-xs text-ink placeholder:text-mute focus:outline-none py-1"
            />
          </div>
          <div className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <p className="px-4 py-3 text-xs text-mute">No matches found</p>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onSelect(opt);
                    setOpen(false);
                    setQuery("");
                  }}
                  className={`w-full text-left px-4 py-2.5 text-xs transition-colors cursor-pointer ${
                    opt === value
                      ? "bg-green text-white font-semibold"
                      : "text-ink hover:bg-bg"
                  }`}
                >
                  {opt}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function BangladeshLocationPicker({
  division,
  district,
  thana,
  disabled,
  onChange,
}: {
  division: string;
  district: string;
  thana: string;
  disabled?: boolean;
  onChange: (next: { division: string; district: string; thana: string }) => void;
}) {
  const districtOptions = useMemo(
    () => getDistrictsByDivision(division).map((d) => d.name),
    [division]
  );

  const thanaOptions = useMemo(
    () => getThanasByDistrict(division, district),
    [division, district]
  );

  const deliveryCharge = district ? getDeliveryChargeByDistrict(district) : null;
  const zoneLabel = district ? getDeliveryZoneLabel(district) : null;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <SearchableSelect
          label="Division"
          placeholder="Select division"
          value={division}
          options={BD_DIVISIONS}
          disabled={disabled}
          onSelect={(nextDiv) =>
            onChange({
              division: nextDiv,
              district: "",
              thana: "",
            })
          }
        />

        <SearchableSelect
          label="District (Zilla)"
          placeholder={division ? "Select district" : "Pick division first"}
          value={district}
          options={districtOptions}
          disabled={disabled || !division}
          onSelect={(nextDist) =>
            onChange({
              division,
              district: nextDist,
              thana: "",
            })
          }
        />

        <SearchableSelect
          label="Upazila / Thana"
          placeholder={district ? "Select thana" : "Pick district first"}
          value={thana}
          options={thanaOptions}
          disabled={disabled || !district}
          onSelect={(nextThana) =>
            onChange({
              division,
              district,
              thana: nextThana,
            })
          }
        />
      </div>

      {district && deliveryCharge !== null && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-bg px-4 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 text-mute font-medium">
            <MapPin size={13} className="text-lime" />
            <span>
              Delivery Zone: <strong className="text-ink">{zoneLabel}</strong>
            </span>
          </span>
          <span className="font-mono-tabular font-bold text-lime">
            {formatCurrency(deliveryCharge)}
          </span>
        </div>
      )}
    </div>
  );
}
