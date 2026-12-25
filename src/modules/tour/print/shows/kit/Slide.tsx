// A chunky slider for small fingers: a big thumb on a fat track, up-down or
// sideways. A touch anywhere on it takes hold. Values run from `min` to `max`
// (up / right is more), in steps of `step`.
import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export interface SlideProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  upright?: boolean;
  label: string;
  onChange: (value: number) => void;
  /** The finger let go (or a key was pressed). */
  onDrop?: (value: number) => void;
  /** CSS background of the filled part. */
  paint?: string;
  /** Inside the thumb. */
  thumb?: ReactNode;
  /** Names of the two ends (small pictures or words). */
  ends?: [low: ReactNode, high: ReactNode];
  /** Marks along the track. */
  marks?: Array<{ at: number; name: ReactNode; good?: boolean }>;
  disabled?: boolean;
  className?: string;
  testId?: string;
}

const KEYS: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 };

export function Slide({ value, min, max, step = 1, upright = false, label, onChange, onDrop, paint, thumb, ends, marks = [], disabled = false, className = "", testId = "film-slide" }: SlideProps) {
  const track = useRef<HTMLDivElement>(null);
  const last = useRef(value);
  const snap = (raw: number) => Math.min(max, Math.max(min, min + Math.round((raw - min) / step) * step));
  const read = (e: PointerEvent) => {
    const box = track.current?.getBoundingClientRect();
    if (!box) return;
    const part = upright ? (box.bottom - e.clientY) / box.height : (e.clientX - box.left) / box.width;
    const next = snap(min + Math.min(1, Math.max(0, part)) * (max - min));
    last.current = next;
    if (next !== value) onChange(next);
  };
  const key = (e: KeyboardEvent) => {
    const way = KEYS[e.key];
    if (!way || disabled) return;
    e.preventDefault();
    const next = snap(value + way * Math.max(step, (max - min) / 12));
    onChange(next);
    onDrop?.(next);
  };
  const part = (at: number) => (at - min) / (max - min);
  return (
    <div className={`pl-slide ${upright ? "is-upright" : "is-flat"} ${disabled ? "is-off" : ""} ${className}`} style={{ "--p": part(value), "--paint": paint } as CSSProperties}>
      {ends && <span className="pl-slide-end is-high">{upright ? ends[1] : ends[0]}</span>}
      <div
        className="pl-slide-hit" role="slider" tabIndex={disabled ? -1 : 0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-disabled={disabled}
        data-testid={testId}
        onPointerDown={(e) => {
          if (disabled) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          last.current = value;
          read(e);
        }}
        onPointerMove={(e) => { if (!disabled && e.currentTarget.hasPointerCapture(e.pointerId)) read(e); }}
        onPointerUp={() => { if (!disabled) onDrop?.(last.current); }}
        onKeyDown={key}
      >
        <div ref={track} className="pl-slide-track">
          <span className="pl-slide-fill" />
          {marks.map(({ at, name, good }) => <span key={at} className={`pl-slide-mark ${good ? "is-good" : ""}`} style={{ "--m": part(at) } as CSSProperties}><i />{name}</span>)}
          <span className="pl-slide-thumb">{thumb ?? <svg viewBox="0 0 40 40" aria-hidden="true"><path d={upright ? "M9 14h22M9 25h22" : "M14 9v22M25 9v22"} stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg>}</span>
        </div>
      </div>
      {ends && <span className="pl-slide-end is-low">{upright ? ends[0] : ends[1]}</span>}
    </div>
  );
}
