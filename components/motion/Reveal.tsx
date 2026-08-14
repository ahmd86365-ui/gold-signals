"use client";

import type { ReactNode } from "react";
import { useInView } from "@/components/motion/useInView";

interface RevealProps {
  children: ReactNode;
  /** Stagger delay in ms — keep small (0-300) so a section never feels like it's queuing. */
  delay?: number;
  /** How far the content travels in from, in pixels. Data-dense sections should use a smaller value. */
  distance?: number;
  className?: string;
}

/**
 * One-shot scroll-entrance reveal. No animation library — a class toggle
 * driven by useInView's IntersectionObserver, transition duration capped at
 * 700ms per the app's motion rules. Renders already-visible with no
 * transition at all under prefers-reduced-motion (see useInView). Always a
 * plain div — wrap it in your own <section> when semantics matter.
 */
export function Reveal({ children, delay = 0, distance = 24, className = "" }: RevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        inView ? "opacity-100 translate-y-0" : "opacity-0"
      } ${className}`}
      style={{
        transitionDelay: inView ? `${delay}ms` : "0ms",
        transform: inView ? undefined : `translateY(${distance}px)`,
      }}
    >
      {children}
    </div>
  );
}
