// The feel of a card in a hand, shared by every drag in the exercise widgets:
// it lifts, leans into the movement like something held by its top edge, and
// swings upright when the finger rests. Zones it comes close to get `is-near`.
import { reducedMotion } from "./shared";

const MAX_LEAN = 15; // degrees
const NEAR_PX = 84;

export interface Carrier {
  /** The finger moved to (dx, dy) from where it went down. */
  to: (dx: number, dy: number) => void;
  /** Draw the card in a little (a zone is about to take it). */
  shrink: (on: boolean) => void;
  /** Let go. `home` springs the card back to its own place. */
  drop: (home: boolean) => void;
}

export function carry(el: HTMLElement): Carrier {
  const calm = reducedMotion();
  let x = 0;
  let y = 0;
  let lean = 0;
  let speed = 0;
  let aim = 0;
  let frame = 0;
  let size = 1;
  let fit = 1.09;
  const paint = () => {
    el.style.transform = `translate(${x}px, ${y}px) scale(${size.toFixed(3)}) rotate(${lean.toFixed(2)}deg)`;
  };
  const swing = () => {
    speed = (speed + (aim - lean) * 0.16) * 0.78;
    lean += speed;
    aim *= 0.88;
    size += (fit - size) * 0.2;
    paint();
    frame = window.requestAnimationFrame(swing);
  };
  return {
    to(dx, dy) {
      aim = Math.max(-MAX_LEAN, Math.min(MAX_LEAN, aim + (dx - x) * 0.6));
      x = dx;
      y = dy;
      paint();
      if (!calm && frame === 0) frame = window.requestAnimationFrame(swing);
    },
    shrink(on) {
      fit = on ? 0.88 : 1.09;
    },
    drop(home) {
      window.cancelAnimationFrame(frame);
      const from = el.style.transform;
      el.style.transform = "";
      if (!home || calm || !from) return;
      el.animate([{ transform: from, zIndex: 6 }, { transform: "none", zIndex: 6 }], { duration: 320, easing: "cubic-bezier(0.25, 1.4, 0.45, 1)" });
    },
  };
}

function gap(box: DOMRect, x: number, y: number): number {
  return Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
}

/** Marks the closest `[data-drop]` zone within reach of the finger with `is-near`. */
export function watchNear(): { at: (x: number, y: number) => boolean; clear: () => void } {
  const zones = [...document.querySelectorAll<HTMLElement>("[data-drop]")].map((el) => ({ el, box: el.getBoundingClientRect() }));
  let near: HTMLElement | null = null;
  const mark = (next: HTMLElement | null) => {
    if (next === near) return;
    near?.classList.remove("is-near");
    next?.classList.add("is-near");
    near = next;
  };
  return {
    at(x, y) {
      let best: HTMLElement | null = null;
      let reach = NEAR_PX;
      for (const { el, box } of zones) {
        const d = gap(box, x, y);
        if (d < reach) {
          reach = d;
          best = el;
        }
      }
      mark(best);
      return best !== null && best.dataset.drop !== "tray";
    },
    clear: () => mark(null),
  };
}
