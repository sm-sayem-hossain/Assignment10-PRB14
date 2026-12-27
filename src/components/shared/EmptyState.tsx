import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  EmptyBasketIllustration,
  EmptyOrdersIllustration,
  EmptySearchIllustration,
} from "@/components/shared/Illustrations";

type EmptyVariant = "cart" | "search" | "orders" | "products" | "transactions" | "wishlist";

interface EmptyStateProps {
  variant: EmptyVariant;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  variant,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  const renderIllustration = () => {
    if (variant === "cart" || variant === "wishlist") {
      return <EmptyBasketIllustration className="w-36 h-36 mx-auto mb-5" />;
    }
    if (variant === "orders" || variant === "transactions") {
      return <EmptyOrdersIllustration className="w-36 h-36 mx-auto mb-5" />;
    }
    return <EmptySearchIllustration className="w-36 h-36 mx-auto mb-5" />;
  };

  return (
    <div className="w-full py-16 px-6 rounded-[2rem] bg-[#EEF2EC]/75 text-center flex flex-col items-center justify-center">
      {renderIllustration()}
      <h3 className="text-xl font-bold tracking-tight text-[#19221B] mb-2">
        {title}
      </h3>
      <p className="text-sm text-[#59665B] max-w-md leading-relaxed mb-6">
        {description}
      </p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-2 bg-[#19221B] text-[#FFFFFF] text-xs font-semibold tracking-wide px-6 py-3 rounded-full hover:bg-[#1E2F20] transition-colors"
        >
          <span>{actionLabel}</span>
          <ArrowRight size={14} />
        </Link>
      )}
      {actionLabel && !actionHref && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-2 bg-[#19221B] text-[#FFFFFF] text-xs font-semibold tracking-wide px-6 py-3 rounded-full hover:bg-[#1E2F20] transition-colors cursor-pointer"
        >
          <span>{actionLabel}</span>
          <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
}
