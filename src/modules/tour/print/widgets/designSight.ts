// Where a point of the 3D view lands on the screen, for the two straight looks
// ("front", "side"), so that rulers and grids can be drawn over it exactly.
// The numbers are those of three/rig.ts (its camera cannot be asked).
import { useEffect, useState, type RefObject } from "react";

const deg = Math.PI / 180;
const HALF_VIEW = 13.5 * deg;
const LIFT = 6 * deg;

export type Facing = "front" | "side";
export interface Box { w: number; h: number }
/** Millimetres to keep in sight: half the width, and the lowest and highest point. */
export interface Room { half: number; low: number; high: number }
/** `across` = x from the front, y from the side; both in the plane through the middle. */
export type Project = (across: number, up: number) => [number, number];

/** Camera settings that keep `room` in a picture of this shape. */
export function sightFor({ half, low, high }: Room, { w, h }: Box): { frame: number; focus: number } {
  const mmPerPx = Math.max((2 * half) / w, (high - low) / h);
  return { frame: Math.ceil(Math.min(w, h) * mmPerPx * 0.985) / 2, focus: Math.round((low + high) / 2) };
}

/** Works for both looks: the model is turned, the picture's geometry stays. */
export function projector({ frame, focus }: { frame: number; focus: number }, { w, h }: Box): Project {
  const half = Math.min(HALF_VIEW, Math.atan(Math.tan(HALF_VIEW) * (w / h)));
  const far = frame / Math.sin(half);
  const px = h / 2 / Math.tan(HALF_VIEW);
  return (across, up) => {
    const z = up - focus;
    const depth = far - z * Math.sin(LIFT);
    return [w / 2 + (across / depth) * px, h / 2 - ((z * Math.cos(LIFT)) / depth) * px];
  };
}

/** Size of an element in px; null until it is on screen. */
export function useBox(ref: RefObject<HTMLElement | null>): Box | null {
  const [box, setBox] = useState<Box | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const watch = new ResizeObserver(() => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (w > 1 && h > 1) setBox((old) => (old?.w === w && old.h === h ? old : { w, h }));
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref]);
  return box;
}
