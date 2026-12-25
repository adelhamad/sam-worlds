// Small drawings the films share. Flat, chunky, in the inks of the drawn
// printer; all decoration (the picture's label tells what is on stage).
import type { CSSProperties, ReactNode } from "react";
import { INK } from "../../art2d/ink";
import type { Spot } from "./project";

/** Puts something drawn on a spot of the picture; its middle (or its foot / head) sits there. */
export function Pin({ at, dx = 0, dy = 0, hold = "middle", className = "", children }: { at: Spot; dx?: number; dy?: number; hold?: "middle" | "foot" | "head"; className?: string; children: ReactNode }) {
  return <span className={`pl-pin is-${hold} ${className}`} style={{ left: at.x + dx, top: at.y + dy }}>{children}</span>;
}

/** A small word or number on a rounded plate. */
export function Tag({ tone = "plain", children }: { tone?: "plain" | "gold" | "yes" | "amber" | "x" | "y" | "z" | "cold" | "hot"; children: ReactNode }) {
  return <span className={`pl-tag is-${tone}`}>{children}</span>;
}

/** A thermometer: `value` between `min` and `max`, with named marks. */
export function Thermo({ value, min, max, marks = [], className = "" }: { value: number; min: number; max: number; marks?: Array<{ at: number; name: ReactNode; on?: boolean }>; className?: string }) {
  const part = (n: number) => Math.min(1, Math.max(0, (n - min) / (max - min)));
  return (
    <span className={`pl-thermo ${className}`} style={{ "--p": part(value) } as CSSProperties} aria-hidden="true">
      <span className="pl-thermo-tube"><i /></span>
      <span className="pl-thermo-bulb" />
      {marks.map(({ at, name, on = true }) => (
        <span key={at} className={`pl-thermo-mark ${on ? "is-on" : ""}`} style={{ "--m": part(at) } as CSSProperties}>{name}</span>
      ))}
    </span>
  );
}

const SKIN = { fill: "#ffd3a8", stroke: "#b9713a", strokeWidth: 3.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** An open hand coming from the right, sleeve and all. */
export function Hand({ className = "" }: { className?: string }) {
  return (
    <svg className={`pl-hand ${className}`} viewBox="0 0 150 90" aria-hidden="true">
      <path d="M104 22h46v48h-46z" fill="#6ea8ff" stroke="#3f76cf" strokeWidth="3.4" />
      <path d="M108 24c-12-6-24-8-36-7L50 14c-6-1-7 7-1 9l16 5-49-3c-8 0-8 10 0 11l40 4-46 2c-7 1-7 10 0 11l47 2-38 7c-7 2-5 10 2 10l44-4c10 4 26 4 41-1z" {...SKIN} />
      <path d="M56 40l14 1M57 54l13-1" {...SKIN} fill="none" />
      <rect x="100" y="18" width="13" height="56" rx="6" fill="#bcd7ff" stroke="#3f76cf" strokeWidth="3.4" />
    </svg>
  );
}

/** A pointing finger that shows a touch. */
export function Finger({ className = "" }: { className?: string }) {
  return (
    <svg className={`pl-finger ${className}`} viewBox="0 0 60 70" aria-hidden="true">
      <path d="M22 34V10c0-7 11-7 11 0v18c10-2 21 1 21 11 0 14-5 26-19 26-11 0-15-6-21-15l-9-11c-4-6 4-11 9-7z" fill="#fff" stroke="#22315f" strokeWidth="4" strokeLinejoin="round" />
      <path d="M33 29v10M42 31v8" stroke="#22315f" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

/** Arrow; points right, turn it with `turn` degrees. */
export function Arrow({ turn = 0, className = "" }: { turn?: number; className?: string }) {
  return (
    <svg className={`pl-arrow ${className}`} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M5 15h15V6l16 14-16 14v-9H5z" transform={`rotate(${turn} 20 20)`} fill="currentColor" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}

export function Mark({ kind }: { kind: "ask" | "yes" | "no" }) {
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg className={`pl-mark is-${kind}`} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#0f1a3c" opacity="0.85" />
      {kind === "yes" && <path d="M10 21l7 7 13-15" {...line} />}
      {kind === "ask" && <><path d="M13.500 15c0-9 14-9 14 0 0 6-7 6-7 11" {...line} strokeWidth="5" /><circle cx="20.500" cy="32" r="3.200" fill="currentColor" /></>}
      {kind === "no" && <path d="M20 9v14M20 30.500v.500" {...line} />}
    </svg>
  );
}

/** The brass nozzle from the side, tip down at the bottom middle. `heat` 0 … 1. */
export function NozzleArt({ heat = 1, className = "" }: { heat?: number; className?: string }) {
  return (
    <svg className={`pl-nozzle ${className}`} viewBox="0 0 80 92" aria-hidden="true">
      <rect x="14" y="0" width="52" height="34" rx="8" fill={INK.metalDeep} />
      <rect x="14" y="0" width="52" height="29" rx="8" fill={INK.metal} />
      <path d="M20 10h40M20 19h40" stroke={INK.metalMid} strokeWidth="4" strokeLinecap="round" />
      <rect x="22" y="32" width="36" height="20" rx="4" fill={INK.hotDeep} />
      <rect x="22" y="32" width="36" height="17" rx="4" fill={INK.hot} />
      <path d="M24 52h32v14L46 84v8H34v-8L24 66z" fill={INK.brass} stroke={INK.brassDeep} strokeWidth="2.500" strokeLinejoin="round" />
      <path d="M27 68l8 15v9h10v-9l8-15z" fill="#ff6a1a" opacity={heat * 0.75} />
    </svg>
  );
}

/** Warm air rising. */
export function HeatWaves({ power = 1, className = "" }: { power?: number; className?: string }) {
  return (
    <svg className={`pl-waves ${className}`} viewBox="0 0 100 50" style={{ opacity: power }} aria-hidden="true">
      {[14, 38, 62, 86].map((x) => <path key={x} d={`M${x} 48c-9-9 9-14 0-23s6-13 0-21`} fill="none" stroke="#ffab5c" strokeWidth="5" strokeLinecap="round" />)}
    </svg>
  );
}

/** A clock hand sweeping a small round face. */
export function Clock({ part }: { part: number }) {
  const a = part * Math.PI * 2;
  const end = `${20 + 14 * Math.sin(a)} ${20 - 14 * Math.cos(a)}`;
  return (
    <svg className="pl-clock" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#f2f6ff" stroke={INK.metalDeep} strokeWidth="3.500" />
      {part > 0.001 && part < 0.999 && <path d={`M20 20V6A14 14 0 ${part > 0.5 ? 1 : 0} 1 ${end}z`} fill="#ffd166" />}
      {part >= 0.999 && <circle cx="20" cy="20" r="14" fill="#ffd166" />}
      <path d={`M20 20L${end}`} stroke="#22315f" strokeWidth="3.500" strokeLinecap="round" />
    </svg>
  );
}
