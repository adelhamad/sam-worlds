// Motion + drag helpers shared by the kit (and World Tour) widgets.
//  - useDeal: cards are dealt in once, when the question appears.
//  - useFlip: cards fly to their new home (tray → slot, bank → line, back).
//  - useKitDrag: press a card, carry it over a drop zone, let go. A press that
//    does not travel stays a plain tap, so tapping alone is always enough.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { carry, watchNear } from "../exercises/carry";
import { reducedMotion } from "../exercises/shared";

const GLIDE_MS = 260;
const FLY_MS = 420;
/** When a flying card touches down (ms after the tap). */
export const LAND_MS = 260;
const FLY_EASE = "cubic-bezier(0.2, 1.25, 0.4, 1)";
const DEAL_MS = 1000;

/** "is-dealing" while the cards are being dealt; later mounts must not replay it. */
export function useDeal(): string {
  const [dealing, setDealing] = useState(true);
  useEffect(() => {
    const id = window.setTimeout(() => setDealing(false), DEAL_MS);
    return () => window.clearTimeout(id);
  }, []);
  return dealing ? "is-dealing" : "";
}

/** `size`: how big the card was compared with its new self. A toss: up and over, a squash on touchdown, one small bounce. */
export function tossFrames(dx: number, dy: number, size = 1.06): Keyframe[] {
  const lift = Math.min(44, Math.hypot(dx, dy) * 0.2);
  const lean = Math.max(-9, Math.min(9, -dx * 0.06));
  return [
    { transform: `translate(${dx}px, ${dy}px) scale(${size})`, opacity: 1, zIndex: 6, easing: "cubic-bezier(0.3, 0.1, 0.6, 1)" },
    { offset: 0.34, transform: `translate(${dx * 0.45}px, ${dy * 0.45 - lift}px) scale(${Math.min(1.12, size + 0.1)}) rotate(${lean}deg)`, zIndex: 6, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" },
    { offset: 0.62, transform: "translate(0, 2px) scale(1.09, 0.84)", zIndex: 6, easing: "ease-out" },
    { offset: 0.8, transform: "translate(0, -4px) scale(0.97, 1.06)", zIndex: 6, easing: "ease-in" },
    { transform: "translate(0, 0) scale(1)", opacity: 1, zIndex: 6 },
  ];
}

/**
 * FLIP for every `[data-flip="key"]` inside `root`: call the returned
 * `capture(key)` right before a state change. The named card is tossed to its
 * new place and lands with a squash; cards that only shift over just glide.
 */
export function useFlip(root: RefObject<HTMLElement>): (star?: string) => void {
  const before = useRef<{ boxes: Map<string, DOMRect>; star?: string } | null>(null);
  useLayoutEffect(() => {
    const prev = before.current;
    before.current = null;
    if (!prev || !root.current || reducedMotion()) return;
    root.current.querySelectorAll<HTMLElement>("[data-flip]").forEach((el) => {
      const key = el.dataset.flip ?? "";
      const from = prev.boxes.get(key);
      if (!from) return;
      const now = el.getBoundingClientRect();
      const dx = from.left + from.width / 2 - (now.left + now.width / 2);
      const dy = from.top + from.height / 2 - (now.top + now.height / 2);
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      if (key === prev.star) {
        el.animate(tossFrames(dx, dy, Math.max(0.5, Math.min(1.1, from.width / (el.offsetWidth || from.width)))), { duration: FLY_MS });
        return;
      }
      el.animate(
        [{ transform: `translate(${dx}px, ${dy}px)`, zIndex: 4 }, { transform: "translate(0, 0)", zIndex: 4 }],
        { duration: GLIDE_MS, easing: FLY_EASE },
      );
    });
  });
  return (star) => {
    const boxes = new Map<string, DOMRect>();
    root.current?.querySelectorAll<HTMLElement>("[data-flip]").forEach((el) => {
      if (el.dataset.flip) boxes.set(el.dataset.flip, el.getBoundingClientRect());
    });
    before.current = { boxes, star };
  };
}

const SLOP = 10; // px of travel before a press becomes a drag

function dropAt(x: number, y: number): Element | null {
  return document.elementFromPoint(x, y)?.closest("[data-drop]") ?? null;
}

/**
 * Drag between drop zones marked `data-drop="<target>"`. Returns `start(event,
 * id)` for a card's onPointerDown and `wasDrag()` for the first line of its
 * onClick (swallows the click that follows a drag). `onDrop` runs while the
 * card still sits under the finger, so a FLIP capture there flies it home.
 * The zone under the finger gets `is-over`, the closest one `is-near`.
 */
export function useKitDrag(onDrop: (id: string, target: string) => void, enabled: boolean) {
  const abort = useRef<(() => void) | null>(null);
  const dragged = useRef(false);
  const drop = useRef(onDrop);
  useEffect(() => {
    drop.current = onDrop;
  });
  useEffect(() => () => abort.current?.(), []);

  const start = useCallback((event: React.PointerEvent<HTMLElement>, id: string) => {
    dragged.current = false;
    if (!enabled || abort.current || (event.pointerType === "mouse" && event.button !== 0)) return;
    const el = event.currentTarget;
    const pointer = event.pointerId;
    const x0 = event.clientX;
    const y0 = event.clientY;
    let held: { card: ReturnType<typeof carry>; near: ReturnType<typeof watchNear> } | null = null;
    let over: Element | null = null;

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      const dx = e.clientX - x0;
      const dy = e.clientY - y0;
      if (!held) {
        if (Math.hypot(dx, dy) < SLOP) return;
        held = { card: carry(el), near: watchNear() };
        dragged.current = true;
        el.classList.add("is-dragging");
      }
      held.card.to(dx, dy);
      held.card.shrink(held.near.at(e.clientX, e.clientY));
      const now = dropAt(e.clientX, e.clientY);
      if (now !== over) {
        over?.classList.remove("is-over");
        now?.classList.add("is-over");
        over = now;
      }
    };
    const stop = (home = true) => {
      abort.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      over?.classList.remove("is-over");
      el.classList.remove("is-dragging");
      held?.near.clear();
      held?.card.drop(home);
    };
    function end(e: PointerEvent) {
      if (e.pointerId !== pointer) return;
      const target = held && e.type === "pointerup" ? dropAt(e.clientX, e.clientY)?.getAttribute("data-drop") : null;
      if (target) drop.current(id, target);
      // A card that landed is flown there by useFlip: only its empty place is left here.
      stop(!target || target === "tray");
    }

    abort.current = () => stop();
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }, [enabled]);

  const wasDrag = useCallback(() => {
    const was = dragged.current;
    dragged.current = false;
    return was;
  }, []);

  return { start, wasDrag };
}
