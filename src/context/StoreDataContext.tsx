"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_TRANSACTIONS,
} from "@/data/groceries";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type {
  Coupon,
  DeliveryAddress,
  GroceryProduct,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProductReview,
  Transaction,
} from "@/types";

interface CreateOrderInput {
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  deliveryInfo: DeliveryAddress;
}

interface StoreDataContextValue {
  products: GroceryProduct[];
  orders: Order[];
  transactions: Transaction[];
  coupons: Coupon[];
  reviews: ProductReview[];
  addProduct: (
    data: Omit<GroceryProduct, "id" | "rating" | "reviewsCount" | "createdAt">
  ) => GroceryProduct;
  updateProduct: (id: string, updates: Partial<GroceryProduct>) => void;
  deleteProduct: (id: string) => void;
  createOrder: (input: CreateOrderInput) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderPayment: (orderId: string, paymentStatus: PaymentStatus) => void;
  createCoupon: (coupon: Omit<Coupon, "id" | "usedCount">) => void;
  toggleCoupon: (couponId: string) => void;
  validateCoupon: (
    code: string,
    subtotal: number
  ) => { valid: boolean; discount: number; coupon?: Coupon; message: string };
  addReview: (input: {
    productId: string;
    userId: string;
    userName: string;
    userAvatar: string;
    rating: number;
    comment: string;
  }) => Promise<{ ok: boolean; review?: ProductReview; error?: string }>;
  refreshProductReviews: (productId: string) => Promise<void>;
  hasPurchasedProduct: (userId: string, productId: string) => boolean;
}

const StoreDataContext = createContext<StoreDataContextValue | null>(null);

