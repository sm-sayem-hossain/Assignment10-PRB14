"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  animate,
} from "framer-motion";

/**
 * Shared Motion System Tokens
 * Edit here to tune feel across the entire app.
 */
export const NAVBAR_HEIGHT = 72;
export const MOTION_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const MOTION_DURATION = 0.8;
export const REVEAL_Y = 48;
export const REVEAL_SCALE = 0.95;
export const REVEAL_BLUR_DESKTOP = 12;
export const REVEAL_BLUR_MOBILE = 6;
export const EXIT_OPACITY = 0.2;
export const EXIT_BLUR_DESKTOP = 8;
export const EXIT_BLUR_MOBILE = 4;
export const EXIT_Y = -30;
export const STAGGER_GRID_DELAY = 0.08;
export const STAGGER_WORD_DELAY = 0.06;
export const PARAGRAPH_DELAY = 0.15;
export const PRESS_TAP = { scale: 0.95 };

/**
 * Hydration-safe mobile detector (< 768px) to lighten blur on mobile GPUs.
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}

/**
 * Hydration-safe responsive column count for row-by-row grid stagger.
 */
export function useGridColumns(base = 2, md = base, lg = 4): number {
  const [cols, setCols] = useState(lg);

  useEffect(() => {
    const mqLg = window.matchMedia("(min-width: 1024px)");
    const mqMd = window.matchMedia("(min-width: 768px)");
    const update = () => {
      if (mqLg.matches) setCols(lg);
      else if (mqMd.matches) setCols(md);
      else setCols(base);
    };
    update();
    mqLg.addEventListener("change", update);
    mqMd.addEventListener("change", update);
    return () => {
      mqLg.removeEventListener("change", update);
      mqMd.removeEventListener("change", update);
    };
  }, [base, md, lg]);

  return cols;
}

/**
 * Single shared passive scroll-bottom listener so dozens of cards
 * don't attach individual window scroll listeners.
 */
type BottomListener = () => void;
const bottomListeners = new Set<BottomListener>();
let bottomListenerAttached = false;
let bottomRafPending = false;

function handleSharedBottomScroll() {
  if (bottomRafPending) return;
  bottomRafPending = true;
  requestAnimationFrame(() => {
    bottomRafPending = false;
    const nearBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 48;
    if (nearBottom) {
      bottomListeners.forEach((cb) => cb());
    }
  });
}

function subscribeBottomGuard(cb: BottomListener) {
  bottomListeners.add(cb);
  if (!bottomListenerAttached && typeof window !== "undefined") {
    bottomListenerAttached = true;
    window.addEventListener("scroll", handleSharedBottomScroll, {
      passive: true,
    });
  }
  return () => {
    bottomListeners.delete(cb);
    if (bottomListeners.size === 0 && bottomListenerAttached) {
      bottomListenerAttached = false;
      window.removeEventListener("scroll", handleSharedBottomScroll);
    }
  };
}

/**
 * Tracks whether a non-transformed wrapper element is revealed:
 * - Becomes visible as soon as it enters the viewport (no negative bottom margin so bottom content always hits 100%).
 * - Stays visible while above the viewport (so the scroll-linked exit layer owns top fade/blur/y and smooth restore).
 * - Resets to hidden only when it exits below the bottom of the viewport, so scrolling back down replays the reveal.
 */
function useViewportReveal(
  ref: React.RefObject<HTMLElement | null>,
  trigger: "view" | "mount"
): boolean {
  const [isVisible, setIsVisible] = useState(trigger === "mount");

  useEffect(() => {
    if (trigger === "mount") {
      return;
    }

    const el = ref.current;
    if (!el) return;

    const checkImmediate = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 48;
      if (rect.top < vh || nearBottom) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    checkImmediate();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
          } else {
            const bottomBoundary =
              entry.rootBounds?.bottom ?? window.innerHeight;
            if (entry.boundingClientRect.top >= bottomBoundary - 2) {
              setIsVisible(false);
            } else if (entry.boundingClientRect.bottom <= 2) {
              setIsVisible(true);
            }
          }
        }
      },
      { threshold: 0, rootMargin: "0px 0px 0px 0px" }
    );

    observer.observe(el);

    const unsubscribeBottom = subscribeBottomGuard(() => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 80) {
        setIsVisible(true);
      }
    });

    return () => {
      observer.disconnect();
      unsubscribeBottom();
    };
  }, [ref, trigger]);

  return trigger === "mount" ? true : isVisible;
}

