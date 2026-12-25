// Dragging the ruler: follows the finger, clicks at every step, is drawn to the start of a thing.
import { useRef, useState, type PointerEvent } from "react";
import { fossilSfx } from "../../../../engine/feedback/fossilSfx";
import { dragTo, stepTo } from "../../../../engine/mech/fossil-measure/ruler";

interface Options {
  start: number;
  stops: number[];
  /** Steps across the whole mat. */
  span: number;
  disabled: boolean;
  onMove?: (at: number) => void;
}

export function useRuler({ start, stops, span, disabled, onMove }: Options) {
  const [at, setAt] = useState(start);
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState(false);
  const grip = useRef<{ id: number; x: number; at: number; perPixel: number } | null>(null);
  const last = useRef(start);

  const place = (next: number) => {
    if (next === last.current) return;
    if (stops.includes(next)) fossilSfx.snap(1);
    else if (Math.floor(next) !== Math.floor(last.current)) fossilSfx.notch();
    last.current = next;
    setAt(next);
    onMove?.(next);
  };
  const end = (event: PointerEvent) => {
    if (grip.current?.id !== event.pointerId) return;
    grip.current = null;
    setDragging(false);
  };
  return {
    at, dragging, touched,
    /** Put the ruler somewhere without a sound (the demo does this). */
    moveTo: (next: number) => { last.current = next; setAt(next); },
    step: (dir: 1 | -1) => {
      if (disabled) return;
      setTouched(true);
      place(stepTo(last.current, dir, stops));
    },
    handlers: {
      onPointerDown: (event: PointerEvent<SVGSVGElement>) => {
        if (disabled || grip.current) return;
        const { width } = event.currentTarget.getBoundingClientRect();
        event.currentTarget.setPointerCapture(event.pointerId);
        grip.current = { id: event.pointerId, x: event.clientX, at: last.current, perPixel: span / width };
        setDragging(true);
        setTouched(true);
      },
      onPointerMove: (event: PointerEvent) => {
        const held = grip.current;
        if (held?.id !== event.pointerId || disabled) return;
        place(dragTo(held.at + (event.clientX - held.x) * held.perPixel, stops));
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
  };
}
