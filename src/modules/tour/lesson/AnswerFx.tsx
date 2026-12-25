// The burst a right answer sets off: themed pieces fly out of the solved puzzle,
// bigger at 3, 5 and 8 in a row. It sits above the puzzle but under the feedback
// sheet and the top bar, never takes a tap, and a miss never triggers it.
import { useEffect, useRef } from "react";
import { FxField, type BurstSpec } from "./fxField";
import type { LessonTheme } from "./fxThemes";
import { reducedMotion } from "./fxMotion";

/** Combo level: 0 = an ordinary right answer, 1..3 = 3, 5, 8 in a row. */
export type FxLevel = 0 | 1 | 2 | 3;

/** What each level throws; `x`, `y` is the puzzle, `w` x `h` the screen. */
function burstsFor(level: FxLevel, x: number, y: number, w: number, h: number): BurstSpec[] {
  const reach = Math.min(w, h) * 0.42;
  if (level === 0) return [{ x, y, count: 18, power: 520, ring: reach * 0.8 }];
  if (level === 1) return [{ x, y, count: 26, power: 640, ring: reach, size: 25 }];
  const cannons: BurstSpec[] = [
    { x: 0, y: h * 0.62, count: 9, power: 1050, aim: -Math.PI * 0.36, fan: 0.34, wait: 160 },
    { x: w, y: h * 0.62, count: 9, power: 1050, aim: -Math.PI * 0.64, fan: 0.34, wait: 160 },
  ];
  if (level === 2) return [{ x, y, count: 20, power: 680, ring: reach * 1.1, size: 26 }, ...cannons];
  return [
    { x, y, count: 14, power: 720, ring: reach * 1.2, size: 28 },
    ...cannons.map((spec) => ({ ...spec, count: 6 })),
    { x: w * 0.24, y: h * 0.3, count: 7, power: 420, ring: reach * 0.55, wait: 330 },
    { x: w * 0.76, y: h * 0.24, count: 7, power: 420, ring: reach * 0.55, wait: 520 },
  ];
}

interface AnswerFxProps {
  theme: LessonTheme;
  /** Changes with every right answer; null while there is nothing to celebrate. */
  burst: string | null;
  level: FxLevel;
}

export function AnswerFx({ theme, burst, level }: AnswerFxProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const field = useRef<FxField | null>(null);

  useEffect(() => {
    if (ref.current) field.current = new FxField(ref.current, theme);
    return () => {
      field.current?.destroy();
      field.current = null;
    };
  }, [theme]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || burst === null || reducedMotion()) return;
    const box = canvas.getBoundingClientRect();
    const puzzle = canvas.parentElement?.querySelector(".tl-exercise")?.getBoundingClientRect() ?? box;
    // the sheet covers the bottom of the screen: keep the burst where it is seen
    const y = Math.min(puzzle.top - box.top + puzzle.height * 0.45, box.height * 0.58);
    const specs = burstsFor(level, puzzle.left - box.left + puzzle.width / 2, y, box.width, box.height);
    const zoom = Math.min(1.7, Math.max(1, Math.min(box.width, box.height) / 420)); // a tablet gets bigger pieces
    specs.forEach((spec) => field.current?.burst({ ...spec, power: spec.power * zoom, size: (spec.size ?? 23) * zoom }));
  }, [burst, level]);

  return (
    <>
      <canvas ref={ref} className="lfx-canvas" aria-hidden="true" />
      {burst !== null && level > 1 && <span key={burst} className={`lfx-edge is-l${level}`} aria-hidden="true" />}
    </>
  );
}