/**
 * Isolated scroll-linked top-exit layer.
 * Only mounted when exitOnScroll is true so non-exiting elements incur zero useScroll overhead.
 * Keeps filter as "none" when progress <= 0.01 so browsers don't allocate blur layers for idle cards.
 */
function ScrollExitLayer({
  targetRef,
  isMobile,
  className = "",
  children,
}: {
  targetRef: React.RefObject<HTMLElement | null>;
  isMobile: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const exitBlurMax = isMobile ? EXIT_BLUR_MOBILE : EXIT_BLUR_DESKTOP;

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start 0.08", "end 0"],
  });

  const exitOpacity = useTransform(scrollYProgress, [0, 1], [1, EXIT_OPACITY]);
  const exitY = useTransform(scrollYProgress, [0, 1], [0, EXIT_Y]);
  const exitFilter = useTransform(scrollYProgress, (p) => {
    if (p <= 0.01) return "none";
    const px = Math.min(1, p) * exitBlurMax;
    return `blur(${px.toFixed(1)}px)`;
  });

  return (
    <motion.div
      style={{
        opacity: exitOpacity,
        y: exitY,
        filter: exitFilter,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Reveal wrapper (cards, banners, buttons, images):
 * Layer 1 (outer): non-transformed measurement wrapper for useScroll & IntersectionObserver.
 * Layer 2 (optional): scroll-linked top-exit fade (0.2), blur (8px / 4px mobile), y (-30).
 * Layer 3 (inner): entrance reveal (opacity 0 -> 1, blur 12px/6px -> none, y 48 -> 0, scale 0.95 -> 1).
 * Hover transforms must live on children inside Layer 3 so nothing overrides them.
 */
export function Reveal({
  children,
  delay = 0,
  y = REVEAL_Y,
  scale = REVEAL_SCALE,
  duration = MOTION_DURATION,
  trigger = "view",
  exitOnScroll = true,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  scale?: number;
  duration?: number;
  trigger?: "view" | "mount";
  exitOnScroll?: boolean;
  className?: string;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const isMobile = useIsMobile();
  const isVisible = useViewportReveal(wrapperRef, trigger);

  const revealBlur = isMobile ? REVEAL_BLUR_MOBILE : REVEAL_BLUR_DESKTOP;

  if (prefersReduced) {
    return (
      <div ref={wrapperRef} className={className}>
        {children}
      </div>
    );
  }

  const innerContent = (
    <motion.div
      initial={{
        opacity: 0,
        y,
        scale,
        filter: `blur(${revealBlur}px)`,
      }}
      animate={
        isVisible
          ? {
              opacity: 1,
              y: 0,
              scale: 1,
              filter: "blur(0px)",
              transition: {
                duration,
                delay,
                ease: MOTION_EASE,
              },
            }
          : {
              opacity: 0,
              y,
              scale,
              filter: `blur(${revealBlur}px)`,
              transition: { duration: 0.01 },
            }
      }
      className="w-full h-full"
    >
      {children}
    </motion.div>
  );

  return (
    <div ref={wrapperRef} className={className}>
      {exitOnScroll ? (
        <ScrollExitLayer
          targetRef={wrapperRef}
          isMobile={isMobile}
          className="w-full h-full"
        >
          {innerContent}
        </ScrollExitLayer>
      ) : (
        innerContent
      )}
    </div>
  );
}

/**
 * RevealText:
 * - Headings reveal word-by-word (opacity, blur, y), 60ms apart.
 * - Optional paragraph follows 150ms later as a single block.
 * - Screen-reader safe: real heading text lives in .sr-only while animated spans are aria-hidden.
 */
export function RevealText({
  text,
  as = "h2",
  className = "",
  paragraph,
  paragraphClassName = "",
  delay = 0,
  wordDelay = STAGGER_WORD_DELAY,
  trigger = "view",
  exitOnScroll = true,
  highlightClassName = "",
  highlightFromIndex,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  className?: string;
  paragraph?: string;
  paragraphClassName?: string;
  delay?: number;
  wordDelay?: number;
  trigger?: "view" | "mount";
  exitOnScroll?: boolean;
  highlightClassName?: string;
  highlightFromIndex?: number;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const isMobile = useIsMobile();
  const isVisible = useViewportReveal(wrapperRef, trigger);

  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const revealBlur = isMobile ? REVEAL_BLUR_MOBILE : REVEAL_BLUR_DESKTOP;

  const HeadingTag = as;
  const paragraphDelay =
    delay + Math.max(0, words.length - 1) * wordDelay + PARAGRAPH_DELAY;

  if (prefersReduced) {
    return (
      <div ref={wrapperRef}>
        <HeadingTag className={className}>{text}</HeadingTag>
        {paragraph && <p className={paragraphClassName}>{paragraph}</p>}
      </div>
    );
  }

  const content = (
    <>
      <HeadingTag className={className}>
        <span className="sr-only">{text}</span>
        <span aria-hidden="true" className="inline">
          {words.map((word, i) => {
            const isHighlighted =
              highlightFromIndex !== undefined && i >= highlightFromIndex;
            return (
              <motion.span
                key={`${word}-${i}`}
                initial={{
                  opacity: 0,
                  y: 22,
                  filter: `blur(${revealBlur}px)`,
                }}
                animate={
                  isVisible
                    ? {
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        transition: {
                          duration: 0.65,
                          delay: delay + i * wordDelay,
                          ease: MOTION_EASE,
                        },
                      }
                    : {
                        opacity: 0,
                        y: 22,
                        filter: `blur(${revealBlur}px)`,
                        transition: { duration: 0.01 },
                      }
                }
                className={`inline-block mr-[0.26em] last:mr-0 ${
                  isHighlighted ? highlightClassName : ""
                }`}
              >
                {word}
              </motion.span>
            );
          })}
        </span>
      </HeadingTag>

      {paragraph && (
        <motion.p
          initial={{
            opacity: 0,
            y: 20,
            filter: `blur(${isMobile ? 4 : 8}px)`,
          }}
          animate={
            isVisible
              ? {
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                  transition: {
                    duration: 0.7,
                    delay: paragraphDelay,
                    ease: MOTION_EASE,
                  },
                }
              : {
                  opacity: 0,
                  y: 20,
                  filter: `blur(${isMobile ? 4 : 8}px)`,
                  transition: { duration: 0.01 },
                }
          }
          className={paragraphClassName}
        >
          {paragraph}
        </motion.p>
      )}
    </>
  );

  return (
    <div ref={wrapperRef}>
      {exitOnScroll ? (
        <ScrollExitLayer targetRef={wrapperRef} isMobile={isMobile}>
          {content}
        </ScrollExitLayer>
      ) : (
        content
      )}
    </div>
  );
}

/**
 * StaggerGrid & StaggerItem:
 * Row-by-row left-to-right 80ms stagger using independent Reveal wrappers
 * so late-arriving MongoDB items, filters, and pagination never get stuck invisible.
 */
export function StaggerGrid({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({
  children,
  index = 0,
  columns = 4,
  className = "",
  exitOnScroll = true,
}: {
  children: React.ReactNode;
  index?: number;
  columns?: number;
  className?: string;
  exitOnScroll?: boolean;
}) {
  const colIndex = columns > 0 ? index % columns : 0;
  return (
    <Reveal
      delay={colIndex * STAGGER_GRID_DELAY}
      exitOnScroll={exitOnScroll}
      className={className}
    >
      {children}
    </Reveal>
  );
}

/**
 * ParallaxFrame:
 * Measures a non-transformed outer frame and smoothly shifts an inner media layer
 * vertically by ±(distance / 2) px (default 40px total travel) as the user scrolls.
 */
export function ParallaxFrame({
  children,
  distance = 40,
  className = "relative",
  innerClassName = "",
}: {
  children: React.ReactNode;
  distance?: number;
  className?: string;
  innerClassName?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ["start end", "end start"],
  });

  const half = distance / 2;
  const y = useTransform(scrollYProgress, [0, 1], [-half, half]);

  return (
    <div ref={frameRef} className={`overflow-hidden ${className}`}>
      <motion.div
        style={prefersReduced ? undefined : { y, scale: 1.14 }}
        className={`relative w-full h-full will-change-transform ${innerClassName}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * FloatLoop:
 * Subtle continuous vertical drift for hero spotlight card on its own layer
 * so hover lift transforms never collide.
 */
export function FloatLoop({
  children,
  amplitude = 8,
  duration = 4.6,
  className = "",
}: {
  children: React.ReactNode;
  amplitude?: number;
  duration?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{ y: [0, -amplitude, 0] }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * AnimatedCounter:
 * Counts smoothly from 0 (or previous value) up to target whenever MongoDB data arrives.
 */
export function AnimatedCounter({
  value,
  delay = 0,
  duration = 1.1,
  className = "",
}: {
  value: number;
  delay?: number;
  duration?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const motionValue = useMotionValue(0);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (prefersReduced) {
      return;
    }
    const controls = animate(motionValue, value, {
      duration,
      delay,
      ease: MOTION_EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, delay, duration, motionValue, prefersReduced]);

  return <span className={className}>{prefersReduced ? value : display}</span>;
}
