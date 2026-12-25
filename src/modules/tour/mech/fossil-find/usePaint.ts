// Tap or paint: a press turns one square to its next mark; dragging on gives
// the same mark to every square that looked like the first one did. Keyboards
// and assistive tech arrive as plain clicks.
import { useRef, type MouseEvent, type PointerEvent } from "react";
import { nextMark, type Mark } from "./marks";

interface Stroke {
  pointer: number;
  from: Mark;
  to: Mark;
  x: number;
  y: number;
}

export interface PaintOptions {
  n: number;
  disabled: boolean;
  read: (cell: number) => Mark;
  /** Already dug squares cannot change. */
  locked: (cell: number) => boolean;
  onMark: (cell: number, mark: Mark) => void;
}

export function usePaint({ n, disabled, read, locked, onMark }: PaintOptions) {
  const stroke = useRef<Stroke | null>(null);
  const pressed = useRef(false);

  const cellAt = (field: HTMLElement, x: number, y: number): number => {
    const box = field.getBoundingClientRect();
    const col = Math.floor(((x - box.left) / box.width) * n);
    const row = Math.floor(((y - box.top) / box.height) * n);
    return col >= 0 && col < n && row >= 0 && row < n ? row * n + col : -1;
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (disabled || stroke.current || event.button > 0) return;
    pressed.current = true;
    const cell = cellAt(event.currentTarget, event.clientX, event.clientY);
    if (cell < 0 || locked(cell)) return;
    const from = read(cell);
    const to = nextMark(from);
    event.currentTarget.setPointerCapture(event.pointerId);
    stroke.current = { pointer: event.pointerId, from, to, x: event.clientX, y: event.clientY };
    onMark(cell, to);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const line = stroke.current;
    if (!line || line.pointer !== event.pointerId || disabled) return;
    // A quick finger skips squares between two events: walk the whole way.
    const parts = Math.max(1, Math.ceil(Math.hypot(event.clientX - line.x, event.clientY - line.y) / 12));
    for (let i = 1; i <= parts; i++) {
      const cell = cellAt(event.currentTarget, line.x + ((event.clientX - line.x) * i) / parts, line.y + ((event.clientY - line.y) * i) / parts);
      if (cell >= 0 && !locked(cell) && read(cell) === line.from) onMark(cell, line.to);
    }
    line.x = event.clientX;
    line.y = event.clientY;
  };

  const onPointerEnd = (event: PointerEvent<HTMLElement>) => {
    if (stroke.current?.pointer === event.pointerId) stroke.current = null;
    // The click of this same press comes right after: let it pass.
    window.setTimeout(() => { pressed.current = false; }, 0);
  };

  const onClick = (event: MouseEvent<HTMLElement>) => {
    if (disabled || pressed.current) return;
    const cell = Number((event.target as HTMLElement).closest<HTMLElement>("[data-cell]")?.dataset.cell ?? -1);
    if (cell >= 0 && !locked(cell)) onMark(cell, nextMark(read(cell)));
  };

  return { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd, onClick };
}
