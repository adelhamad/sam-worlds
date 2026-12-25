// A finger on the plate, as squares: quick swipes are walked in small steps so
// no square between two pointer events is skipped.
import { useRef, type PointerEvent, type RefObject } from "react";
import type { PathPayload } from "../../../../engine/print/types";

interface Point {
  x: number;
  y: number;
}

/** Only the middle of a square counts in a drag, so brushing a corner does nothing. */
const MIDDLE = 0.44;
const STEP = 0.12;

export function usePathFinger(
  board: RefObject<HTMLElement | null>, { w, h }: Pick<PathPayload, "w" | "h">,
  visit: (cell: number, tap: boolean) => void, enabled: boolean,
) {
  const from = useRef<Point | null>(null);

  /** Position in squares. */
  const spot = (event: PointerEvent): Point | null => {
    const box = board.current?.querySelector(".pl-path-cells")?.getBoundingClientRect();
    return box ? { x: ((event.clientX - box.left) / box.width) * w, y: ((event.clientY - box.top) / box.height) * h } : null;
  };
  const cellAt = ({ x, y }: Point) => (x >= 0 && y >= 0 && x < w && y < h ? Math.floor(y) * w + Math.floor(x) : -1);
  const inMiddle = ({ x, y }: Point) => Math.abs(x - Math.floor(x) - 0.5) < MIDDLE && Math.abs(y - Math.floor(y) - 0.5) < MIDDLE;

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      const at = spot(event);
      if (!enabled || !at || !event.isPrimary) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      from.current = at;
      visit(cellAt(at), true);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const a = from.current;
      const b = spot(event);
      if (!enabled || !a || !b || !event.isPrimary) return;
      const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / STEP));
      for (let i = 1; i <= steps; i++) {
        const p = { x: a.x + ((b.x - a.x) * i) / steps, y: a.y + ((b.y - a.y) * i) / steps };
        if (inMiddle(p)) visit(cellAt(p), false);
      }
      from.current = b;
    },
    onPointerUp() {
      from.current = null;
    },
    onPointerCancel() {
      from.current = null;
    },
  };
}
