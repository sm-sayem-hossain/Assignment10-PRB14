"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency, getDiscountPercent } from "@/lib/utils";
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
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#FFFFFF] text-[#132A17] text-[11px] font-medium uppercase tracking-[0.16em] mb-3">
              Seasonal Reductions
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#0D110D]">
              Special Offers
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#646B64] max-w-sm leading-relaxed">
            Direct harvest surpluses and weekly partner reductions across fresh produce, pantry staples, and wild catch.
          </p>
        </div>
      </Reveal>

      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {discounted.map((item) => {
          const pct = getDiscountPercent(item.price, item.discountPrice);
          const savings = item.price - (item.discountPrice ?? item.price);

          return (
            <StaggerItem key={item.id}>
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ duration: 0.25 }}
                className="group rounded-[1.5rem] bg-[#FFFFFF] hover:bg-[#F2F3EF] p-4 sm:p-5 transition-colors flex flex-col justify-between h-full"
              >
                <div className="flex gap-4 items-center">
                  <Link
                    href={`/shop/${item.id}`}
                    className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-[#F2F3EF] shrink-0 block"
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
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#132A17] mb-1">
                      {pct}% Off · Save {formatCurrency(savings)}
                    </p>
                    <Link href={`/shop/${item.id}`}>
                      <h3 className="text-base font-medium text-[#0D110D] line-clamp-1 group-hover:text-[#132A17] transition-colors">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-[#646B64] mt-0.5 truncate">
                      {item.storeName} · {item.unit}
                    </p>

                    <div className="flex items-baseline gap-2.5 mt-3">
                      <span className="font-mono-tabular text-xl font-semibold text-[#0D110D]">
                        {formatCurrency(item.discountPrice ?? item.price)}
                      </span>
                      <span className="font-mono-tabular text-xs line-through text-[#7A817A]">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 mt-4">
                  <span className="text-[11px] text-[#646B64]">
                    {item.stock > 0 ? `${item.stock} units available` : "Restocking soon"}
                  </span>

                  <Link
                    href={`/shop/${item.id}`}
                    className="inline-flex items-center gap-2.5 bg-[#132A17] hover:bg-[#0C1C0F] text-white pl-4 pr-1.5 py-1.5 rounded-full text-[11px] font-medium uppercase tracking-wider transition-colors"
                  >
                    <span>Shop Now</span>
                    <span className="w-6 h-6 rounded-full bg-white text-[#0D110D] flex items-center justify-center">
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
