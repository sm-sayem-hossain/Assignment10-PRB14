import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-BD")}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getDiscountPercent(price: number, discountPrice?: number): number {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

export function getCategoryTintVar(category: string): string {
  switch (category) {
    case "Fresh Produce":
      return "var(--tint-vegetable)";
    case "Dairy & Eggs":
      return "var(--tint-dairy)";
    case "Bakery & Grains":
      return "var(--tint-bakery)";
    case "Meat & Seafood":
      return "var(--tint-meat)";
    case "Beverages":
      return "var(--tint-drinks)";
    case "Pantry Essentials":
      return "var(--tint-fruit)";
    case "Artisan Snacks":
      return "var(--tint-bakery)";
    default:
      return "var(--tint-vegetable)";
  }
}

export const OFFER_CARD_COLORS = [
  "var(--offer-1)",
  "var(--offer-2)",
  "var(--offer-3)",
] as const;
