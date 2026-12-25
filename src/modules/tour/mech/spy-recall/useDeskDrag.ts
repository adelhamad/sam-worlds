// Carry a thing from the tray to a place on the desk, or from place to place.
// Pointer Events on window; a copy of the picture on <body> follows the finger,
// so nothing clips it. A press that hardly moves stays a tap.
import { useCallback, useEffect, useRef } from "react";
import type { RecallThing } from "../../../../engine/mech/spy-recall";
import { reducedMotion } from "../../exercises/shared";

const SLOP = 8;
const CLICK_WINDOW_MS = 350;
const HOME_MS = 240;

interface DragOptions {
  /** The picture was let go: over this place (null = nowhere), at this spot on the screen. */
  onDrop: (thing: RecallThing, place: number | null, at: DOMRect) => void;
  onLift: () => void;
}

function openPlaces(desk: HTMLElement | null): HTMLElement[] {
  return desk ? [...desk.querySelectorAll<HTMLElement>("[data-open]")] : [];
}

/** The open place nearest to the finger, if it is close enough. */
function placeNear(desk: HTMLElement | null, x: number, y: number): HTMLElement | null {
  let best: HTMLElement | null = null;
  let bestGap = Infinity;
  for (const el of openPlaces(desk)) {
    const box = el.getBoundingClientRect();
    const gap = Math.max(Math.abs(x - box.left - box.width / 2) / box.width, Math.abs(y - box.top - box.height / 2) / box.height);
    if (gap < 0.75 && gap < bestGap) [best, bestGap] = [el, gap];
  }
  return best;
}

function liftCopy(art: Element): { layer: HTMLElement; el: HTMLElement } {
  const box = art.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "tour spy-recall-ghost";
  const el = document.createElement("div");
  Object.assign(el.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
  const copy = art.cloneNode(true) as SVGElement;
  Object.assign(copy.style, { width: "100%", height: "100%" });
  el.appendChild(copy);
  layer.appendChild(el);
  document.body.appendChild(layer);
  return { layer, el };
}

export function useDeskDrag(desk: React.RefObject<HTMLElement | null>, options: DragOptions) {
  const opts = useRef(options);
  useEffect(() => { opts.current = options; });
  const abort = useRef<(() => void) | null>(null);
  const swallowUntil = useRef(0);
  useEffect(() => () => abort.current?.(), []);

  const start = useCallback((event: React.PointerEvent<HTMLElement>, thing: RecallThing) => {
    const holder = event.currentTarget;
    const art = holder.querySelector(".spy-recall-thing");
    if (abort.current || !art || (event.pointerType === "mouse" && event.button !== 0)) return;
    const { pointerId, clientX: x0, clientY: y0 } = event;
    let ghost: ReturnType<typeof liftCopy> | null = null;
    let over: HTMLElement | null = null;

    const setOver = (next: HTMLElement | null) => {
      if (next === over) return;
      over?.removeAttribute("data-over");
      next?.setAttribute("data-over", "");
      over = next;
    };
    const clean = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      setOver(null);
      holder.removeAttribute("data-lifted");
      abort.current = null;
    };

    function move(e: PointerEvent) {
      if (e.pointerId !== pointerId) return;
      if (!ghost) {
        if (Math.hypot(e.clientX - x0, e.clientY - y0) < SLOP) return;
        ghost = liftCopy(art as Element);
        holder.setAttribute("data-lifted", "");
        opts.current.onLift();
      }
      e.preventDefault();
      ghost.el.style.transform = `translate3d(${e.clientX - x0}px, ${e.clientY - y0}px, 0) scale(1.18) rotate(-5deg)`;
      setOver(placeNear(desk.current, e.clientX, e.clientY));
    }

    function end(e: PointerEvent) {
      if (e.pointerId !== pointerId) return;
      const carried = ghost;
      const target = e.type === "pointerup" ? over : null;
      if (!carried) { clean(); return; }
      swallowUntil.current = performance.now() + CLICK_WINDOW_MS;
      const at = carried.el.getBoundingClientRect();
      if (target || holder.hasAttribute("data-place") || reducedMotion()) {
        clean();
        carried.layer.remove();
        opts.current.onDrop(thing, target ? Number(target.dataset.place) : null, at);
        return;
      }
      carried.el.style.transition = `transform ${HOME_MS}ms cubic-bezier(0.2, 1.25, 0.4, 1)`;
      carried.el.style.transform = "none";
      const settle = window.setTimeout(() => { clean(); carried.layer.remove(); }, HOME_MS);
      abort.current = () => { window.clearTimeout(settle); clean(); carried.layer.remove(); };
    }

    abort.current = () => { clean(); ghost?.layer.remove(); };
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }, [desk]);

  /** First thing in an onClick: true when that click only ended a drag. */
  const wasDrag = useCallback(() => performance.now() < swallowUntil.current, []);

  return { start, wasDrag };
}
