"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImagePlus, Plus } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { uploadImageToImgBB } from "@/lib/imgbb";
import type { GroceryCategory } from "@/types";

const CATEGORIES: GroceryCategory[] = [
  "Fresh Produce",
  "Dairy & Eggs",
  "Bakery & Grains",
  "Meat & Seafood",
  "Pantry Essentials",
  "Beverages",
  "Artisan Snacks",
];

export default function ManagerAddProductPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { addProduct } = useStoreData();

  const [name, setName] = useState("");
  const [category, setCategory] = useState<GroceryCategory>("Fresh Produce");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [unit, setUnit] = useState("500g");
  const [stock, setStock] = useState("25");
  const [origin, setOrigin] = useState("Local Partner Farm");
  const [image, setImage] = useState(
    "https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&auto=format&fit=crop&q=80"
  );
  const [organic, setOrganic] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    const res = await uploadImageToImgBB(file);
    setUploadingImage(false);
    if (res.ok && res.url) {
      setImage(res.url);
      toast.success("Image uploaded to ImgBB");
    } else {
      toast.error(res.error || "Image upload failed");
    }
    e.target.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const regularPrice = Number(price);
    const discPrice = discountPrice ? Number(discountPrice) : undefined;
    if (!regularPrice || regularPrice <= 0) {
      toast.error("Please provide a valid positive price.");
      return;
    }
    if (discPrice && discPrice >= regularPrice) {
      toast.error("Discounted price should be lower than regular price.");
      return;
    }

    addProduct({
      name: name.trim(),
      category,
      description: description.trim(),
      image: image.trim(),
      storeId: user.storeId || "store-1",
      storeName: user.storeName || "GreenValley Harvest",
      unit: unit.trim(),
      price: regularPrice,
      discountPrice: discPrice,
      stock: Math.max(0, Number(stock) || 0),
      origin: origin.trim() || "Local Farm",
      shelfLife: "5–7 days chilled",
      organic,
      featured: false,
    });

    toast.success(`${name.trim()} added to ${user.storeName || "your store"}`);
    router.push("/dashboard/manager/store");
  };

  return (
    <DashboardShell
      allowedRole="manager"
      title="Add New Product"
      subtitle="Publish fresh produce or pantry stock directly to your store catalogue"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 rounded-[24px] bg-card p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Product Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Organic Red Bell Peppers"
                className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/35"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Grocery Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GroceryCategory)}
                className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Store Name
              </label>
              <input
                type="text"
                readOnly
                value={user?.storeName || "GreenValley Harvest"}
                className="w-full rounded-2xl bg-bg/60 px-4 py-3 text-sm font-semibold text-mute focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Unit / Weight
              </label>
              <input
                type="text"
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="e.g. 500g, 1 kg, 1 Litre"
                className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/35"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Regular Price (৳)
              </label>
              <input
                type="number"
                required
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="280"
                className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/35"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Discounted Price (Optional)
              </label>
              <input
                type="number"
                min={1}
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="240"
                className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/35"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Stock Quantity
              </label>
              <input
                type="number"
                required
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Product Image URL
              </label>
              <input
                type="url"
                required
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Or Upload to ImgBB
              </label>
              <label className="flex items-center justify-center gap-2 rounded-2xl bg-bg hover:bg-green/25 px-4 py-3 text-xs font-semibold text-ink cursor-pointer transition-colors">
                <ImagePlus size={15} className="text-lime" />
                <span>{uploadingImage ? "Uploading..." : "Choose Image File"}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
                Harvest Origin
              </label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
              />
            </div>

            <label className="flex items-center gap-3 pt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={organic}
                onChange={(e) => setOrganic(e.target.checked)}
                className="w-4 h-4 accent-[#b8f26a]"
              />
              <span className="text-xs font-semibold text-ink">
                Certified Organic Harvest
              </span>
            </label>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-2">
              Product Description
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe freshness, tasting notes, and packaging..."
              className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/35"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-green hover:bg-green-dark text-white px-7 py-4 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <Plus size={15} />
            <span>Add Product</span>
          </button>
        </form>

        {/* Live Card Preview */}
        <div className="lg:col-span-4 rounded-[24px] bg-green text-white p-5 space-y-4">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-lime block">
            Live Storefront Preview
          </span>
          <div className="relative w-full h-56 rounded-2xl overflow-hidden bg-bg">
            <Image
              src={image}
              alt={name || "Preview"}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
          <div>
            <p className="text-[11px] text-white/80">
              {user?.storeName || "GreenValley Harvest"} · {unit || "500g"}
            </p>
            <h3 className="text-base font-bold text-white mt-1">
              {name || "Your Grocery Item"}
            </h3>
            <p className="font-mono-tabular text-xl font-semibold text-lime mt-2">
              ৳{discountPrice || price || "0"}
            </p>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
