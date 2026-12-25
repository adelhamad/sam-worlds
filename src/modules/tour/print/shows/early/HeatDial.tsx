// The heat knob: turn it with a finger (or watch it turn). 200 … 260 degrees,
// ten at a time; green marks the good spot.
import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { INK } from "../../art2d/ink";
import "./dial.css";

const LOW = 200;
const HIGH = 260;
const angleOf = (heat: number) => ((heat - LOW) / (HIGH - LOW)) * 240 - 120;
const point = (deg: number, r: number) => `${(100 + r * Math.sin((deg * Math.PI) / 180)).toFixed(1)} ${(100 - r * Math.cos((deg * Math.PI) / 180)).toFixed(1)}`;

interface HeatDialProps {
  heat: number;
  label: string;
  /** Without it the dial is only a picture. */
  onHeat?: (heat: number) => void;
  good?: number;
}

export function HeatDial({ heat, label, onHeat, good = 210 }: HeatDialProps) {
  const root = useRef<HTMLDivElement>(null);
  const grip = useRef<{ angle: number; raw: number } | null>(null);
  const angleAt = (e: PointerEvent) => {
    const box = root.current?.getBoundingClientRect();
    if (!box) return 0;
    return (Math.atan2(e.clientX - box.left - box.width / 2, box.top + box.height / 2 - e.clientY) * 180) / Math.PI;
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { angle: angleAt(e), raw: heat };
  };
  const move = (e: PointerEvent) => {
    if (!grip.current || !onHeat) return;
    const now = angleAt(e);
    const swing = ((now - grip.current.angle + 540) % 360) - 180;
    const raw = Math.min(HIGH, Math.max(LOW, grip.current.raw + (swing / 240) * (HIGH - LOW)));
    grip.current = { angle: now, raw };
    const next = Math.round(raw / 10) * 10;
    if (next !== heat) onHeat(next);
  };
  const up = () => { grip.current = null; };
  const key = (e: KeyboardEvent) => {
    const way = { ArrowUp: 10, ArrowRight: 10, ArrowDown: -10, ArrowLeft: -10 }[e.key];
    if (way && onHeat) onHeat(Math.min(HIGH, Math.max(LOW, heat + way)));
  };
  const touch = onHeat && { role: "slider", tabIndex: 0, "aria-label": label, "aria-valuemin": LOW, "aria-valuemax": HIGH, "aria-valuenow": heat, onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up, onKeyDown: key };
  return (
    <div ref={root} className={`pl-dial ${onHeat ? "is-live" : ""} ${heat === good ? "is-good" : ""}`} data-testid="film-dial" {...touch}>
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="98" fill="#0f1a3c" />
        <path d={`M${point(-120, 84)}A84 84 0 1 1 ${point(120, 84)}`} fill="none" stroke="#2c4a86" strokeWidth="15" strokeLinecap="round" />
        <path d={`M${point(angleOf(230), 84)}A84 84 0 0 1 ${point(120, 84)}`} fill="none" stroke="#ff7a2a" strokeWidth="15" strokeLinecap="round" />
        <path d={`M${point(angleOf(good) - 13, 84)}A84 84 0 0 1 ${point(angleOf(good) + 13, 84)}`} fill="none" stroke="#7bdc4a" strokeWidth="17" strokeLinecap="round" />
        <circle cx="100" cy="107" r="62" fill={onHeat ? "#0e8fa6" : INK.metalDeep} />
        <g className="pl-dial-knob" style={{ transform: `rotate(${angleOf(heat)}deg)` }}>
          <circle cx="100" cy="100" r="62" fill={onHeat ? "#22d3ee" : INK.metal} />
          <path d="M100 44v19" stroke="#03222b" strokeWidth="12" strokeLinecap="round" />
        </g>
        <text x="100" y="116">{heat}°</text>
      </svg>
    </div>
  );
}
