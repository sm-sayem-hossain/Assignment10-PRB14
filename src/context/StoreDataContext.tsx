"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_TRANSACTIONS,
} from "@/data/groceries";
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
  }) => void;
  hasPurchasedProduct: (userId: string, productId: string) => boolean;
}

const StoreDataContext = createContext<StoreDataContextValue | null>(null);

const KEY_PRODUCTS = "gb_products_v2";
const KEY_ORDERS = "gb_orders_v1";
const KEY_TRANSACTIONS = "gb_transactions_v1";
const KEY_COUPONS = "gb_coupons_v1";
const KEY_REVIEWS = "gb_reviews_v1";

export function StoreDataProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<GroceryProduct[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [transactions, setTransactions] =
    useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [reviews, setReviews] = useState<ProductReview[]>(INITIAL_REVIEWS);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const p = localStorage.getItem(KEY_PRODUCTS);
        const o = localStorage.getItem(KEY_ORDERS);
        const t = localStorage.getItem(KEY_TRANSACTIONS);
        const c = localStorage.getItem(KEY_COUPONS);
        const r = localStorage.getItem(KEY_REVIEWS);

        if (p) setProducts(JSON.parse(p));
        if (o) setOrders(JSON.parse(o));
        if (t) setTransactions(JSON.parse(t));
        if (c) setCoupons(JSON.parse(c));
        if (r) setReviews(JSON.parse(r));
      } catch {}
    });
  }, []);

  const persist = <T,>(key: string, data: T, setter: (v: T) => void) => {
    setter(data);
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {}
  };

  const addProduct = (
    data: Omit<GroceryProduct, "id" | "rating" | "reviewsCount" | "createdAt">
  ): GroceryProduct => {
    const created: GroceryProduct = {
      ...data,
      id: `gb-${Date.now()}`,
      rating: 4.8,
      reviewsCount: 0,
      createdAt: new Date().toISOString(),
    };
    persist(KEY_PRODUCTS, [created, ...products], setProducts);
    return created;
  };

  const updateProduct = (id: string, updates: Partial<GroceryProduct>) => {
    persist(
      KEY_PRODUCTS,
      products.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      setProducts
    );
  };

  const deleteProduct = (id: string) => {
    persist(
      KEY_PRODUCTS,
      products.filter((p) => p.id !== id),
      setProducts
    );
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

    const newOrder: Order = {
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
      storeName: newOrder.storeName,
      amount: input.totalAmount,
      method: input.paymentMethod,
      paymentStatus: input.paymentStatus,
      timestamp: now,
    };

    persist(KEY_ORDERS, [newOrder, ...orders], setOrders);
    persist(KEY_TRANSACTIONS, [newTransaction, ...transactions], setTransactions);

    // Decrement product stock cleanly
    const updatedProducts = products.map((product) => {
      const ordered = input.items.find((item) => item.productId === product.id);
      if (!ordered) return product;
      return { ...product, stock: Math.max(0, product.stock - ordered.quantity) };
    });
    persist(KEY_PRODUCTS, updatedProducts, setProducts);

    if (input.couponCode) {
      persist(
        KEY_COUPONS,
        coupons.map((c) =>
          c.code.toUpperCase() === input.couponCode?.toUpperCase()
            ? { ...c, usedCount: c.usedCount + 1 }
            : c
        ),
        setCoupons
      );
    }

    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const now = new Date().toISOString();
    persist(
      KEY_ORDERS,
      orders.map((o) =>
        o.id === orderId ? { ...o, orderStatus: status, updatedAt: now } : o
      ),
      setOrders
    );
  };

  const updateOrderPayment = (orderId: string, paymentStatus: PaymentStatus) => {
    const target = orders.find((o) => o.id === orderId);
    const now = new Date().toISOString();

    persist(
      KEY_ORDERS,
      orders.map((o) =>
        o.id === orderId ? { ...o, paymentStatus, updatedAt: now } : o
      ),
      setOrders
    );

    if (target) {
      persist(
        KEY_TRANSACTIONS,
        transactions.map((t) =>
          t.orderNumber === target.orderNumber
            ? { ...t, paymentStatus, timestamp: now }
            : t
        ),
        setTransactions
      );
    }
  };

  const createCoupon = (coupon: Omit<Coupon, "id" | "usedCount">) => {
    const created: Coupon = {
      ...coupon,
      id: `cpn-${Date.now()}`,
      code: coupon.code.trim().toUpperCase(),
      usedCount: 0,
    };
    persist(KEY_COUPONS, [created, ...coupons], setCoupons);
  };

  const toggleCoupon = (couponId: string) => {
    persist(
      KEY_COUPONS,
      coupons.map((c) => (c.id === couponId ? { ...c, isActive: !c.isActive } : c)),
      setCoupons
    );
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

  const addReview = (input: {
    productId: string;
    userId: string;
    userName: string;
    userAvatar: string;
    rating: number;
    comment: string;
  }) => {
    const newReview: ProductReview = {
      id: `rev-${Date.now()}`,
      ...input,
      createdAt: new Date().toISOString(),
      verifiedPurchase: true,
    };
    const nextReviews = [newReview, ...reviews];
    persist(KEY_REVIEWS, nextReviews, setReviews);

    const productReviews = nextReviews.filter((r) => r.productId === input.productId);
    const avgRating =
      productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;

    updateProduct(input.productId, {
      rating: Number(avgRating.toFixed(1)),
      reviewsCount: productReviews.length,
    });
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
