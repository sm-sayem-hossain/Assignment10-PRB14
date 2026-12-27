import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ErrorHarvestIllustration } from "@/components/shared/Illustrations";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#19221B]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="max-w-lg w-full text-center">
          <ErrorHarvestIllustration className="w-44 h-44 mx-auto mb-6" />
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#4E6B50] mb-3">
            Error 404
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#19221B] mb-3">
            This aisle could not be found
          </h1>
          <p className="text-sm text-[#59665B] leading-relaxed mb-8">
            The harvest link or product page you requested may have moved or is no longer listed in the current season.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#19221B] text-[#FFFFFF] px-6 py-3 rounded-full text-xs font-semibold hover:bg-[#1E2F20] transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Return Home</span>
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-[#F6F7F6] text-[#19221B] px-6 py-3 rounded-full text-xs font-semibold hover:bg-[#ECEEED] transition-colors"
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
