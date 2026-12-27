"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ChevronRight,
  Clock,
  Heart,
  Leaf,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Truck,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/shared/ProductCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { DashboardSkeleton } from "@/components/shared/SkeletonLoaders";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatCurrency, getDiscountPercent } from "@/lib/utils";

const DETAIL_TABS = ["Origin & Storage", "Nutrition Notes", "Cold-Chain Delivery"] as const;
type DetailTab = (typeof DETAIL_TABS)[number];

const VIEWS = [
  { id: "full", label: "Full View", scale: 1 },
  { id: "texture", label: "Close Detail", scale: 1.55 },
  { id: "harvest", label: "Fresh Focus", scale: 1.9 },
];

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, stores, isAuthReady } = useAuth();
  const { products, reviews, addReview, hasPurchasedProduct } = useStoreData();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [quantity, setQuantity] = useState(1);
  const [activeView, setActiveView] = useState(0);
  const [hoverOrigin, setHoverOrigin] = useState({ x: 50, y: 50 });
  const [isHovering, setIsHovering] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("Origin & Storage");

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    if (isAuthReady && !user) {
      router.replace(`/login?redirect=/shop/${params.id}`);
    }
  }, [isAuthReady, user, router, params.id]);

  const product = useMemo(
    () => products.find((p) => p.id === params.id),
    [products, params.id]
  );

  const store = useMemo(
    () => stores.find((s) => s.id === product?.storeId),
    [stores, product]
  );

  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === params.id),
    [reviews, params.id]
  );

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter(
        (p) =>
          p.id !== product.id &&
          (p.category === product.category || p.storeId === product.storeId)
      )
      .slice(0, 4);
  }, [products, product]);

  if (!isAuthReady || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FFFFFF]">
        <Navbar />
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-5 md:px-10 py-14">
          <DashboardSkeleton />
        </main>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FFFFFF]">
        <Navbar />
        <main className="flex-1 max-w-[1100px] w-full mx-auto px-5 py-16">
          <EmptyState
            variant="products"
            title="Product could not be found"
            description="This item may have been removed by the store manager or is currently unavailable."
            actionLabel="Back to Shop"
            actionHref="/shop"
          />
        </main>
        <Footer />
      </div>
    );
  }

  const activePrice = product.discountPrice ?? product.price;
  const discountPct = getDiscountPercent(product.price, product.discountPrice);
  const favored = isInWishlist(product.id);
  const canReview = hasPurchasedProduct(user.id, product.id);
  const outOfStock = product.stock <= 0;

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    addReview({
      productId: product.id,
      userId: user.id,
      userName: user.name,
      userAvatar: user.photoUrl,
      rating: reviewRating,
      comment: reviewComment.trim(),
    });
    setReviewComment("");
    toast.success("Review published for verified purchase");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#19221B]">
      <Navbar />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-5 md:px-10 pt-6 sm:pt-10 pb-20">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#59665B] mb-8"
        >
          <Link href="/" className="hover:text-[#19221B] transition-colors">
            Home
          </Link>
          <ChevronRight size={13} />
          <Link href="/shop" className="hover:text-[#19221B] transition-colors">
            Shop
          </Link>
          <ChevronRight size={13} />
          <Link
            href={`/shop?category=${encodeURIComponent(product.category)}`}
            className="hover:text-[#19221B] transition-colors"
          >
            {product.category}
          </Link>
          <ChevronRight size={13} />
          <span className="text-[#19221B] font-semibold">{product.name}</span>
        </nav>

        {/* Main 2-Column Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Gallery */}
          <section className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
            <div
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setHoverOrigin({
                  x: ((e.clientX - rect.left) / rect.width) * 100,
                  y: ((e.clientY - rect.top) / rect.height) * 100,
                });
              }}
              className="relative w-full h-[360px] sm:h-[460px] rounded-[2.2rem] overflow-hidden bg-[#F6F7F6] cursor-zoom-in"
            >
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                style={{
                  transform: `scale(${isHovering ? 1.45 : VIEWS[activeView].scale})`,
                  transformOrigin: isHovering
                    ? `${hoverOrigin.x}% ${hoverOrigin.y}%`
                    : "50% 50%",
                }}
                className="object-cover transition-transform duration-300 ease-out"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>

            <div className="flex items-center gap-2.5">
              {VIEWS.map((view, idx) => (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setActiveView(idx)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    activeView === idx
                      ? "bg-[#19221B] text-[#FFFFFF]"
                      : "bg-[#F6F7F6] text-[#59665B] hover:text-[#19221B]"
                  }`}
                >
                  {view.label}
                </button>
              ))}
            </div>
          </section>

          {/* Information & Controls */}
          <section className="lg:col-span-6 space-y-7">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#59665B] mb-2.5">
                <span className="uppercase tracking-[0.2em] text-[#1E2F20]">
                  {product.category}
                </span>
                <span>·</span>
                <span>{product.unit}</span>
                {product.organic && (
                  <>
                    <span>·</span>
                    <span className="flex items-center gap-1 text-[#1E2F20]">
                      <Leaf size={12} />
                      Organic Harvest
                    </span>
                  </>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#19221B] mb-3">
                {product.name}
              </h1>

              <div className="flex items-center gap-4 text-xs text-[#59665B]">
                <span className="flex items-center gap-1 font-bold text-[#19221B]">
                  <Star size={14} className="fill-[#1E2F20] text-[#1E2F20]" />
                  {product.rating}
                </span>
                <span>{product.reviewsCount} customer reviews</span>
                <span>·</span>
                <span
                  className={`font-semibold ${
                    outOfStock ? "text-[#8C4742]" : "text-[#1E2F20]"
                  }`}
                >
                  {outOfStock
                    ? "Currently Out of Stock"
                    : `${product.stock} units available`}
                </span>
              </div>
            </div>

            {/* Pricing */}
            <div className="rounded-3xl bg-[#F6F7F6] p-5 sm:p-6 flex flex-wrap items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-3">
                <span className="font-mono-tabular text-3xl sm:text-4xl font-bold text-[#19221B]">
                  {formatCurrency(activePrice)}
                </span>
                {product.discountPrice && (
                  <span className="font-mono-tabular text-base line-through text-[#78857A]">
                    {formatCurrency(product.price)}
                  </span>
                )}
              </div>
              {discountPct > 0 && (
                <span className="text-xs font-bold text-[#4E6B50]">
                  Save {discountPct}% ({formatCurrency(product.price - activePrice)})
                </span>
              )}
            </div>

            <p className="text-sm text-[#374439] leading-relaxed">
              {product.description}
            </p>

            {/* Store Card */}
            <Link
              href={`/shop?store=${product.storeId}`}
              className="flex items-center justify-between p-4 rounded-3xl bg-[#F6F7F6]/75 hover:bg-[#ECEEED] transition-colors group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#1E2F20] text-[#FFFFFF] flex items-center justify-center">
                  <Store size={18} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#59665B] font-semibold">
                    Fulfilled by Partner Store
                  </p>
                  <p className="text-sm font-semibold text-[#19221B] group-hover:text-[#1E2F20] transition-colors">
                    {product.storeName}
                  </p>
                </div>
              </div>
              <div className="text-right text-xs text-[#59665B]">
                <span className="block font-semibold text-[#19221B]">
                  {store?.deliveryEta ?? "45 min"}
                </span>
                <span>{store?.location ?? "Dhaka Metro"}</span>
              </div>
            </Link>

            {/* Quantity & Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center gap-2 bg-[#F6F7F6] rounded-full p-1.5">
                <button
                  type="button"
                  disabled={quantity <= 1 || outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-full bg-[#FFFFFF] hover:bg-[#ECEEED] disabled:opacity-40 flex items-center justify-center text-[#19221B] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="font-mono-tabular text-sm font-bold w-8 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= product.stock || outOfStock}
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock, q + 1))
                  }
                  className="w-9 h-9 rounded-full bg-[#FFFFFF] hover:bg-[#ECEEED] disabled:opacity-40 flex items-center justify-center text-[#19221B] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, quantity)}
                className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2.5 bg-[#19221B] hover:bg-[#1E2F20] disabled:opacity-45 text-[#FFFFFF] px-7 py-4 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ShoppingBag size={16} />
                <span>
                  {outOfStock
                    ? "Out of Stock"
                    : `Add to Basket · ${formatCurrency(activePrice * quantity)}`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle wishlist"
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  favored
                    ? "bg-[#1E2F20] text-[#FFFFFF]"
                    : "bg-[#F6F7F6] text-[#19221B] hover:bg-[#ECEEED]"
                }`}
              >
                <Heart size={17} className={favored ? "fill-[#FFFFFF]" : ""} />
              </button>
            </div>

            {/* Editorial Info Tabs (Borderless) */}
            <div className="pt-4">
              <div className="flex flex-wrap gap-2 mb-4">
                {DETAIL_TABS.map((tab) => {
                  const active = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "text-[#FFFFFF]"
                          : "bg-[#F6F7F6] text-[#59665B] hover:text-[#19221B]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="product-tab-pill"
                          className="absolute inset-0 rounded-full bg-[#1E2F20] -z-0"
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10">{tab}</span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-3xl bg-[#F6F7F6]/75 p-5 text-xs sm:text-sm text-[#374439] leading-relaxed">
                {activeTab === "Origin & Storage" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-[#59665B] block">
                        Sourcing Origin
                      </span>
                      <span className="font-bold text-[#19221B]">{product.origin}</span>
                    </div>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-[#59665B] block">
                        Recommended Shelf Life
                      </span>
                      <span className="font-bold text-[#19221B]">{product.shelfLife}</span>
                    </div>
                  </div>
                )}
                {activeTab === "Nutrition Notes" && (
                  <p>
                    {product.nutritionHighlight ||
                      "Packed cleanly without artificial preservatives or wax coatings."}
                  </p>
                )}
                {activeTab === "Cold-Chain Delivery" && (
                  <div className="flex flex-wrap gap-6 text-xs font-medium">
                    <span className="flex items-center gap-2">
                      <Truck size={15} className="text-[#1E2F20]" />
                      45-min insulated dispatch
                    </span>
                    <span className="flex items-center gap-2">
                      <Clock size={15} className="text-[#1E2F20]" />
                      Morning & evening delivery windows
                    </span>
                    <span className="flex items-center gap-2">
                      <ShieldCheck size={15} className="text-[#1E2F20]" />
                      Same-day freshness replacement
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Verified Reviews Section (Bonus 3) */}
        <section className="mt-16 sm:mt-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 rounded-[2rem] bg-[#F6F7F6] p-6 sm:p-8 space-y-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#59665B] block mb-1">
                  Verified Feedback
                </span>
                <h2 className="text-2xl font-semibold tracking-tight text-[#19221B]">
                  Ratings & Reviews
                </h2>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="font-mono-tabular text-4xl font-bold text-[#19221B]">
                  {product.rating}
                </span>
                <span className="text-xs text-[#59665B]">
                  out of 5.0 ({productReviews.length} verified notes)
                </span>
              </div>

              {canReview ? (
                <form onSubmit={handleSubmitReview} className="space-y-4 pt-2">
                  <div>
                    <span className="text-xs font-semibold text-[#19221B] block mb-2">
                      Your Rating
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1 cursor-pointer"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            size={18}
                            className={
                              star <= reviewRating
                                ? "fill-[#1E2F20] text-[#1E2F20]"
                                : "text-[#B6B5AE]"
                            }
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share freshness, taste, or packaging notes..."
                    className="w-full rounded-2xl bg-[#FFFFFF] p-3.5 text-xs text-[#19221B] placeholder:text-[#6D7A6F] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-[#1E2F20] text-[#FFFFFF] text-xs font-bold hover:bg-[#19221B] transition-colors cursor-pointer"
                  >
                    Publish Review
                  </button>
                </form>
              ) : (
                <p className="text-xs text-[#59665B] leading-relaxed bg-[#FFFFFF] rounded-2xl p-4">
                  Only customers who have purchased this item can submit a verified review. Complete an order containing {product.name} to share feedback.
                </p>
              )}
            </div>

            <div className="lg:col-span-7 space-y-4">
              {productReviews.length === 0 ? (
                <div className="rounded-[2rem] bg-[#F6F7F6]/60 p-8 text-center text-sm text-[#59665B]">
                  No reviews yet for {product.name}. Be the first verified customer to share feedback.
                </div>
              ) : (
                productReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-3xl bg-[#F6F7F6]/75 p-5 sm:p-6 flex items-start gap-4"
                  >
                    <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 bg-[#ECEEED]">
                      <Image
                        src={rev.userAvatar}
                        alt={rev.userName}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-bold text-[#19221B]">
                          {rev.userName}
                        </span>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star
                              key={i}
                              size={12}
                              className="fill-[#1E2F20] text-[#1E2F20]"
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-[#374439] leading-relaxed">
                        {rev.comment}
                      </p>
                      <span className="text-[10px] text-[#6D7A6F] mt-2 block">
                        Verified Purchase ·{" "}
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16 sm:mt-20">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#19221B] mb-6">
              More From This Market
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} tone="light" />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
