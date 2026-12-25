// Turning one safe dial: drag round it (the ring follows the finger and snaps
// from digit to digit), tap it, or use the arrow keys.
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

interface Grip {
  /** null until the finger is far enough from the middle to have one. */
  angle: number | null;
  x: number;
  y: number;
  /** Turned since the last digit, in degrees. */
  lean: number;
  moved: boolean;
}

/** Too close to the middle of the dial to tell an angle. */
const DEAD_ZONE = 9;
const TAP_SLOP = 7;

function angleAt(event: PointerEvent<HTMLElement>): number | null {
  const box = event.currentTarget.getBoundingClientRect();
  const dx = event.clientX - box.left - box.width / 2;
  const dy = event.clientY - box.top - box.height / 2;
  return Math.hypot(dx, dy) < DEAD_ZONE ? null : (Math.atan2(dy, dx) * 180) / Math.PI;
}

const shortWay = (delta: number) => ((delta + 540) % 360) - 180;

/** `onTurn(by)`: +1 = the next digit. `lean` = how far the ring follows the finger right now. */
export function useDial(size: number, disabled: boolean, onTurn: (by: number) => void) {
  const grip = useRef<Grip | null>(null);
  const [lean, setLean] = useState<number | null>(null);
  const step = 360 / size;

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (disabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grip.current = { angle: angleAt(event), x: event.clientX, y: event.clientY, lean: 0, moved: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const held = grip.current;
    if (!held || disabled) return;
    if (!held.moved && Math.hypot(event.clientX - held.x, event.clientY - held.y) < TAP_SLOP) return;
    held.moved = true;
    const angle = angleAt(event);
    if (angle === null) return;
    if (held.angle !== null) held.lean += shortWay(angle - held.angle);
    held.angle = angle;
    // Turning the ring clockwise brings the digit before it under the marker.
    const passed = Math.round(held.lean / step);
    if (passed) {
      held.lean -= passed * step;
      onTurn(-passed);
    }
    setLean(held.lean);
  };
  const release = (tapped: boolean) => {
    const held = grip.current;
    grip.current = null;
    setLean(null);
    if (held && !held.moved && tapped && !disabled) onTurn(1);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
    if (!by || disabled) return;
    event.preventDefault();
    onTurn(by);
  };
  return { lean, handlers: { onPointerDown, onPointerMove, onPointerUp: () => release(true), onPointerCancel: () => release(false), onKeyDown } };
}
