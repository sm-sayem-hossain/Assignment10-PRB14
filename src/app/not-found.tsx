import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ErrorHarvestIllustration } from "@/components/shared/Illustrations";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F5] text-[#0D110D]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="max-w-lg w-full text-center">
          <ErrorHarvestIllustration className="w-44 h-44 mx-auto mb-6" />
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#132A17] mb-3">
            Error 404
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#0D110D] mb-3">
            This aisle could not be found
          </h1>
          <p className="text-sm text-[#646B64] leading-relaxed mb-8">
            The harvest link or product page you requested may have moved or is no longer listed in the current season.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#0D110D] text-[#FFFFFF] px-6 py-3 rounded-full text-xs font-semibold hover:bg-[#132A17] transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Return Home</span>
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-[#FFFFFF] text-[#0D110D] px-6 py-3 rounded-full text-xs font-semibold hover:bg-[#F2F3EF] transition-colors"
            >
              <ShoppingBag size={14} />
              <span>Browse Shop</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
