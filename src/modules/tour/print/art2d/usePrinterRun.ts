// Drives the drawn printer: the plate rises to the nozzle, then sinks layer by
// layer while the head sweeps over the pawn, and at last shows it off. Moves
// the SVG directly (no React render per frame).
import { useEffect, type RefObject } from "react";
import { reducedMotion } from "../../exercises/shared";
import { BED_REST, NOZZLE_TIP, tubePath } from "./geo2d";
import { PAWN_TALL, pawnHalf } from "./pawn2d";

/** still: nothing prints · once: print one pawn and rest · loop: for ever. */
export type PrinterRun = "still" | "once" | "loop";

const RISE = 550;
const PRINT = 4200;
const SHOW = 700;
const PAUSE = 1500;
const LAYERS = 24;
const PARK = -44;
/** Length of one print, start to finish (ms). */
export const PRINT_MS = RISE + PRINT + SHOW;

const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * ease(Math.min(1, Math.max(0, t)));

/** Head offset, plate offset from its resting place, progress 0..1 at `ms`. */
function pose(ms: number): [number, number, number] {
  const up = NOZZLE_TIP - BED_REST;
  if (ms < RISE) return [mix(PARK, 0, ms / RISE), mix(0, up, ms / RISE), 0];
  if (ms < RISE + PRINT) {
    const done = (ms - RISE) / PRINT;
    const layer = Math.floor(done * LAYERS);
    const tall = ((layer + 1) / LAYERS) * PAWN_TALL;
    const swing = Math.sin((done * LAYERS + 0.5) * Math.PI);
    return [swing * pawnHalf(Math.min(tall, PAWN_TALL)), up + tall, done];
  }
  const t = (ms - RISE - PRINT) / SHOW;
  return [mix(0, PARK, t), mix(up + PAWN_TALL, 0, t), 1];
}

export function usePrinterRun(root: RefObject<SVGSVGElement | null>, run: PrinterRun): void {
  useEffect(() => {
    const svg = root.current;
    if (!svg || run === "still") return undefined;
    const all = (query: string) => [...svg.querySelectorAll<SVGElement>(query)];
    const heads = all('[data-ride="head"]');
    const beds = all('[data-ride="bed"]');
    // Only the tube in its own spot reaches from the spool to the head.
    const tubes = all('[data-ride="tube"] .pp-part > g:not([transform]) .pp-tube');
    const bars = all(".pp-bar");
    const paint = (ms: number) => {
      const [dx, dy, done] = pose(ms);
      heads.forEach((el) => el.setAttribute("transform", `translate(${dx.toFixed(1)} 0)`));
      beds.forEach((el) => el.setAttribute("transform", `translate(0 ${dy.toFixed(1)})`));
      tubes.forEach((el) => el.setAttribute("d", tubePath(dx)));
      bars.forEach((el) => el.setAttribute("width", String(Math.max(6, done * 38))));
    };
    if (reducedMotion()) {
      paint(PRINT_MS);
      return undefined;
    }
    let frame = 0;
    const began = performance.now();
    const tick = (now: number) => {
      const gone = now - began;
      paint(run === "loop" ? Math.min(gone % (PRINT_MS + PAUSE), PRINT_MS) : Math.min(gone, PRINT_MS));
      if (run === "loop" || gone < PRINT_MS) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frame);
      [...heads, ...beds].forEach((el) => el.removeAttribute("transform"));
      tubes.forEach((el) => el.setAttribute("d", tubePath()));
    };
  }, [root, run]);
}

