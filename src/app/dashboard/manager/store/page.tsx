"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { useStoreData } from "@/context/StoreDataContext";
import { formatCurrency } from "@/lib/utils";
import type { GroceryProduct } from "@/types";

export default function ManagerMyStorePage() {
  const { user } = useAuth();
  const { products, updateProduct, deleteProduct } = useStoreData();
  const [editing, setEditing] = useState<GroceryProduct | null>(null);

  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDiscountPrice, setEditDiscountPrice] = useState("");
  const [editStock, setEditStock] = useState("");
  const [editUnit, setEditUnit] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const storeProducts = useMemo(
    () => products.filter((p) => p.storeId === user?.storeId),
    [products, user?.storeId]
  );

  const openEditModal = (product: GroceryProduct) => {
    setEditing(product);
    setEditName(product.name);
    setEditPrice(String(product.price));
    setEditDiscountPrice(product.discountPrice ? String(product.discountPrice) : "");
    setEditStock(String(product.stock));
    setEditUnit(product.unit);
    setEditDescription(product.description);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateProduct(editing.id, {
      name: editName.trim() || editing.name,
      price: Number(editPrice) || editing.price,
      discountPrice: editDiscountPrice ? Number(editDiscountPrice) : undefined,
      stock: Math.max(0, Number(editStock) || 0),
      unit: editUnit.trim() || editing.unit,
      description: editDescription.trim() || editing.description,
    });
    toast.success(`Updated ${editName.trim() || editing.name}`);
    setEditing(null);
  };

  const handleDelete = (product: GroceryProduct) => {
    deleteProduct(product.id);
    toast.message(`Removed ${product.name} from your store`);
  };

  return (
    <DashboardShell
      allowedRole="manager"
      title="My Store Inventory"
      subtitle={`Managing products strictly for ${user?.storeName || "your assigned store"}`}
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <Link
            href="/dashboard/manager/add-product"
            className="inline-flex items-center gap-2 bg-green hover:bg-green-dark text-white px-5 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
          >
            <Plus size={14} />
            <span>Add New Product</span>
          </Link>
        </div>

        {storeProducts.length === 0 ? (
          <EmptyState
            variant="products"
            title="No products listed in your store yet"
            description="Add fresh produce, dairy, or pantry groceries so customers can start ordering from your store."
            actionLabel="Add First Product"
            actionHref="/dashboard/manager/add-product"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {storeProducts.map((product) => (
              <div
                key={product.id}
                className="rounded-[22px] bg-card p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex gap-4 items-center">
                  <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-bg shrink-0">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-mute">
                      {product.category} · {product.unit}
                    </p>
                    <h3 className="text-base font-semibold text-ink line-clamp-1">
                      {product.name}
                    </h3>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="font-mono-tabular text-base font-bold text-ink">
                        {formatCurrency(product.discountPrice ?? product.price)}
                      </span>
                      {product.discountPrice && (
                        <span className="font-mono-tabular text-xs line-through text-mute">
                          {formatCurrency(product.price)}
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[11px] font-semibold mt-1 ${
                        product.stock === 0
                          ? "text-[#f0707a]"
                          : product.stock <= 6
                          ? "text-[#f2b632]"
                          : "text-lime"
                      }`}
                    >
                      {product.stock === 0
                        ? "Out of Stock"
                        : `${product.stock} in stock`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(product)}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-bg hover:bg-green hover:text-white text-ink py-2.5 rounded-full text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Edit3 size={13} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(product)}
                    className="w-10 h-10 rounded-full bg-bg hover:bg-[#f0707a]/20 text-mute hover:text-[#f0707a] flex items-center justify-center transition-colors cursor-pointer"
                    aria-label={`Delete ${product.name}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Product Modal */}
      <AnimatePresence>
        {editing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditing(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="relative z-10 w-full max-w-lg rounded-[26px] bg-card p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold text-ink">
                  Edit Product
                </h2>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="w-8 h-8 rounded-full bg-bg text-ink flex items-center justify-center cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-1.5">
                    Product Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-1.5">
                      Price (৳)
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-1.5">
                      Discounted Price
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editDiscountPrice}
                      onChange={(e) => setEditDiscountPrice(e.target.value)}
                      placeholder="Optional"
                      className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink placeholder:text-mute focus:outline-none focus:ring-2 focus:ring-lime/35"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-1.5">
                      Unit
                    </label>
                    <input
                      type="text"
                      required
                      value={editUnit}
                      onChange={(e) => setEditUnit(e.target.value)}
                      className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-1.5">
                      Stock Quantity
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editStock}
                      onChange={(e) => setEditStock(e.target.value)}
                      className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-[0.14em] text-mute block mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-lime/35"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-green hover:bg-green-dark text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Save Product Changes
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardShell>
  );
}
