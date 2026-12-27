"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { formatCurrency } from "@/lib/utils";

interface BarPoint {
  label: string;
  value: number;
}

export function SmoothBarChart({
  title,
  subtitle,
  data,
  isCurrency = true,
}: {
  title: string;
  subtitle: string;
  data: BarPoint[];
  isCurrency?: boolean;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="rounded-[2rem] bg-[#FFFFFF] p-6 sm:p-7 flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[#0D110D]">
            {title}
          </h3>
          <p className="text-xs text-[#646B64] mt-0.5">{subtitle}</p>
        </div>
        {hovered !== null && data[hovered] && (
          <span className="font-mono-tabular text-xs font-bold text-[#132A17] bg-[#F2F3EF] px-3 py-1 rounded-full">
            {data[hovered].label}:{" "}
            {isCurrency
              ? formatCurrency(data[hovered].value)
              : data[hovered].value}
          </span>
        )}
      </div>

      <div className="grid grid-cols-6 gap-3 sm:gap-4 items-end h-44 pt-4">
        {data.map((point, idx) => {
          const isZero = point.value <= 0;
          const pct = isZero ? 4 : Math.max(10, Math.round((point.value / max) * 100));
          const active = hovered === idx;

          return (
            <div
              key={point.label}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              className="flex flex-col items-center gap-2.5 h-full justify-end cursor-pointer"
            >
              <div className="w-full flex-1 flex items-end justify-center">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${pct}%` }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`w-full max-w-[38px] rounded-2xl transition-colors duration-200 ${
                    isZero
                      ? "bg-[#E6E8E3]"
                      : active
                      ? "bg-[#0D110D]"
                      : "bg-[#132A17]"
                  }`}
                />
              </div>
              <span className="text-[11px] font-semibold text-[#646B64]">
                {point.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface RingSegment {
  label: string;
  value: number;
  color: string;
}

export function SmoothDonutChart({
  title,
  subtitle,
  centerValue,
  centerLabel,
  segments,
}: {
  title: string;
  subtitle: string;
  centerValue: string | number;
  centerLabel: string;
  segments: RingSegment[];
}) {
  const total = Math.max(
    1,
    segments.reduce((sum, s) => sum + s.value, 0)
  );
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  const arcs = segments.reduce<
    Array<RingSegment & { dashArray: string; dashOffset: number }>
  >((acc, seg) => {
    const prevOffset =
      acc.length > 0
        ? acc[acc.length - 1].dashOffset -
          (acc[acc.length - 1].value / total) * circumference
        : 0;
    const segLen = (seg.value / total) * circumference;
    acc.push({
      ...seg,
      dashArray: `${segLen} ${circumference}`,
      dashOffset: prevOffset,
    });
    return acc;
  }, []);

  return (
    <div className="rounded-[2rem] bg-[#FFFFFF] p-6 sm:p-7 flex flex-col justify-between h-full">
      <div className="mb-5">
        <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[#0D110D]">
          {title}
        </h3>
        <p className="text-xs text-[#646B64] mt-0.5">{subtitle}</p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6 my-auto">
        <div className="relative w-36 h-36 shrink-0">
          <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#E6E8E3"
              strokeWidth="14"
            />
            {arcs.map((seg) => (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="14"
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="round"
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono-tabular text-xl font-semibold text-[#0D110D]">
              {centerValue}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#646B64]">
              {centerLabel}
            </span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-2.5">
          {segments.map((seg) => (
            <div
              key={seg.label}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="font-medium text-[#3F463F]">{seg.label}</span>
              </div>
              <span className="font-mono-tabular font-bold text-[#0D110D]">
                {seg.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
