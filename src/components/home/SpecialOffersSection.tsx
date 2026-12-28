"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency, getDiscountPercent, OFFER_CARD_COLORS } from "@/lib/utils";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/shared/MotionPrimitives";

export function SpecialOffersSection() {
  const { products } = useStoreData();
  const discounted = products
    .filter((p) => p.discountPrice && p.discountPrice < p.price)
    .slice(0, 6);

  return (
    <section
      id="offers"
      className="w-full max-w-[1320px] mx-auto px-5 md:px-12 py-12 sm:py-16 scroll-mt-24"
    >
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/12 text-lime text-[11px] font-medium uppercase tracking-[0.16em] mb-3">
              Seasonal Reductions
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-white">
              Special Offers
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-white/70 max-w-sm leading-relaxed">
            Direct harvest surpluses and weekly partner reductions across fresh produce, pantry staples, and wild catch.
          </p>
        </div>
      </Reveal>

      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {discounted.map((item, idx) => {
          const pct = getDiscountPercent(item.price, item.discountPrice);
          const savings = item.price - (item.discountPrice ?? item.price);
          const offerBg = OFFER_CARD_COLORS[idx % OFFER_CARD_COLORS.length];

          return (
            <StaggerItem key={item.id}>
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ duration: 0.25 }}
                style={{ backgroundColor: offerBg }}
                className="group rounded-[1.5rem] ring-1 ring-white/15 text-white p-4 sm:p-5 transition-all flex flex-col justify-between h-full shadow-[0_14px_34px_-18px_rgba(12,46,29,0.55)]"
              >
                <div className="flex gap-4 items-center">
                  <Link
                    href={`/shop/${item.id}`}
                    className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-white/15 shrink-0 block"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="112px"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/90 mb-1">
                      {pct}% Off · Save {formatCurrency(savings)}
                    </p>
                    <Link href={`/shop/${item.id}`}>
                      <h3 className="text-base font-medium text-white line-clamp-1 group-hover:text-lime transition-colors">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-white/80 mt-0.5 truncate">
                      {item.storeName} · {item.unit}
                    </p>

                    <div className="flex items-baseline gap-2.5 mt-3">
                      <span className="font-mono-tabular text-xl font-semibold text-white">
                        {formatCurrency(item.discountPrice ?? item.price)}
                      </span>
                      <span className="font-mono-tabular text-xs line-through text-white/65">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/15">
                  <span className="text-[11px] text-white/85">
                    {item.stock > 0 ? `${item.stock} units available` : "Restocking soon"}
                  </span>

                  <Link
                    href={`/shop/${item.id}`}
                    className="inline-flex items-center gap-2.5 bg-white hover:bg-lime text-hero-pale-ink pl-4 pr-1.5 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-colors"
                  >
                    <span>Shop Now</span>
                    <span className="w-6 h-6 rounded-full bg-green-dark text-white flex items-center justify-center">
                      <ArrowRight size={12} />
                    </span>
                  </Link>
                </div>
              </motion.div>
            </StaggerItem>
          );
        })}
      </StaggerGrid>
    </section>
  );
}
