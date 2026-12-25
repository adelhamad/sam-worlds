// Carry a tray card to a spot on the printer. The spots are small on a phone,
// so letting go NEAR one is enough. A press that does not travel stays a tap.
import { useCallback, useEffect, useRef } from "react";
import { carry } from "../../exercises/carry";

const SLOP = 9;
const REACH = 46;

/** The spot closest to the finger, if any is within reach. */
function spotAt(root: HTMLElement | null, x: number, y: number): HTMLElement | null {
  let best: HTMLElement | null = null;
  let reach = REACH;
  root?.querySelectorAll<HTMLElement>("[data-spot]").forEach((el) => {
    const box = el.getBoundingClientRect();
    const d = Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
    if (d < reach) {
      reach = d;
      best = el;
    }
  });
  return best;
}

export function usePartsDrag(root: React.RefObject<HTMLElement | null>, onDrop: (id: string, spot: string) => void, enabled: boolean) {
  const drop = useRef(onDrop);
  const abort = useRef<(() => void) | null>(null);
  const dragged = useRef(false);
  useEffect(() => {
    drop.current = onDrop;
  });
  useEffect(() => () => abort.current?.(), []);

  const start = useCallback((event: React.PointerEvent<HTMLElement>, id: string) => {
    dragged.current = false;
    if (!enabled || abort.current || (event.pointerType === "mouse" && event.button !== 0)) return;
    const el = event.currentTarget;
    const pointer = event.pointerId;
    const [x0, y0] = [event.clientX, event.clientY];
    let card: ReturnType<typeof carry> | null = null;
    let over: HTMLElement | null = null;

    const aim = (next: HTMLElement | null) => {
      if (next === over) return;
      over?.classList.remove("is-over");
      next?.classList.add("is-over");
      over = next;
      card?.shrink(next !== null);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      const [dx, dy] = [e.clientX - x0, e.clientY - y0];
      if (!card) {
        if (Math.hypot(dx, dy) < SLOP) return;
        card = carry(el);
        dragged.current = true;
        el.classList.add("is-dragging");
      }
      card.to(dx, dy);
      aim(spotAt(root.current, e.clientX, e.clientY));
    };
    const stop = (landed: boolean) => {
      abort.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      aim(null);
      el.classList.remove("is-dragging");
      card?.drop(!landed);
    };
    function end(e: PointerEvent) {
      if (e.pointerId !== pointer) return;
      const spot = card && e.type === "pointerup" ? over?.dataset.spot : undefined;
      if (spot) drop.current(id, spot);
      stop(Boolean(spot));
    }
    abort.current = () => stop(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }, [enabled, root]);

  /** First line of a card's onClick: true for the click that follows a drag. */
  const wasDrag = useCallback(() => {
    const was = dragged.current;
    dragged.current = false;
    return was;
  }, []);
  return { start, wasDrag };
}