export function StoreDataProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthReady } = useAuth();

  const [products, setProducts] = useState<GroceryProduct[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [transactions, setTransactions] =
    useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [reviews, setReviews] = useState<ProductReview[]>(INITIAL_REVIEWS);

  const loadPublicData = useCallback(async () => {
    try {
      const [prodRes, cpnRes, revRes] = await Promise.all([
        apiFetch<{ success?: boolean; products?: GroceryProduct[] }>(
          "/api/products?limit=100",
          { skipAuth: true }
        ),
        apiFetch<{ success?: boolean; coupons?: Coupon[] }>("/api/coupons", {
          skipAuth: true,
        }),
        apiFetch<{ success?: boolean; reviews?: ProductReview[] }>("/api/reviews", {
          skipAuth: true,
        }),
      ]);

      if (prodRes.ok && Array.isArray(prodRes.data.products) && prodRes.data.products.length > 0) {
        setProducts(prodRes.data.products);
      }
      if (cpnRes.ok && Array.isArray(cpnRes.data.coupons)) {
        setCoupons(cpnRes.data.coupons);
      }
      if (revRes.ok && Array.isArray(revRes.data.reviews)) {
        setReviews(revRes.data.reviews);
      }
    } catch {}
  }, []);

  const loadRoleData = useCallback(async (role: string) => {
    try {
      if (role === "admin") {
        const [txRes, analyticsRes] = await Promise.all([
          apiFetch<{ success?: boolean; transactions?: Transaction[] }>(
            "/api/admin/transactions"
          ),
          apiFetch<{ success?: boolean; recentOrders?: Order[] }>(
            "/api/analytics/admin"
          ),
        ]);
        if (txRes.ok && Array.isArray(txRes.data.transactions)) {
          setTransactions(txRes.data.transactions);
        }
        if (analyticsRes.ok && Array.isArray(analyticsRes.data.recentOrders)) {
          setOrders(analyticsRes.data.recentOrders);
        }
      } else if (role === "manager") {
        const ordRes = await apiFetch<{ success?: boolean; orders?: Order[] }>(
          "/api/manager/orders"
        );
        if (ordRes.ok && Array.isArray(ordRes.data.orders)) {
          setOrders(ordRes.data.orders);
        }
      } else {
        const ordRes = await apiFetch<{ success?: boolean; orders?: Order[] }>(
          "/api/orders/my"
        );
        if (ordRes.ok && Array.isArray(ordRes.data.orders)) {
          setOrders(ordRes.data.orders);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void loadPublicData();
    });
  }, [loadPublicData]);

  useEffect(() => {
    if (!isAuthReady || !user) return;
    queueMicrotask(() => {
      void loadRoleData(user.role);
    });
  }, [isAuthReady, user, loadRoleData]);

  const addProduct = (
    data: Omit<GroceryProduct, "id" | "rating" | "reviewsCount" | "createdAt">
  ): GroceryProduct => {
    const tempId = `gb-${Date.now()}`;
    const optimistic: GroceryProduct = {
      ...data,
      id: tempId,
      rating: 4.8,
      reviewsCount: 0,
      createdAt: new Date().toISOString(),
    };
    setProducts((prev) => [optimistic, ...prev]);

    void apiFetch<{ success?: boolean; product?: GroceryProduct }>("/api/products", {
      method: "POST",
      body: JSON.stringify({
        name: data.name,
        category: data.category,
        description: data.description,
        image: data.image,
        unit: data.unit,
        price: data.price,
        discountPrice: data.discountPrice,
        stock: data.stock,
        origin: data.origin,
        shelfLife: data.shelfLife,
        organic: data.organic,
        featured: data.featured ?? false,
        nutritionHighlight: data.nutritionHighlight,
      }),
    }).then((res) => {
      if (res.ok && res.data.product) {
        setProducts((prev) =>
          prev.map((p) => (p.id === tempId ? res.data.product! : p))
        );
      }
    });

    return optimistic;
  };

  const updateProduct = (id: string, updates: Partial<GroceryProduct>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );

    void apiFetch<{ success?: boolean; product?: GroceryProduct }>(
      `/api/products/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(updates),
      }
    ).then((res) => {
      if (res.ok && res.data.product) {
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? res.data.product! : p))
        );
      }
    });
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    void apiFetch(`/api/products/${id}`, { method: "DELETE" });
  };

  const createOrder = (input: CreateOrderInput): Order => {
    const primaryItem = input.items[0];
    const orderNumber = `GB-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    const prefix =
      input.paymentMethod === "SSLCommerz"
        ? "SSL"
        : input.paymentMethod === "Stripe"
        ? "STRP"
        : "COD";
    const transactionId = `${prefix}-${Date.now().toString().slice(-8)}`;
    const now = new Date().toISOString();

    const optimisticOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerId: input.customerId,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      storeId: primaryItem?.storeId ?? "store-1",
      storeName: primaryItem?.storeName ?? "GreenValley Harvest",
      items: input.items,
      subtotal: input.subtotal,
      discount: input.discount,
      couponCode: input.couponCode,
      deliveryCharge: input.deliveryCharge,
      totalAmount: input.totalAmount,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentStatus,
      orderStatus: "Pending",
      transactionId,
      deliveryInfo: input.deliveryInfo,
      createdAt: now,
      updatedAt: now,
    };

    const newTransaction: Transaction = {
      id: `tx-${Date.now()}`,
      transactionId,
      orderNumber,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      storeName: optimisticOrder.storeName,
      amount: input.totalAmount,
      method: input.paymentMethod,
      paymentStatus: input.paymentStatus,
      timestamp: now,
    };

    setOrders((prev) => [optimisticOrder, ...prev]);
    setTransactions((prev) => [newTransaction, ...prev]);
    setProducts((prev) =>
      prev.map((product) => {
        const ordered = input.items.find((i) => i.productId === product.id);
        return ordered
          ? { ...product, stock: Math.max(0, product.stock - ordered.quantity) }
          : product;
      })
    );

    void apiFetch<{ success?: boolean; order?: Order; transaction?: Transaction }>(
      "/api/orders",
      {
        method: "POST",
        body: JSON.stringify({
          items: input.items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
          deliveryInfo: input.deliveryInfo,
          paymentMethod: input.paymentMethod,
          couponCode: input.couponCode,
        }),
      }
    ).then((res) => {
      if (res.ok && res.data.order) {
        setOrders((prev) =>
          prev.map((o) => (o.id === optimisticOrder.id ? res.data.order! : o))
        );
        if (res.data.transaction) {
          setTransactions((prev) =>
            prev.map((t) =>
              t.id === newTransaction.id ? res.data.transaction! : t
            )
          );
        }
        void loadPublicData();
      }
    });

    return optimisticOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, orderStatus: status, updatedAt: now } : o
      )
    );

    if (user?.role === "customer" && status === "Cancel") {
      void apiFetch(`/api/orders/${orderId}/cancel`, { method: "PATCH" });
    } else if (user?.role === "manager" || user?.role === "admin") {
      void apiFetch(`/api/manager/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
    }
  };

  const updateOrderPayment = (orderId: string, paymentStatus: PaymentStatus) => {
    const target = orders.find((o) => o.id === orderId);
    const now = new Date().toISOString();

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, paymentStatus, updatedAt: now } : o
      )
    );

    if (target) {
      setTransactions((prev) =>
        prev.map((t) =>
          t.orderNumber === target.orderNumber
            ? { ...t, paymentStatus, timestamp: now }
            : t
        )
      );
    }
  };

  const createCoupon = (coupon: Omit<Coupon, "id" | "usedCount">) => {
    const tempId = `cpn-${Date.now()}`;
    const optimistic: Coupon = {
      ...coupon,
      id: tempId,
      code: coupon.code.trim().toUpperCase(),
      usedCount: 0,
    };
    setCoupons((prev) => [optimistic, ...prev]);

    void apiFetch<{ success?: boolean; coupon?: Coupon }>("/api/coupons", {
      method: "POST",
      body: JSON.stringify(coupon),
    }).then((res) => {
      if (res.ok && res.data.coupon) {
        setCoupons((prev) =>
          prev.map((c) => (c.id === tempId ? res.data.coupon! : c))
        );
      }
    });
  };

  const toggleCoupon = (couponId: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === couponId ? { ...c, isActive: !c.isActive } : c))
    );

    void apiFetch<{ success?: boolean; coupon?: Coupon }>(
      `/api/coupons/${couponId}/toggle`,
      { method: "PATCH" }
    ).then((res) => {
      if (res.ok && res.data.coupon) {
        setCoupons((prev) =>
          prev.map((c) => (c.id === couponId ? res.data.coupon! : c))
        );
      }
    });
  };

  const validateCoupon = (code: string, subtotal: number) => {
    const normalized = code.trim().toUpperCase();
    const coupon = coupons.find((c) => c.code.toUpperCase() === normalized);

    if (!coupon) {
      return { valid: false, discount: 0, message: "Coupon code was not recognized." };
    }
    if (!coupon.isActive) {
      return { valid: false, discount: 0, message: "This coupon is currently paused." };
    }
    if (new Date(coupon.expiresAt).getTime() < Date.now()) {
      return { valid: false, discount: 0, message: "This coupon has expired." };
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      return { valid: false, discount: 0, message: "Usage limit reached for this coupon." };
    }
    if (subtotal < coupon.minOrderAmount) {
      return {
        valid: false,
        discount: 0,
        message: `Minimum order of ৳${coupon.minOrderAmount} required.`,
      };
    }

    const discount =
      coupon.discountType === "percent"
        ? Math.round((subtotal * coupon.value) / 100)
        : Math.min(subtotal, coupon.value);

    return {
      valid: true,
      discount,
      coupon,
      message: `${coupon.code} applied (saved ৳${discount}).`,
    };
  };

  const refreshProductReviews = useCallback(async (productId: string) => {
    try {
      const [revRes, prodRes] = await Promise.all([
        apiFetch<{ success?: boolean; reviews?: ProductReview[] }>(
          `/api/reviews/${encodeURIComponent(productId)}`,
          { skipAuth: true }
        ),
        apiFetch<{ success?: boolean; product?: GroceryProduct }>(
          `/api/products/${encodeURIComponent(productId)}`,
          { skipAuth: true }
        ),
      ]);
      if (revRes.ok && Array.isArray(revRes.data.reviews)) {
        setReviews((prev) => [
          ...revRes.data.reviews!,
          ...prev.filter((r) => r.productId !== productId),
        ]);
      }
      if (prodRes.ok && prodRes.data.product) {
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? prodRes.data.product! : p))
        );
      }
    } catch {}
  }, []);

  const addReview = async (input: {
    productId: string;
    userId: string;
    userName: string;
    userAvatar: string;
    rating: number;
    comment: string;
  }): Promise<{ ok: boolean; review?: ProductReview; error?: string }> => {
    try {
      const res = await apiFetch<{
        success?: boolean;
        review?: ProductReview;
        message?: string;
      }>("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          productId: input.productId,
          rating: input.rating,
          comment: input.comment.trim(),
        }),
      });

      if (!res.ok || !res.data.review) {
        return {
          ok: false,
          error: res.data.message || "Could not submit review.",
        };
      }

      const saved = res.data.review;
      setReviews((prev) => [saved, ...prev.filter((r) => r.id !== saved.id)]);
      void refreshProductReviews(input.productId);
      return { ok: true, review: saved };
    } catch {
      return {
        ok: false,
        error: "Unable to reach the review server. Please try again.",
      };
    }
  };

  const hasPurchasedProduct = (userId: string, productId: string) => {
    return orders.some(
      (o) =>
        o.customerId === userId &&
        o.orderStatus !== "Cancel" &&
        o.items.some((i) => i.productId === productId)
    );
  };

  return (
    <StoreDataContext.Provider
      value={{
        products,
        orders,
        transactions,
        coupons,
        reviews,
        addProduct,
        updateProduct,
        deleteProduct,
        createOrder,
        updateOrderStatus,
        updateOrderPayment,
        createCoupon,
        toggleCoupon,
        validateCoupon,
        addReview,
        refreshProductReviews,
        hasPurchasedProduct,
      }}
    >
      {children}
    </StoreDataContext.Provider>
  );
}

export function useStoreData() {
  const ctx = useContext(StoreDataContext);
  if (!ctx) {
    throw new Error("useStoreData must be used inside StoreDataProvider");
  }
  return ctx;
}
