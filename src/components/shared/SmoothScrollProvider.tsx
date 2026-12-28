"use client";

import React, { useCallback, useEffect } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { useReducedMotion } from "framer-motion";
import { NAVBAR_HEIGHT } from "@/components/shared/MotionPrimitives";

export function useSmoothScrollTo() {
  const lenis = useLenis();
  const prefersReduced = useReducedMotion();

  return useCallback(
    (target: string | HTMLElement | null, extraOffset = 0) => {
      if (typeof window === "undefined" || !target) return;
      const offset = -(NAVBAR_HEIGHT + extraOffset);

      if (lenis) {
        lenis.scrollTo(target, {
          offset,
          immediate: Boolean(prefersReduced),
          duration: prefersReduced ? 0 : 0.9,
        });
        return;
      }

      const el =
        typeof target === "string"
          ? document.querySelector<HTMLElement>(target)
          : target;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReduced ? "auto" : "smooth",
      });
    },
    [lenis, prefersReduced]
  );
}

function AnchorScrollHandler() {
  const scrollTo = useSmoothScrollTo();

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;

      let hash = "";
      if (href.startsWith("#") && href.length > 1) {
        hash = href;
      } else if (href.startsWith("/#") && window.location.pathname === "/") {
        hash = href.slice(1);
      } else {
        return;
      }

      const targetEl = document.querySelector<HTMLElement>(hash);
      if (!targetEl) return;

      e.preventDefault();
      scrollTo(targetEl, 12);
      if (window.location.hash !== hash) {
        window.history.pushState(null, "", hash);
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [scrollTo]);

  return null;
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <>
        <AnchorScrollHandler />
        {children}
      </>
    );
  }

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
      }}
    >
      <AnchorScrollHandler />
      {children}
    </ReactLenis>
  );
}
