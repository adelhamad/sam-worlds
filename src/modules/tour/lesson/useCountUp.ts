import { useEffect, useState } from "react";
import { reducedMotion } from "./fxMotion";

/** Counts from 0 to `target` (eased); jumps straight there for reduced motion. */
export function useCountUp(target: number, delay: number, ms = 900): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const reduced = reducedMotion();
    const start = performance.now() + (reduced ? 0 : delay);
    let frame = 0;
    const tick = (now: number) => {
      const t = reduced ? 1 : Math.min(1, Math.max(0, (now - start) / ms));
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, delay, ms]);
  return value;
}
