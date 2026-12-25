// A thing carried by a finger swings like a little pendulum: moving pushes it,
// gravity and air bring it back to hanging straight. Drawn directly on the
// element (the `rotate` property, hinged at its top); no React per frame.
import { reducedMotion } from "../exercises/shared";

const PULL = 0.055; // towards straight down
const AIR = 0.9; // what is left of the speed each frame
const PUSH = 0.24; // degrees of speed per px the finger moved
const MAX_DEG = 34;
const FRAME_MS = 1000 / 60;

export interface Swing {
  /** The finger moved this far sideways (px). */
  push: (dx: number) => void;
  /** Let go: it straightens. */
  stop: () => void;
}

export function startSwing(el: HTMLElement | SVGElement | null): Swing {
  if (!el || reducedMotion()) return { push: () => undefined, stop: () => undefined };
  let angle = 0;
  let speed = 0;
  let last = performance.now();
  let frame = 0;
  el.style.transformOrigin = "50% 0";
  const tick = (now: number) => {
    const steps = Math.min(4, Math.max(1, Math.round((now - last) / FRAME_MS)));
    last = now;
    for (let i = 0; i < steps; i++) {
      speed = (speed - angle * PULL) * AIR;
      angle = Math.max(-MAX_DEG, Math.min(MAX_DEG, angle + speed));
    }
    el.style.rotate = `${angle.toFixed(2)}deg`;
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return {
    push: (dx) => {
      speed += Math.max(-40, Math.min(40, dx)) * PUSH; // moving right, it trails to the left
    },
    stop: () => {
      cancelAnimationFrame(frame);
      el.style.transition = "rotate 0.22s ease-out";
      el.style.rotate = "0deg";
    },
  };
}
