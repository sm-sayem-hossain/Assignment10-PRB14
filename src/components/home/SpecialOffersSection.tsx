"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency, getDiscountPercent, OFFER_CARD_COLORS } from "@/lib/utils";
import { SpecialOffersIllustration } from "@/components/shared/Illustrations";
import {
  MOTION_EASE,
  PRESS_TAP,
  Reveal,
  RevealText,
  StaggerItem,
  useGridColumns,
} from "@/components/shared/MotionPrimitives";

export function SpecialOffersSection() {
  const { products } = useStoreData();
  const gridCols = useGridColumns(1, 2, 3);
  const prefersReduced = useReducedMotion();

  const discounted = products
    .filter((p) => p.discountPrice && p.discountPrice < p.price)
    .slice(0, 6);

  return (
    <section
      id="offers"
      className="w-full max-w-[1320px] mx-auto px-5 md:px-10 py-10 sm:py-14 scroll-mt-24 space-y-5"
    >
      {/* Compact banner with custom illustration */}
      <div className="rounded-[24px] bg-banner-gradient px-6 py-6 sm:px-10 sm:py-7">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-7 text-center sm:text-left">
            <Reveal exitOnScroll={false} className="shrink-0">
              <SpecialOffersIllustration className="w-40 h-28 sm:w-44 sm:h-32" />
            </Reveal>

            <div>
              <RevealText
                as="h2"
                text="Special Offers"
                className="text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-tight"
                paragraph="Direct harvest surpluses and weekly partner reductions across fresh produce, pantry staples, and wild catch."
                paragraphClassName="text-xs sm:text-sm text-mute max-w-lg leading-relaxed mt-2"
              />
            </div>
          </div>

          <motion.div
            whileTap={prefersReduced ? undefined : PRESS_TAP}
            className="shrink-0"
          >
            <Link
              href="/shop?filter=offers&sort=savings"
              className="inline-flex items-center gap-2 rounded-full bg-green hover:bg-green-dark text-white px-6 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>View all offers</span>
              <ArrowRight size={15} />
            </Link>
          </motion.div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {discounted.map((item, idx) => {
          const pct = getDiscountPercent(item.price, item.discountPrice);
          const savings = item.price - (item.discountPrice ?? item.price);
          const offerBg = OFFER_CARD_COLORS[idx % OFFER_CARD_COLORS.length];

          return (
            <StaggerItem
              key={item.id}
              index={idx}
              columns={gridCols}
              className="h-full"
            >
              <motion.div
                whileHover={prefersReduced ? undefined : { y: -6 }}
                transition={{ duration: 0.28, ease: MOTION_EASE }}
                style={{ backgroundColor: offerBg }}
                className="group rounded-[22px] text-white p-6 sm:p-7 flex flex-col justify-between h-full min-h-[420px]"
              >
                {/* Top Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block px-3.5 py-1 rounded-full bg-white/18 backdrop-blur-sm text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
                      {pct}% Off
                    </span>
                    <Link href={`/shop/${item.id}`} className="block mt-3">
                      <h3 className="text-xl sm:text-2xl font-semibold text-white leading-snug line-clamp-2 group-hover:text-lime transition-colors">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-white/80 mt-1 truncate">
                      {item.storeName} · {item.unit}
                    </p>
                  </div>
                </div>

                {/* Big Product Image in the Middle */}
                <Link
                  href={`/shop/${item.id}`}
                  className="relative w-full h-[200px] sm:h-[220px] my-5 rounded-[22px] overflow-hidden bg-white/15 block shadow-inner"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/35 backdrop-blur-md text-[11px] font-medium text-white">
                    Save {formatCurrency(savings)}
                  </span>
                </Link>

                {/* Bottom Price & Action */}
                <div className="flex items-end justify-between gap-3 pt-2 border-t border-white/18">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono-tabular text-2xl font-bold text-white">
                        {formatCurrency(item.discountPrice ?? item.price)}
                      </span>
                      <span className="font-mono-tabular text-xs line-through text-white/65">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/75 mt-0.5">
                      {item.stock > 0 ? `${item.stock} units available` : "Restocking soon"}
                    </p>
                  </div>

                  <motion.div whileTap={prefersReduced ? undefined : PRESS_TAP}>
                    <Link
                      href={`/shop/${item.id}`}
                      className="inline-flex items-center gap-2 bg-white hover:bg-lime text-hero-pale-ink pl-4 pr-1.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors"
                    >
                      <span>Shop</span>
                      <span className="w-7 h-7 rounded-full bg-green-dark text-white flex items-center justify-center">
                        <ArrowRight size={13} />
                      </span>
                    </Link>
                  </motion.div>
                </div>
              </motion.div>
            </StaggerItem>
          );
        })}
      </div>
    </section>
  );
}
