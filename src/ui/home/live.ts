// "Live" elements: anything with looping motion on the home carries `data-anim`
// and only runs while it is near the viewport (home-motion.css pauses the rest).
// One shared observer writes the attribute straight to the DOM — no re-renders.
import { useEffect, useRef, type PointerEvent, type RefObject } from "react";

let observer: IntersectionObserver | null = null;

function watcher(): IntersectionObserver {
  observer ??= new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) target.toggleAttribute("data-live", isIntersecting);
  });
  return observer;
}

/** Put the returned ref on an element that also has the `data-anim` attribute. */
export function useLive<T extends HTMLElement>(): RefObject<T> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    watcher().observe(el);
    return () => observer?.unobserve(el);
  }, []);
  return ref;
}

const MAX_TILT = 9;

function tilt(e: PointerEvent<HTMLElement>): void {
  const el = e.currentTarget;
  const box = el.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - 0.5;
  const y = (e.clientY - box.top) / box.height - 0.5;
  el.style.setProperty("--ry", `${(x * 2 * MAX_TILT).toFixed(1)}deg`);
  el.style.setProperty("--rx", `${(-y * 2 * MAX_TILT).toFixed(1)}deg`);
}

function rest(e: PointerEvent<HTMLElement>): void {
  e.currentTarget.style.removeProperty("--ry");
  e.currentTarget.style.removeProperty("--rx");
}

/** A card leans towards the finger (on press) or the mouse (on hover). */
export const TILT = { onPointerDown: tilt, onPointerMove: tilt, onPointerUp: rest, onPointerLeave: rest, onPointerCancel: rest };
