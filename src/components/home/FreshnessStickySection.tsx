"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

const CHAPTERS = [
  {
    number: "01",
    eyebrow: "Dawn Field Sourcing",
    title: "Harvested Before First Light",
    description:
      "Partner farms across Savar, Gazipur, and Sylhet harvest delicate leafy greens, vine tomatoes, and tree-ripened fruit early each morning to lock in crisp water content and natural sweetness.",
    metrics: [
      { label: "Field to Hub", value: "Under 4 Hours" },
      { label: "Pesticide Screen", value: "Batch Checked" },
    ],
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=85",
  },
  {
    number: "02",
    eyebrow: "Chilled Cold Chain",
    title: "Maintained at Constant 4°C",
    description:
      "Every dairy bottle, wild-caught fillet, and punnet of berries travels inside temperature-monitored crates from our neighborhood micro-depots straight to your doorstep.",
    metrics: [
      { label: "Cold Storage", value: "2°C – 4°C" },
      { label: "Express Window", value: "35 – 45 Min" },
    ],
    image:
      "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=1200&auto=format&fit=crop&q=85",
  },
  {
    number: "03",
    eyebrow: "Transparent Grocers",
    title: "Neighborhood Specialists",
    description:
      "Instead of anonymous mega-warehouses, GreenBasket connects you directly with verified independent grocers, heritage dairies, and artisan pantry curators you know by name.",
    metrics: [
      { label: "Store Verification", value: "100% Audited" },
      { label: "Average Rating", value: "4.9 / 5.0" },
    ],
    image:
      "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=1200&auto=format&fit=crop&q=85",
  },
  {
    number: "04",
    eyebrow: "Thoughtful Packaging",
    title: "Breathable & Reusable Crates",
    description:
      "Produce arrives in ventilated kraft trays and insulated courier totes rather than crushed single-use plastic bags, keeping delicate herbs intact and clean.",
    metrics: [
      { label: "Packaging", value: "Recyclable Kraft" },
      { label: "Glass Dairy", value: "Returnable" },
    ],
    image:
      "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1200&auto=format&fit=crop&q=85",
  },
];

export function FreshnessStickySection() {
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const blocks = document.querySelectorAll(".gb-story-chapter");
      const triggerY = window.innerHeight * 0.45;
      blocks.forEach((block, index) => {
        const rect = block.getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom >= triggerY) {
          setActiveChapter(index);
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const current = CHAPTERS[activeChapter] ?? CHAPTERS[0];

  return (
    <section
      id="freshness-craft"
      className="w-full max-w-[1400px] mx-auto px-5 md:px-12 py-14 sm:py-20 scroll-mt-24"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 gap-4">
        <div>
          <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#5E665F] block mb-2">
            Sourcing & Cold Chain
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#141915]">
            How Freshness Travels
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#5E665F] max-w-sm leading-relaxed">
          Scroll through our four-step quality standard designed around farm proximity and chilled dispatch.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Sticky Visual Container */}
        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <div className="relative w-full h-[280px] sm:h-[360px] lg:h-[420px] rounded-[2rem] overflow-hidden bg-[#151B16] shadow-[0_26px_60px_-24px_rgba(20,25,21,0.45)]">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.number}
                initial={{ opacity: 0.35, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="absolute inset-0"
              >
                <Image
                  src={current.image}
                  alt={current.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#151B16]/85 via-[#151B16]/15 to-transparent" />
              </motion.div>
            </AnimatePresence>

            <div className="absolute bottom-6 left-6 right-6 z-10 flex items-end justify-between text-[#FAFAF8]">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9BC2AA] mb-1">
                  Stage {current.number}
                </p>
                <p className="text-lg sm:text-xl font-bold tracking-tight">
                  {current.title}
                </p>
              </div>
              <span className="font-mono-tabular text-xs text-[#C8D8CE]">
                {current.number} / 04
              </span>
            </div>
          </div>
        </div>

        {/* Scrolling Chapters */}
        <div className="lg:col-span-6 space-y-6">
          {CHAPTERS.map((chapter, index) => {
            const isActive = activeChapter === index;
            return (
              <div
                key={chapter.number}
                onMouseEnter={() => setActiveChapter(index)}
                className={`gb-story-chapter rounded-[1.85rem] p-6 sm:p-8 transition-all duration-300 cursor-default ${
                  isActive
                    ? "bg-[#F2F1EC] opacity-100"
                    : "bg-[#F2F1EC]/45 opacity-55 hover:opacity-85"
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="font-mono-tabular text-xs font-bold text-[#244232]">
                    {chapter.number}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5E665F]">
                    {chapter.eyebrow}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#141915] mb-2.5">
                  {chapter.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5E665F] leading-relaxed mb-5">
                  {chapter.description}
                </p>

                <div className="grid grid-cols-2 gap-4">
                  {chapter.metrics.map((m) => (
                    <div key={m.label} className="rounded-2xl bg-[#FAFAF8] px-4 py-3">
                      <span className="text-[10px] uppercase tracking-[0.16em] text-[#5E665F] block">
                        {m.label}
                      </span>
                      <span className="text-sm font-bold text-[#141915] mt-0.5 block">
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
