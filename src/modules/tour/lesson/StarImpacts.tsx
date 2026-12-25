// Sparks for the three stars of the results: each one that lands on its card
// throws a few pieces, in step with `lfx-star-land` in lesson-fx.css.
import { useEffect, useRef } from "react";
import { FxField } from "./fxField";
import { reducedMotion } from "./fxMotion";
import type { LessonTheme } from "./fxThemes";
import { STAR_HIT_MS, starDelay } from "./starTiming";

export function StarImpacts({ theme, stars }: { theme: LessonTheme; stars: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reducedMotion()) return undefined;
    const field = new FxField(canvas, theme);
    const hit = (n: number) => {
      const star = canvas.parentElement?.querySelectorAll(".tl-star.is-lit")[n]?.getBoundingClientRect();
      if (!star) return;
      const box = canvas.getBoundingClientRect();
      const last = n === 2;
      field.burst({
        x: star.left - box.left + star.width / 2, y: star.top - box.top + star.height / 2,
        count: last ? 14 : 8, power: last ? 460 : 340, size: last ? 15 : 12, ring: last ? 84 : 48,
      });
    };
    const timers = Array.from({ length: stars }, (_, n) => setTimeout(() => hit(n), starDelay(n) + STAR_HIT_MS));
    return () => {
      timers.forEach(clearTimeout);
      field.destroy();
    };
  }, [theme, stars]);
  return <canvas ref={ref} className="lfx-canvas is-over" aria-hidden="true" />;
}
