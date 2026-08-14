"use client";

import { useEffect, useRef } from "react";

/**
 * A single subtle scroll-linked vertical offset — used only for the hero's
 * background glow, per "subtle parallax where appropriate" (not a
 * scroll-jacking / pinned-section effect anywhere in the app). rAF-throttled
 * scroll listener, no library. No-ops entirely under prefers-reduced-motion.
 */
export function Parallax({
  children,
  strength = 0.15,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const node = ref.current;
    if (!node) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      const rect = node.getBoundingClientRect();
      const offset = rect.top * strength;
      node.style.transform = `translate3d(0, ${offset}px, 0)`;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [strength]);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {children}
    </div>
  );
}
