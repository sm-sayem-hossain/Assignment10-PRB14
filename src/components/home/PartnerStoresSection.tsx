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
  RevealText,
  StaggerItem,
  useGridColumns,
} from "@/components/shared/MotionPrimitives";

export function PartnerStoresSection() {
  const { stores } = useAuth();
  const { products } = useStoreData();
  const gridCols = useGridColumns(1, 2, 3);
  const prefersReduced = useReducedMotion();

  const activeStores = stores.filter((s) => s.isActive);

  return (
    <section
      id="partner-stores"
      className="w-full max-w-[1320px] mx-auto px-5 md:px-10 py-8 sm:py-12 scroll-mt-24"
    >
      <div className="rounded-[28px] bg-banner-gradient p-6 sm:p-10 lg:p-12 shadow-[0_20px_50px_-28px_rgba(15,84,52,0.22)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <span className="inline-block px-4 py-1.5 rounded-full bg-card text-green text-[11px] font-semibold uppercase tracking-[0.16em] mb-3 shadow-xs">
              Neighborhood Collective
            </span>
            <RevealText
              as="h2"
              text="Partner Grocery Stores"
              className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink"
              paragraph="Shop directly from curated independent markets, farm co-ops, and dairy specialists across the city."
              paragraphClassName="text-xs sm:text-sm text-mute max-w-md leading-relaxed mt-3"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {activeStores.map((store, idx) => {
            const itemCount = products.filter((p) => p.storeId === store.id).length;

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
                    className="rounded-[24px] bg-card p-3.5 h-full flex flex-col justify-between shadow-[0_12px_30px_-20px_rgba(16,35,26,0.25)] transition-shadow hover:shadow-[0_20px_42px_-20px_rgba(16,35,26,0.3)]"
                  >
                    <div>
                      <div className="relative h-52 w-full rounded-[18px] overflow-hidden bg-sky/40 mb-4">
                        <Image
                          src={store.coverImage}
                          alt={store.name}
                          fill
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-green-dark/70 via-transparent to-transparent" />
                        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-xs font-medium">
                          <span className="flex items-center gap-1.5">
                            <Clock size={12} />
                            {store.deliveryEta}
                          </span>
                          <span className="flex items-center gap-1">
                            <Star size={12} className="fill-lime text-lime" />
                            {store.rating}
                          </span>
                        </div>
                      </div>

                      <div className="px-1">
                        <h3 className="text-lg font-semibold text-ink group-hover:text-green transition-colors">
                          {store.name}
                        </h3>
                        <p className="text-xs text-mute mt-1 leading-relaxed">
                          {store.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 mt-4 px-1 text-xs border-t border-border-subtle">
                      <span className="text-mute flex items-center gap-1.5">
                        <MapPin size={12} className="text-green" />
                        {store.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-green">
                        <span>{itemCount} items</span>
                        <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </motion.div>
                </Link>
              </StaggerItem>
            );
          })}
        </div>
      </div>
    </section>
  );
}
