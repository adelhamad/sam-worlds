// Shared by the 3D puzzles (drive, stack, slice, turn): the view as React
// state, a look-around that springs back, and plastic colours.
import { useCallback, useRef, useState, type PointerEvent } from "react";
import type { Solid, Vox } from "../../../../engine/print/types";
import { PLASTICS, type Plastic } from "../art2d/ink";
import { useTimers } from "../../exercises/shared";
import type { Look, PrintViewHandle } from "../three/api";

/** One block, mm: the plate has a line every 10 mm, so blocks sit on its grid. */
export const CELL = 10;

export const blocks = (vox: Vox): Solid[] => [{ kind: "vox", vox, cell: CELL }];

/** Radius that shows a block model whichever way it lies. */
export const roomFor = ({ w, d, h }: Pick<Vox, "w" | "d" | "h">): number => Math.hypot(w, d, h) * CELL * 0.5 + 6;

/** Pass `setView` to PrintCanvas as onReady; effects that depend on `view` run again when it is remade. */
export function useView() {
  return useState<PrintViewHandle | null>(null);
}

/** Like plasticFor, from a chosen few (amber warnings need a colour far from amber). */
export function spacePlastic(key: string, from: number[] = [0, 1, 2, 4, 5]): Plastic {
  let sum = 11;
  for (let i = 0; i < key.length; i++) sum = (sum * 31 + key.charCodeAt(i)) % 9973;
  return PLASTICS[from[sum % from.length]];
}
export const COOL = [1, 2, 4];

const BACK_AFTER = 1100;

/**
 * Buttons that say "that way" are only true from one side. So he may look round
 * with a finger, and the camera swings back when he is done — at once when he
 * presses a button.
 */
export function useLookBack(view: PrintViewHandle | null, look: Look) {
  const later = useTimers();
  const drag = useRef(0);
  const away = useRef(false);
  const down = useRef({ x: 0, y: 0 });
  const back = useCallback((ms = 260) => {
    if (!away.current) return;
    away.current = false;
    void view?.lookAt(look, ms);
  }, [view, look]);
  const hands = {
    onPointerDown: (e: PointerEvent) => {
      drag.current++;
      down.current = { x: e.clientX, y: e.clientY };
    },
    onPointerMove: (e: PointerEvent) => {
      if (e.buttons && Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y) > 4) away.current = true;
    },
    onPointerUp: () => {
      const mine = drag.current;
      later(() => { if (mine === drag.current) back(600); }, BACK_AFTER);
    },
  };
  return { hands, back };
}
