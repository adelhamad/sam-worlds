// Clock hands with inertia. The dial's hands are heavy little pointers on a
// spring: they swing into place, overshoot a touch and settle, and keep their
// speed when the target moves again mid-swing. Written straight to the SVG
// (ClockArt marks every hand and its shadow with `data-hand`), so React does
// not re-render per frame. A number lights up as the leading hand sweeps by.
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { HandName } from "../../../ui/clock/ClockArt";
import { mod } from "../../../ui/clock/clockGeo";
import { reducedMotion } from "../exercises/shared";

const STEP = 1 / 240; // s per physics step
const GLOW_GAP = 240; // ms before the same number may light again

export interface HandAngles {
  hour: number;
  minute: number;
}

interface SpringOptions {
  /** Unwrapped angles the hands should show. */
  target: HandAngles;
  /** Rough time to get there (ms); 0 = be there at once. */
  glide: number;
  /** The hand whose sweep lights the numbers. */
  leader: HandName;
}

/** Numbers (1–12) whose spoke lies between two angles. */
function numbersPassed(from: number, to: number): number[] {
  const lo = Math.ceil(Math.min(from, to) / 30);
  const hi = Math.floor(Math.max(from, to) / 30);
  return Array.from({ length: Math.min(12, Math.max(0, hi - lo + 1)) }, (_, i) => mod(lo + i, 12) || 12);
}

function lightUp(svg: SVGSVGElement, n: number): void {
  const numeral = svg.querySelector(`[data-numeral="${n}"]`);
  numeral?.querySelector(".tclock-glow")?.animate(
    [{ opacity: 0, transform: "scale(0.5)" }, { opacity: 0.95, transform: "scale(1.12)", offset: 0.2 }, { opacity: 0, transform: "scale(1)" }],
    { duration: 800, easing: "ease-out" },
  );
  numeral?.querySelector(".tclock-num")?.animate(
    [{ transform: "scale(1)" }, { transform: "scale(1.3)", offset: 0.22 }, { transform: "scale(1)" }],
    { duration: 480, easing: "ease-out" },
  );
}

/** Drives the hands; returns the angles ClockArt should be drawn with (constant: the spring owns them). */
export function useHandSpring(svg: RefObject<SVGSVGElement>, { target, glide, leader }: SpringOptions): HandAngles {
  const [first] = useState(target);
  const body = useRef({ hour: { at: target.hour, speed: 0 }, minute: { at: target.minute, speed: 0 }, frame: 0, last: 0 });
  const lit = useRef(new Map<number, number>());
  const goal = useRef({ target, glide, leader });

  useEffect(() => () => window.cancelAnimationFrame(body.current.frame), []);

  useLayoutEffect(() => {
    goal.current = { target: { hour: target.hour, minute: target.minute }, glide, leader };
    const b = body.current;
    const paint = () => {
      for (const name of ["hour", "minute"] as const) {
        svg.current?.querySelectorAll<SVGElement>(`[data-hand="${name}"]`).forEach((el) => {
          el.style.transform = `rotate(${b[name].at.toFixed(2)}deg)`;
        });
      }
    };
    const sweep = (from: number, to: number, now: number) => {
      for (const n of numbersPassed(from, to)) {
        if (!svg.current || now - (lit.current.get(n) ?? -GLOW_GAP) < GLOW_GAP) continue;
        lit.current.set(n, now);
        lightUp(svg.current, n);
      }
    };
    /** One frame of physics; true once both hands rest. */
    const advance = (seconds: number): boolean => {
      const now = goal.current;
      const pull = 6200 / Math.max(110, now.glide); // rad/s: a longer glide is a softer spring
      let resting = true;
      for (const name of ["hour", "minute"] as const) {
        const hand = b[name];
        const aim = now.target[name];
        for (let t = 0; t < seconds; t += STEP) {
          hand.speed += (pull * pull * (aim - hand.at) - 2 * 0.58 * pull * hand.speed) * STEP;
          hand.at += hand.speed * STEP;
        }
        if (Math.abs(aim - hand.at) < 0.05 && Math.abs(hand.speed) < 2) {
          hand.at = aim;
          hand.speed = 0;
        } else {
          resting = false;
        }
      }
      return resting;
    };
    const tick = (now: number) => {
      const seconds = Math.min(0.034, (now - b.last) / 1000);
      b.last = now;
      const from = b[goal.current.leader].at;
      const resting = advance(seconds);
      const to = b[goal.current.leader].at;
      if (from !== to) sweep(from, to, now);
      paint();
      b.frame = resting ? 0 : window.requestAnimationFrame(tick);
    };
    if (glide === 0 || reducedMotion()) {
      b.hour = { at: target.hour, speed: 0 };
      b.minute = { at: target.minute, speed: 0 };
      paint();
      return;
    }
    const still = b.hour.at === target.hour && b.minute.at === target.minute;
    if (still || b.frame !== 0) return;
    b.last = performance.now();
    b.frame = window.requestAnimationFrame(tick);
  }, [svg, target.hour, target.minute, glide, leader]);

  return first;
}
