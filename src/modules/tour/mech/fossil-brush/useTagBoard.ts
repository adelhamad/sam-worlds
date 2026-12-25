// The name tag being built: which tile lies in which slot, by tap or by drag.
// Tap a tile: it goes into the glowing slot. Tap a filled slot: it comes off
// and that slot glows. Drag: drop it on any slot of its kind. Never judges.
import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { fossilSfx } from "../../../../engine/feedback/fossilSfx";
import type { BrushTile, SlotKind } from "../../../../engine/mech/fossil-brush";

const SLOP = 7; // px of travel before a press becomes a drag
const REACH = 16; // px round a slot that still count

interface Board {
  /** Tile index per slot. */
  placed: (number | null)[];
  active: number;
}

export interface TagBoard extends Board {
  tapTile: (tile: number) => void;
  tapSlot: (slot: number) => void;
  /** onPointerDown of a tile. */
  grab: (event: PointerEvent<HTMLElement>, tile: number) => void;
}

function nextEmpty(placed: (number | null)[], from: number): number {
  for (let step = 0; step < placed.length; step++) {
    const i = (from + step) % placed.length;
    if (placed[i] === null) return i;
  }
  return -1;
}

function slotUnder(root: HTMLElement | null, x: number, y: number): number | null {
  for (const el of root?.querySelectorAll<HTMLElement>("[data-slot]") ?? []) {
    const r = el.getBoundingClientRect();
    if (x >= r.left - 2 && x <= r.right + 2 && y >= r.top - REACH && y <= r.bottom + REACH) return Number(el.dataset.slot);
  }
  return null;
}

/** `root`: the element that holds the slots (they carry `data-slot`). */
export function useTagBoard(slots: SlotKind[], tiles: BrushTile[], disabled: boolean, root: RefObject<HTMLElement | null>): TagBoard {
  const [board, setBoard] = useState<Board>(() => ({ placed: slots.map(() => null), active: 0 }));
  const dragged = useRef(0); // time a drag ended: swallow the click that follows
  const stop = useRef<(() => void) | null>(null);
  const live = useRef({ board, disabled });
  useEffect(() => {
    live.current = { board, disabled };
  });
  useEffect(() => () => stop.current?.(), []);

  const lay = useCallback((tile: number, slot: number) => {
    const { placed } = live.current.board;
    fossilSfx.snap(placed.filter((x) => x !== null).length + 1);
    setBoard((now) => {
      const next = now.placed.map((x) => (x === tile ? null : x));
      next[slot] = tile;
      return { placed: next, active: nextEmpty(next, slot) };
    });
  }, []);

  /** Where a tapped tile goes: the glowing slot if it is of its kind, else the first free one; the food slot swaps. */
  const targetOf = (tile: number): number => {
    const { kind } = tiles[tile];
    if (slots[board.active] === kind && board.placed[board.active] === null) return board.active;
    const free = slots.findIndex((slot, i) => slot === kind && board.placed[i] === null);
    return free < 0 && slots.filter((slot) => slot === kind).length === 1 ? slots.indexOf(kind) : free;
  };

  const tapTile = (tile: number) => {
    if (disabled || performance.now() - dragged.current < 350 || board.placed.includes(tile)) return;
    const slot = targetOf(tile);
    if (slot < 0) fossilSfx.misfit(); else lay(tile, slot);
  };

  const tapSlot = (slot: number) => {
    if (disabled) return;
    fossilSfx.lift();
    setBoard(({ placed }) => ({ placed: placed.map((x, i) => (i === slot ? null : x)), active: slot }));
  };

  const grab = (event: PointerEvent<HTMLElement>, tile: number) => {
    if (disabled || stop.current || (event.pointerType === "mouse" && event.button !== 0)) return;
    const el = event.currentTarget;
    const { pointerId, clientX: x0, clientY: y0 } = event;
    let moving = false;
    let over: Element | null = null;
    const light = (slot: number | null) => {
      const next = slot !== null && slots[slot] === tiles[tile].kind ? root.current?.querySelector(`[data-slot="${slot}"]`) ?? null : null;
      if (next === over) return;
      over?.removeAttribute("data-over");
      next?.setAttribute("data-over", "");
      over = next;
    };
    const move = (e: globalThis.PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      if (!moving && Math.hypot(e.clientX - x0, e.clientY - y0) < SLOP) return;
      if (!moving) { moving = true; el.setAttribute("data-drag", ""); fossilSfx.lift(); }
      el.style.transform = `translate3d(${e.clientX - x0}px, ${e.clientY - y0}px, 0) scale(1.08)`;
      light(slotUnder(root.current, e.clientX, e.clientY));
    };
    const finish = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      light(null);
      el.removeAttribute("data-drag");
      el.style.transform = "";
      stop.current = null;
    };
    function end(e: globalThis.PointerEvent) {
      if (e.pointerId !== pointerId) return;
      finish();
      if (!moving) return;
      dragged.current = performance.now();
      const slot = e.type === "pointerup" && !live.current.disabled ? slotUnder(root.current, e.clientX, e.clientY) : null;
      if (slot === null) return;
      if (slots[slot] === tiles[tile].kind) lay(tile, slot); else fossilSfx.misfit();
    }
    stop.current = finish;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  return { ...board, tapTile, tapSlot, grab };
}
