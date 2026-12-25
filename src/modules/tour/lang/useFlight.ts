// A tile "flies" from where it was tapped to where it lands (FLIP: the real
// element is already in its new place; it is drawn starting from the old spot
// and glides home). Transforms only, Web Animations; skipped entirely under
// prefers-reduced-motion. Nothing waits for it: the element is usable at once.
import { useCallback, useLayoutEffect, useRef } from "react";
import { reducedMotion } from "../exercises/shared";

interface Pending {
  /** CSS selector of the element that just landed (inside the root). */
  target: string;
  from: DOMRect;
}

export function useFlight<T extends HTMLElement>(dep: unknown) {
  const root = useRef<T>(null);
  const pending = useRef<Pending | null>(null);

  useLayoutEffect(() => {
    const job = pending.current;
    pending.current = null;
    if (!job || !root.current || reducedMotion()) return;
    const el = root.current.querySelector<HTMLElement>(job.target);
    if (!el || typeof el.animate !== "function") return;
    const to = el.getBoundingClientRect();
    if (!to.width || !to.height) return;
    const dx = job.from.left + job.from.width / 2 - (to.left + to.width / 2);
    const dy = job.from.top + job.from.height / 2 - (to.top + to.height / 2);
    // Small tiles stretch into the throw; the last third is a spring settling.
    const scale = Math.min(1.4, Math.max(0.7, job.from.height / to.height));
    el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, easing: "cubic-bezier(0.3, 0.2, 0.5, 1)" },
        { transform: `translate(${dx * 0.42}px, ${dy * 0.42 - 26}px) scale(1.18) rotate(${dx > 0 ? 5 : -5}deg)`, offset: 0.36, easing: "cubic-bezier(0.4, 0, 0.7, 0.6)" },
        { transform: `translate(${dx * -0.05}px, ${dy * -0.05}px) scale(1.1, 0.86)`, offset: 0.66 },
        { transform: `translate(0, ${dy > 0 ? 3 : -3}px) scale(0.95, 1.07)`, offset: 0.82 },
        { transform: "none" },
      ],
      { duration: 480 },
    );
    // What it lands in takes the bump.
    el.closest<HTMLElement>("[data-nest]")?.animate(
      [{ scale: "1" }, { scale: "1.035 0.95" }, { scale: "0.99 1.03" }, { scale: "1" }],
      { duration: 300, delay: 290, easing: "ease-out" },
    );
  }, [dep]);

  /** Call right before the state change that moves the element. */
  const launch = useCallback((from: Element, target: string) => {
    pending.current = { target, from: from.getBoundingClientRect() };
  }, []);

  return { root, launch };
}
