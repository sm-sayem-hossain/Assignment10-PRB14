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
      { label: "Batch Screen", value: "Verified Clean" },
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
      className="w-full max-w-[1320px] mx-auto px-5 md:px-12 py-12 sm:py-16 scroll-mt-24"
    >
      {/* Editorial Top Banner inspired by the reference greenhouse showcase */}
      <div className="relative mb-12">
        <div className="relative w-full h-[280px] sm:h-[340px] rounded-[2rem] overflow-hidden bg-[#132A17]">
          <Image
            src="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=1600&auto=format&fit=crop&q=80"
            alt="Botanical harvest greenhouse"
            fill
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C1C0F]/85 via-[#0C1C0F]/35 to-transparent" />

          <div className="absolute bottom-7 left-7 sm:bottom-10 sm:left-10 max-w-md text-white">
            <h3 className="text-2xl sm:text-3xl font-medium tracking-tight mb-2">
              Harvested to order
            </h3>
            <p className="text-xs sm:text-sm text-[#F2F3EF] font-light leading-relaxed">
              Every batch goes through strict cold-chain selection before reaching your kitchen table.
            </p>
          </div>
        </div>

        <div className="hidden md:block absolute right-0 -top-4 bg-[#1C2F1C] pl-6 pb-3 rounded-bl-3xl max-w-md">
          <p className="text-2xl lg:text-[2rem] font-normal text-white leading-[1.15] text-right">
            When groceries are
            <span className="block">not just a checklist</span>
          </p>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div>
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-[#C9DC73] text-[11px] font-medium uppercase tracking-[0.16em] mb-3">
            Sourcing & Cold Chain
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-white">
            How Freshness Travels
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-white/70 max-w-sm leading-relaxed">
          Scroll through our four-step quality standard designed around farm proximity and chilled dispatch.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <div className="relative w-full h-[280px] sm:h-[360px] lg:h-[400px] rounded-[1.85rem] overflow-hidden bg-[#132A17]">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.number}
                initial={{ opacity: 0.4, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.4 }}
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
                <div className="absolute inset-0 bg-gradient-to-t from-[#0C1C0F]/85 via-[#0C1C0F]/15 to-transparent" />
              </motion.div>
            </AnimatePresence>

            <div className="absolute bottom-6 left-6 right-6 z-10 flex items-end justify-between text-white">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#A5BDA2] mb-1">
                  Stage {current.number}
                </p>
                <p className="text-lg sm:text-xl font-medium tracking-tight">
                  {current.title}
                </p>
              </div>
              <span className="font-mono-tabular text-xs text-[#D2DED3]">
                {current.number} / 04
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5">
          {CHAPTERS.map((chapter, index) => {
            const isActive = activeChapter === index;
            return (
              <div
                key={chapter.number}
                onMouseEnter={() => setActiveChapter(index)}
                className={`gb-story-chapter rounded-[1.75rem] p-6 sm:p-7 transition-all duration-300 cursor-default ${
                  isActive
                    ? "bg-white text-[#0D110D] opacity-100"
                    : "bg-[#142414] text-white opacity-80 hover:opacity-100"
                }`}
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <span
                    className={`font-mono-tabular text-xs font-semibold ${
                      isActive ? "text-[#1C2F1C]" : "text-[#C9DC73]"
                    }`}
                  >
                    {chapter.number}
                  </span>
                  <span
                    className={`text-[11px] font-medium uppercase tracking-[0.18em] ${
                      isActive ? "text-[#646B64]" : "text-white/65"
                    }`}
                  >
                    {chapter.eyebrow}
                  </span>
                </div>

                <h3
                  className={`text-xl font-medium tracking-tight mb-2 ${
                    isActive ? "text-[#0D110D]" : "text-white"
                  }`}
                >
                  {chapter.title}
                </h3>
                <p
                  className={`text-xs sm:text-sm leading-relaxed mb-5 ${
                    isActive ? "text-[#646B64]" : "text-white/75"
                  }`}
                >
                  {chapter.description}
                </p>

                <div className="grid grid-cols-2 gap-3.5">
                  {chapter.metrics.map((m) => (
                    <div
                      key={m.label}
                      className={`rounded-2xl px-4 py-3 ${
                        isActive ? "bg-[#F9FAF4]" : "bg-white/10"
                      }`}
                    >
                      <span
                        className={`text-[10px] uppercase tracking-[0.16em] block ${
                          isActive ? "text-[#646B64]" : "text-white/60"
                        }`}
                      >
                        {m.label}
                      </span>
                      <span
                        className={`text-sm font-medium mt-0.5 block ${
                          isActive ? "text-[#0D110D]" : "text-white"
                        }`}
                      >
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
