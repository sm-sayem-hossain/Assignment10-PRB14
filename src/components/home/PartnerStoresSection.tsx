"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Clock, MapPin, Star } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import {
  MOTION_EASE,
  PRESS_TAP,
  Reveal,
  RevealText,
  StaggerItem,
  useGridColumns,
} from "@/components/shared/MotionPrimitives";

const STORE_CARD_COLORS = [
  "#14653f",
  "#b92f5c",
  "#b56a00",
  "#17566e",
] as const;

export function PartnerStoresSection() {
  const { stores } = useAuth();
  const { products } = useStoreData();
  const prefersReduced = useReducedMotion();

  const activeStores = stores.filter((s) => s.isActive);
  const gridCols = useGridColumns(1, 2, activeStores.length === 4 ? 4 : 3);

  return (
    <section
      id="partner-stores"
      className="w-full max-w-[1320px] mx-auto px-5 md:px-10 py-10 sm:py-14 scroll-mt-24 space-y-5"
    >
      {/* Top Banner matching Taza Bazar dark-mode sky-to-card banner */}
      <div className="rounded-[26px] bg-banner-gradient px-7 py-10 sm:px-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center text-center">
          <Reveal exitOnScroll={false}>
            <div
              className="text-5xl sm:text-6xl lg:text-[4.5rem] leading-[1.15] select-none"
              aria-hidden="true"
            >
              🥬🌽🍆
              <br />
              🥒🍅🫑🥔
            </div>
          </Reveal>

          <div className="flex flex-col items-center">
            <RevealText
              as="h2"
              text="Partner Grocery Stores"
              className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-ink leading-[1.12]"
              paragraph="Picked at dawn from independent neighborhood markets, farm co-ops, and dairy specialists across the city."
              paragraphClassName="text-sm sm:text-base text-mute max-w-md leading-relaxed mt-3 mb-6"
            />
            <motion.div whileTap={prefersReduced ? undefined : PRESS_TAP}>
              <Link
                href="/shop?view=stores"
                className="inline-flex items-center gap-2 rounded-full bg-green hover:bg-green-dark text-white px-7 py-3 text-sm font-semibold transition-colors"
              >
                <span>Explore all stores</span>
                <ArrowRight size={15} />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom Solid Colored Store Cards Row (balanced 4-col when 4 stores, 3-col otherwise) */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${
          activeStores.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
        }`}
      >
        {activeStores.map((store, idx) => {
          const itemCount = products.filter((p) => p.storeId === store.id).length;
          const cardBg = STORE_CARD_COLORS[idx % STORE_CARD_COLORS.length];

          return (
            <StaggerItem
              key={store.id}
              index={idx}
              columns={gridCols}
              className="h-full"
            >
              <Link href={`/shop?store=${store.id}`} className="block group h-full">
                <motion.div
                  whileHover={prefersReduced ? undefined : { y: -5 }}
                  transition={{ duration: 0.28, ease: MOTION_EASE }}
                  style={{ backgroundColor: cardBg }}
                  className="rounded-[22px] p-6 text-white h-full min-h-[290px] flex flex-col justify-between"
                >
                  {/* Top: Store Name + ETA/Rating */}
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-white/85 mb-2">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} />
                        {store.deliveryEta}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Star size={12} className="fill-lime text-lime" />
                        {store.rating}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold leading-snug text-white group-hover:text-lime transition-colors">
                      {store.name}
                    </h3>
                  </div>

                  {/* Center: Rounded Store Image */}
                  <div className="relative w-full h-32 my-4 rounded-[16px] overflow-hidden bg-white/15">
                    <Image
                      src={store.coverImage}
                      alt={store.name}
                      fill
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  </div>

                  {/* Bottom: Tagline + Location + Item count */}
                  <div>
                    <p className="text-xs text-white/85 line-clamp-1 mb-2.5">
                      {store.tagline}
                    </p>
                    <div className="flex items-center justify-between text-xs pt-2.5 border-t border-white/20">
                      <span className="inline-flex items-center gap-1 text-white/85 truncate">
                        <MapPin size={12} className="shrink-0" />
                        <span className="truncate">{store.location}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-white group-hover:text-lime transition-colors shrink-0 ml-2">
                        <span>{itemCount} items</span>
                        <ArrowRight
                          size={13}
                          className="transition-transform group-hover:translate-x-0.5"
                        />
                      </span>
                    </div>
                  </div>
                </motion.div>
              </Link>
            </StaggerItem>
          );
        })}
      </div>
    </section>
  );
}
