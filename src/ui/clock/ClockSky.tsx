// The sky behind a clock: the sun climbs, sinks and hands over to the moon as
// the hands turn, so "3 o'clock" is an afternoon and a full turn of the hour
// hand brings the night. Decoration only: the dial itself has no a.m. / p.m.
import type { CSSProperties } from "react";
import { mod } from "./clockGeo";
import "./clockSky.css";

const DAY = 1440;
const STARS = [[6, 20], [17, 9], [28, 31], [9, 52], [80, 12], [91, 27], [72, 25], [95, 55], [86, 44], [38, 8], [61, 6], [4, 74]];

const clamp = (n: number) => Math.max(0, Math.min(1, n));

/**
 * [minutes after rising, x %, y %]. The clock fills the middle, so sun and moon
 * keep to the corners it leaves free and cross the top quickly after 12.
 */
const ARC: [number, number, number][] = [
  [-40, 6, 125], [0, 8, 84], [110, 9, 12], [370, 11, 10], [430, 89, 10], [610, 91, 12], [720, 92, 84], [760, 94, 125],
];

/** Place in the sky for a body that rises at `rise` and sets half a day later. */
function onArc(minute: number, rise: number): CSSProperties {
  const up = mod(minute - rise + 40, DAY) - 40;
  const next = ARC.findIndex(([m]) => m >= up);
  if (next <= 0) return { "--x": up < 1080 ? 94 : 6, "--y": 125 } as CSSProperties;
  const [m0, x0, y0] = ARC[next - 1];
  const [m1, x1, y1] = ARC[next];
  const t = (up - m0) / (m1 - m0);
  return { "--x": (x0 + (x1 - x0) * t).toFixed(1), "--y": (y0 + (y1 - y0) * t).toFixed(1) } as CSSProperties;
}

function Sun() {
  return (
    <svg viewBox="-32 -32 64 64">
      <g className="csky-rays">
        {Array.from({ length: 10 }, (_, i) => <path key={i} d="M-3.6-21 0-30 3.6-21Z" transform={`rotate(${i * 36})`} />)}
      </g>
      <circle className="csky-disc" r="16" />
      <path className="csky-shine" d="M-9.5-4.5A10.5 10.5 0 0 1-2.5-10" />
    </svg>
  );
}

function Moon() {
  return (
    <svg viewBox="-32 -32 64 64">
      <circle className="csky-halo" r="27" />
      <path className="csky-crescent" d="M7-18A19 19 0 1 0 18 8 15 15 0 0 1 7-18Z" />
      <circle className="csky-crater" cx="-8" cy="4" r="3" />
      <circle className="csky-crater" cx="0" cy="12" r="1.9" />
    </svg>
  );
}

/** `minute`: minute of the day (any whole number; it wraps). Fills its positioned parent. */
export function ClockSky({ minute, className = "" }: { minute: number; className?: string }) {
  const height = -Math.cos((mod(minute, DAY) / DAY) * 2 * Math.PI); // 1 at noon, −1 at midnight
  const day = clamp((height + 0.12) / 0.42);
  const dusk = clamp(1 - Math.abs(height - 0.02) / 0.42);
  return (
    <span className={`csky ${className}`} aria-hidden="true" data-night={height < -0.05 ? "1" : "0"}>
      <span className="csky-night">
        {STARS.map(([x, y], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, "--i": i } as CSSProperties} />)}
      </span>
      <span className="csky-day" style={{ opacity: day }} />
      <span className="csky-dusk" style={{ opacity: dusk }} />
      <span className="csky-body" style={onArc(minute, 360)}><Sun /></span>
      <span className="csky-body" style={onArc(minute, 1080)}><Moon /></span>
      <span className="csky-cloud is-a" style={{ opacity: 0.25 + day * 0.7 }} />
      <span className="csky-cloud is-b" style={{ opacity: 0.2 + day * 0.6 }} />
      <svg className="csky-hills" viewBox="0 0 400 70" preserveAspectRatio="none">
        <path className="is-far" d="M-4 74V38C50 8 110 10 170 34S310 50 404 18V74Z" />
        <path className="is-near" d="M-4 74V52C60 34 130 62 210 50S340 38 404 56V74Z" />
      </svg>
      <span className="csky-shade" style={{ opacity: (1 - day) * 0.5 }} />
    </span>
  );
}
