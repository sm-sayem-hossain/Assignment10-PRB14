"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Clock, MapPin, Star } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/shared/MotionPrimitives";

export function PartnerStoresSection() {
  const { stores } = useAuth();
  const { products } = useStoreData();

  const activeStores = stores.filter((s) => s.isActive);

  return (
    <section
      id="partner-stores"
      className="w-full max-w-[1320px] mx-auto px-5 md:px-12 py-12 sm:py-16 scroll-mt-24"
    >
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#EEF2EC] text-[#1E2F20] text-[11px] font-medium uppercase tracking-[0.16em] mb-3">
              Neighborhood Collective
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#19221B]">
              Partner Grocery Stores
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#59665B] max-w-sm leading-relaxed">
            Shop directly from curated independent markets, farm co-ops, and dairy specialists across the city.
          </p>
        </div>
      </Reveal>

      <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {activeStores.map((store) => {
          const itemCount = products.filter((p) => p.storeId === store.id).length;

          return (
            <StaggerItem key={store.id}>
              <Link href={`/shop?store=${store.id}`} className="block group h-full">
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-[1.85rem] bg-[#EEF2EC] hover:bg-[#E3E9E1] p-4 transition-colors h-full flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-48 w-full rounded-[1.35rem] overflow-hidden bg-[#E3E9E1] mb-4">
                      <Image
                        src={store.coverImage}
                        alt={store.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#142116]/65 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-xs font-medium">
                        <span className="flex items-center gap-1.5">
                          <Clock size={12} />
                          {store.deliveryEta}
                        </span>
                        <span className="flex items-center gap-1">
                          <Star size={12} className="fill-white" />
                          {store.rating}
                        </span>
                      </div>
                    </div>

                    <div className="px-1">
                      <h3 className="text-lg font-medium text-[#19221B] group-hover:text-[#1E2F20] transition-colors">
                        {store.name}
                      </h3>
                      <p className="text-xs text-[#59665B] mt-1 leading-relaxed">
                        {store.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-4 px-1 text-xs">
                    <span className="text-[#59665B] flex items-center gap-1.5">
                      <MapPin size={12} className="text-[#1E2F20]" />
                      {store.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#1E2F20]">
                      <span>{itemCount} items</span>
                      <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </motion.div>
              </Link>
            </StaggerItem>
          );
        })}
      </StaggerGrid>
    </section>
  );
}
