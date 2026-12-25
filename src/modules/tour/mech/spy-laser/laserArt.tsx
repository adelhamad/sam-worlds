// The laser lab's drawings: 100 units per cell, each piece around its own 0,0.
import type { CSSProperties } from "react";
import type { Dir, Slant } from "../../../../engine/mech/spy-laser/optics";

const INK = "#16123a";
const at = (x: number, y: number) => `translate(${x} ${y})`;

/** Gradients shared by every piece (the same everywhere, so repeated ids do no harm). */
export function LaserDefs() {
  return (
    <defs>
      <linearGradient id="spy-laser-glass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f3feff" /><stop offset="0.45" stopColor="#8debfa" /><stop offset="1" stopColor="#1f9fc0" />
      </linearGradient>
      <linearGradient id="spy-laser-steel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" /><stop offset="0.5" stopColor="#b9c3e2" /><stop offset="1" stopColor="#6b76a3" />
      </linearGradient>
      <linearGradient id="spy-laser-cube" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f6efff" stopOpacity="0.95" /><stop offset="0.5" stopColor="#b79bff" stopOpacity="0.8" /><stop offset="1" stopColor="#6f4fe0" stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id="spy-laser-gun" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff9db2" /><stop offset="0.5" stopColor="#ff5f80" /><stop offset="1" stopColor="#b52a55" />
      </linearGradient>
      <linearGradient id="spy-laser-halo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff4f7d" stopOpacity="0" /><stop offset="0.5" stopColor="#ff4f7d" stopOpacity="0.75" /><stop offset="1" stopColor="#ff4f7d" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="spy-laser-flare">
        <stop offset="0" stopColor="#ffffff" /><stop offset="0.28" stopColor="#ffd3de" /><stop offset="0.6" stopColor="#ff5a86" stopOpacity="0.5" /><stop offset="1" stopColor="#ff4f7d" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="spy-laser-gold">
        <stop offset="0" stopColor="#fff6d6" stopOpacity="0.95" /><stop offset="0.45" stopColor="#ffd166" stopOpacity="0.5" /><stop offset="1" stopColor="#ffb020" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** The dark lab floor in its chunky frame. */
export function Floor({ size, pad }: { size: number; pad: number }) {
  const w = size * 100;
  const edge = pad - 8;
  return (
    <g>
      <rect x={-edge} y={-edge + 8} width={w + 2 * edge} height={w + 2 * edge} rx="34" fill={INK} />
      <rect x={-edge} y={-edge} width={w + 2 * edge} height={w + 2 * edge} rx="34" fill="#3d4688" stroke={INK} strokeWidth="6" />
      <path d={`M${-edge + 30} ${-edge + 8}H${w + edge - 30}`} stroke="#7f8ad0" strokeWidth="5" strokeLinecap="round" />
      <rect x="-9" y="-9" width={w + 18} height={w + 18} rx="20" fill="#0c1030" stroke={INK} strokeWidth="5" />
      {Array.from({ length: size * size }, (_, i) => {
        const x = (i % size) * 100;
        const y = Math.floor(i / size) * 100;
        const light = (i % size + Math.floor(i / size)) % 2 === 0;
        return (
          <g key={i}>
            <rect x={x + 3} y={y + 3} width="94" height="94" rx="13" fill={light ? "#232c63" : "#1b2354"} />
            <path d={`M${x + 16} ${y + 9}H${x + 84}`} stroke="#fff" strokeOpacity={light ? 0.13 : 0.08} strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
}

/** The laser, its nose on the edge of the floor, pointing along `dir`. */
export function LaserGun({ x, y, dir, firing }: { x: number; y: number; dir: Dir; firing: boolean }) {
  return (
    <g transform={`${at(x, y)} rotate(${dir * 90 - 90})`}>
      <g className={`spy-laser-gun ${firing ? "is-firing" : ""}`}>
        <rect x="-46" y="-31" width="42" height="62" rx="13" fill="url(#spy-laser-gun)" stroke={INK} strokeWidth="6" />
        <path d="M-36 -20H-16" stroke="#fff" strokeOpacity="0.75" strokeWidth="6" strokeLinecap="round" />
        <path d="M-34 -5V17M-24 -5V17" stroke={INK} strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" />
        <rect x="-8" y="-18" width="22" height="36" rx="8" fill="url(#spy-laser-steel)" stroke={INK} strokeWidth="6" />
        <circle className="spy-laser-lens" cx="14" cy="0" r="8" fill="#ff4f7d" stroke="#fff" strokeWidth="3" />
      </g>
    </g>
  );
}

export function Crate({ x, y, hitMs }: { x: number; y: number; hitMs: number | null }) {
  return (
    <g transform={at(x, y)}>
      <g className={hitMs === null ? "" : "spy-laser-thud"} style={{ animationDelay: `${hitMs ?? 0}ms` }}>
        <rect x="-37" y="-33" width="74" height="74" rx="12" fill={INK} />
        <rect x="-36" y="-37" width="72" height="72" rx="11" fill="#c98645" stroke={INK} strokeWidth="6" />
        <path d="M-26 25L26 -27" stroke="#8d5426" strokeWidth="17" />
        <path d="M-26 25L26 -27" stroke="#e2a764" strokeWidth="10" />
        <rect x="-28" y="-29" width="56" height="56" rx="5" fill="none" stroke="#e2a764" strokeWidth="10" />
        <path d="M-24 -31H22" stroke="#ffe0b0" strokeWidth="4" strokeLinecap="round" />
        {[[-28, -29], [28, -29], [-28, 27], [28, 27]].map(([cx, cy]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="3.6" fill="#7a4519" />)}
      </g>
    </g>
  );
}

const GEM = "M-19 -30H19L35 -9L0 33L-35 -9Z";

/** A cut gem: sleeping (dusky) or shining (gold). */
export function Gem({ lit = false }: { lit?: boolean }) {
  const [top, left, mid, right] = lit ? ["#fff3c4", "#ffdf85", "#ffd166", "#f2a72c"] : ["#a49fcb", "#837db3", "#6d679f", "#544e85"];
  return (
    <g>
      <path d={GEM} fill={mid} stroke={INK} strokeWidth="7" strokeLinejoin="round" />
      <path d="M-19 -30H19L13 -9H-13Z" fill={top} />
      <path d="M-19 -30L-13 -9L0 33L-35 -9Z" fill={left} />
      <path d="M19 -30L13 -9L0 33L35 -9Z" fill={right} />
      <path d="M-35 -9H35M-13 -9L0 33L13 -9L0 -30L-13 -9" fill="none" stroke={INK} strokeOpacity="0.28" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-15 -24H-2" stroke="#fff" strokeOpacity={lit ? 1 : 0.7} strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

/** What stands under a mirror: a turntable, or a bolted plate. */
export function MirrorBase({ bolted }: { bolted: boolean }) {
  if (bolted) {
    return (
      <g>
        <rect x="-41" y="-37" width="82" height="82" rx="14" fill={INK} />
        <rect x="-40" y="-41" width="80" height="80" rx="13" fill="#59628f" stroke={INK} strokeWidth="6" />
        {[[-27, -28], [27, -28], [-27, 26], [27, 26]].map(([cx, cy]) => (
          <g key={`${cx}${cy}`} transform={at(cx, cy)}>
            <circle r="7.5" fill="#c9d2ee" stroke={INK} strokeWidth="3.5" />
            <path d="M-3.5 0H3.5M0 -3.5V3.5" stroke={INK} strokeWidth="2.4" />
          </g>
        ))}
      </g>
    );
  }
  return (
    <g>
      <circle cy="5" r="45" fill={INK} />
      <circle r="44" fill="#0f6f8c" stroke={INK} strokeWidth="6" />
      <circle r="33" fill="#2a3a7c" stroke="#22d3ee" strokeWidth="4" />
      <path d="M-29 -29A41 41 0 0 1 8 -38" fill="none" stroke="#a9f3ff" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

/** The mirror itself, lying flat; its holder turns it. */
export function MirrorGlass({ bolted }: { bolted: boolean }) {
  return (
    <g>
      <rect x="-50" y="-8" width="100" height="22" rx="10" fill={INK} opacity="0.55" />
      <rect x="-50" y="-12" width="100" height="24" rx="11" fill={`url(#spy-laser-${bolted ? "steel" : "glass"})`} stroke={INK} strokeWidth="6" />
      <path d="M-34 -4H8M18 -4H24" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M-37 -10V10M37 -10V10" stroke={INK} strokeWidth="4" />
    </g>
  );
}

export function Splitter({ x, y, slant }: { x: number; y: number; slant: Slant }) {
  return (
    <g transform={at(x, y)}>
      <rect x="-39" y="-34" width="78" height="78" rx="14" fill={INK} />
      <rect x="-38" y="-39" width="76" height="76" rx="13" fill="url(#spy-laser-cube)" stroke={INK} strokeWidth="6" />
      <path d="M-27 -28H2" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <g transform={`rotate(${slant === "/" ? -45 : 45})`}>
        <path d="M-46 -1H46" stroke={INK} strokeWidth="13" strokeLinecap="round" />
        <path d="M-45 -1H45" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeDasharray="11 11" />
      </g>
    </g>
  );
}

/** Two arrows around a mirror: this one had to turn. */
export function TurnArrows() {
  const arrow = "M-52 -20A56 56 0 0 1 14 -54M14 -54L0 -66M14 -54L-1 -42";
  return (
    <g className="spy-laser-arrows">
      {[0, 180].map((turn) => (
        <g key={turn} transform={`rotate(${turn})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={arrow} stroke={INK} strokeWidth="16" /><path d={arrow} stroke="#ffd166" strokeWidth="8" />
        </g>
      ))}
    </g>
  );
}

const SPARKS = [0, 1, 2, 3, 4, 5];
const delay = (ms: number, more: CSSProperties = {}): CSSProperties => ({ animationDelay: `${ms}ms`, ...more });

/** Light meets a mirror, the cube or a wall: a flare and flying sparks. */
export function Sparks({ x, y, ms, small = false }: { x: number; y: number; ms: number; small?: boolean }) {
  return (
    <g transform={`${at(x, y)} scale(${small ? 0.75 : 1})`}>
      <circle className="spy-laser-flare" r="34" fill="url(#spy-laser-flare)" style={delay(ms)} />
      {SPARKS.map((i) => (
        <g key={i} transform={`rotate(${i * 60 + 20})`}>
          <rect className="spy-laser-spark" x="10" y="-3" width="16" height="6" rx="3" fill={i % 2 ? "#fff" : "#ffc2d1"} style={delay(ms)} />
        </g>
      ))}
    </g>
  );
}

/** The light ends on a crate: a soft puff. */
export function Puff({ x, y, ms }: { x: number; y: number; ms: number }) {
  return (
    <g transform={at(x, y)}>
      {[[-20, 4, 15], [18, 6, 17], [-6, -14, 19], [14, -18, 13], [-24, -16, 11]].map(([cx, cy, r], i) => (
        <g key={cx} transform={at(cx, cy)}><circle className="spy-laser-puff" r={r} fill={i % 2 ? "#eef1ff" : "#c3cbec"} style={delay(ms + i * 40)} /></g>
      ))}
    </g>
  );
}

/** A gem bursting into light, over the sleeping one. */
export function GemBurst({ x, y, ms }: { x: number; y: number; ms: number }) {
  return (
    <g transform={at(x, y)}>
      <circle className="spy-laser-glow" r="88" fill="url(#spy-laser-gold)" style={delay(ms)} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i} transform={`rotate(${i * 45 + 22})`}>
          <rect className="spy-laser-ray" x="44" y={i % 2 ? -3 : -4.5} width={i % 2 ? 18 : 28} height={i % 2 ? 6 : 9} rx="4" fill={i % 2 ? "#fff3c4" : "#ffd166"} style={delay(ms)} />
        </g>
      ))}
      <g className="spy-laser-gem-lit" style={delay(ms)}><Gem lit /></g>
    </g>
  );
}
