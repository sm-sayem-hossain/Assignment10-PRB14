"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

interface CustomSelectProps {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
  placeholder?: string;
  variant?: "pill" | "field";
  className?: string;
  menuClassName?: string;
  align?: "left" | "right";
  icon?: React.ReactNode;
  disabled?: boolean;
}

export function CustomSelect({
  value,
  options,
  onChange,
  ariaLabel,
  placeholder = "Select an option",
  variant = "field",
  className = "",
  menuClassName = "",
  align = "left",
  icon,
  disabled = false,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const triggerBase =
    variant === "pill"
      ? "rounded-full bg-card hover:bg-sky/35 px-4 py-2.5 text-xs font-semibold text-ink"
      : "w-full rounded-2xl bg-bg hover:bg-green/15 px-4 py-3 text-sm font-medium text-ink";

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center justify-between gap-2.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-lime/40 ${triggerBase}`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {icon && <span className="text-lime shrink-0">{icon}</span>}
          <span className={`truncate ${selected ? "text-ink" : "text-mute"}`}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          size={14}
          className={`text-mute shrink-0 transition-transform duration-200 ${
            open ? "rotate-180 text-lime" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && !disabled && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            data-lenis-prevent
            className={`absolute z-50 mt-2 min-w-full w-max max-w-[290px] max-h-64 overflow-y-auto no-scrollbar rounded-[20px] bg-card border border-border-subtle p-1.5 shadow-[0_22px_55px_-14px_rgba(0,0,0,0.65)] ${
              align === "right" ? "right-0" : "left-0"
            } ${menuClassName}`}
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-xs text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-green text-white font-semibold"
                        : "text-ink/90 hover:bg-bg hover:text-lime font-medium"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate">{opt.label}</span>
                      {opt.hint && (
                        <span
                          className={`block text-[10px] truncate ${
                            isSelected ? "text-white/75" : "text-mute"
                          }`}
                        >
                          {opt.hint}
                        </span>
                      )}
                    </span>
                    {isSelected && (
                      <Check size={13} className="text-lime shrink-0" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
