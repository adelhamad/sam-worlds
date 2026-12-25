// Two 3D views that turn together: a finger on one also turns the other. The
// views only listen to pointer events, so the drag is simply played again there.
import { useCallback, useRef } from "react";
import { PLASTIC, type PrintViewHandle } from "../three/api";

const DRAG = ["pointerdown", "pointermove", "pointerup", "pointercancel"];

/** A ref for the element that holds both views. */
export function useTwinTurn(): (host: HTMLElement | null) => void {
  const undo = useRef<(() => void) | null>(null);
  return useCallback((host: HTMLElement | null) => {
    undo.current?.();
    undo.current = null;
    if (!host) return;
    const echo = (e: Event) => {
      if (!e.isTrusted || !(e.target instanceof HTMLCanvasElement)) return;
      const p = e as PointerEvent;
      host.querySelectorAll("canvas").forEach((canvas) => {
        if (canvas === e.target) return;
        const { pointerId, pointerType, isPrimary, clientX, clientY, buttons } = p;
        canvas.dispatchEvent(new PointerEvent(p.type, { bubbles: true, pointerId, pointerType, isPrimary, clientX, clientY, buttons }));
      });
    };
    DRAG.forEach((name) => host.addEventListener(name, echo));
    undo.current = () => DRAG.forEach((name) => host.removeEventListener(name, echo));
  }, []);
}

/** The payoff: everything vanishes and is printed again on the plate, `tall` mm, then hops. */
export async function printAgain(view: PrintViewHandle, ids: string | string[], tall: number, ms = 1500): Promise<void> {
  view.setCut(0);
  void view.setNozzle([0, 0, 1]);
  view.setHeat(1);
  await view.printTo(tall, ms);
  await view.setNozzle(null);
  view.setCut(null);
  [ids].flat().forEach((id) => view.hop(id));
  view.celebrate();
}

export const COLOURS = { goal: PLASTIC.sky, mine: PLASTIC.gold, lines: [PLASTIC.coral, PLASTIC.gold, PLASTIC.violet] } as const;

/** "miss:…" as the judge wrote it, without its label. */
export const missOf = (submitted: string | undefined): string => (submitted?.startsWith("miss:") ? submitted.slice(5) : "");

/** "3,1,2" as numbers; null when there is nothing to compare with. */
export function numbersOf(submitted: string | undefined, count: number): number[] | null {
  const all = (submitted ?? "").split(",").map(Number);
  return all.length === count && all.every(Number.isInteger) ? all : null;
}
