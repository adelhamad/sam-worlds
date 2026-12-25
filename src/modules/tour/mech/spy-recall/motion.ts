// Small Web Animations used by the desk: things hop, and fly to their place.
import { reducedMotion } from "../../exercises/shared";

export function hop(holder: Element | null | undefined): void {
  const art = holder?.querySelector(".spy-recall-thing");
  if (!art || reducedMotion()) return;
  art.animate(
    [
      { transform: "none" }, { transform: "translateY(-16%) scale(1.06, 0.98) rotate(-5deg)", offset: 0.35 },
      { transform: "translateY(0) scale(1.1, 0.9)", offset: 0.7 }, { transform: "none" },
    ],
    { duration: 340, easing: "ease-out" },
  );
}

/** Fly the thing in `holder` in from where it was, over an arc, and land with a squash. */
export function flyIn(holder: Element | null | undefined, from: DOMRect | undefined, ms = 380): void {
  const art = holder?.querySelector(".spy-recall-thing");
  if (!holder || !art || !from || reducedMotion()) return;
  const to = art.getBoundingClientRect();
  if (!to.width) return;
  const dx = from.left + from.width / 2 - to.left - to.width / 2;
  const dy = from.top + from.height / 2 - to.top - to.height / 2;
  const size = from.width / to.width;
  holder.animate([{ zIndex: 4 }, { zIndex: 4 }], { duration: ms }); // above its neighbours on the way
  const lift = Math.min(40, Math.hypot(dx, dy) * 0.25);
  art.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(${size})` },
      { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - lift}px) scale(1.15) rotate(6deg)`, offset: 0.45 },
      { transform: "translate(0, 0) scale(1.14, 0.84)", offset: 0.75 },
      { transform: "translate(0, -7%) scale(0.97, 1.05)", offset: 0.88 },
      { transform: "none" },
    ],
    { duration: ms, easing: "ease-in-out" },
  );
}
