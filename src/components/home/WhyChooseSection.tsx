"use client";

import React from "react";
import { motion } from "framer-motion";
import { BadgeDollarSign, Leaf, ShieldCheck, Truck } from "lucide-react";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/shared/MotionPrimitives";

const BENEFITS = [
  {
    icon: Leaf,
    number: "01",
    title: "Fresh and Quality Products",
    description:
      "Every harvest lot is picked within 24 hours and inspected by partner store managers before dispatch so produce arrives crisp.",
  },
  {
    icon: BadgeDollarSign,
    number: "02",
    title: "Affordable Prices",
    description:
      "By sourcing directly from partner markets without multi-tier middlemen, weekly staples and seasonal offers remain fairly priced.",
  },
  {
    icon: Truck,
    number: "03",
    title: "Fast Home Delivery",
    description:
      "Choose instant 45-minute express couriers or schedule convenient morning and evening windows matched to neighborhood hubs.",
  },
  {
    icon: ShieldCheck,
    number: "04",
    title: "Secure Payment System",
    description:
      "Pay effortlessly through SSLCommerz, Stripe, or Cash on Delivery with instant order tracking and verified transaction records.",
  },
];

export function WhyChooseSection() {
  return (
    <section
      id="why-greenbasket"
      className="w-full max-w-[1400px] mx-auto px-5 md:px-12 py-12 sm:py-16 scroll-mt-24"
    >
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#5E665F] block mb-2">
              Marketplace Promise
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#141915]">
              Why Choose GreenBasket?
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5E665F] max-w-sm leading-relaxed">
            Engineered for households who value clean ingredients, transparent store pricing, and reliable doorstep timing.
          </p>
        </div>
      </Reveal>

      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {BENEFITS.map((item) => {
          const Icon = item.icon;
          return (
            <StaggerItem key={item.number}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25 }}
                className="rounded-[1.85rem] bg-[#F2F1EC] hover:bg-[#E7ECE8]/85 p-6 sm:p-7 h-full flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-11 h-11 rounded-2xl bg-[#244232] text-[#FAFAF8] flex items-center justify-center">
                      <Icon size={19} strokeWidth={1.9} />
                    </div>
                    <span className="font-mono-tabular text-xs font-bold text-[#8A918B]">
                      {item.number}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold tracking-tight text-[#141915] mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5E665F] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            </StaggerItem>
          );
        })}
      </StaggerGrid>
    </section>
  );
}
