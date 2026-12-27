import React, { Suspense } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ShopCatalog } from "@/components/shop/ShopCatalog";
import { ProductGridSkeleton } from "@/components/shared/SkeletonLoaders";

export default function ShopPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#141915]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="w-full max-w-[1400px] mx-auto px-5 md:px-12 py-12">
              <ProductGridSkeleton count={6} />
            </div>
          }
        >
          <ShopCatalog />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
