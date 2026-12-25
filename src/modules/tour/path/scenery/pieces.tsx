// Drawings several scenes share, as plain functions that return SVG.
import type { CSSProperties, ReactNode } from "react";
import { INK, outline, thin } from "./draw";

/** Something fixed in the sky (sun, moon…). left/top are CSS lengths; w/h art units. */
export function still(left: string, top: string, w: number, h: number, art: ReactNode): ReactNode {
  return (
    <span className="tsc-fixed" style={{ left, top, "--w": w, "--h": h } as CSSProperties}>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%">{art}</svg>
    </span>
  );
}

export function stars(color = "#fff"): ReactNode {
  const spots = [[4, 12, 2], [13, 30, 1.4], [22, 8, 1.6], [31, 22, 2.2], [44, 14, 1.3], [53, 31, 1.7], [63, 9, 2], [71, 26, 1.4], [82, 16, 2.3], [91, 33, 1.5], [95, 7, 1.7], [38, 40, 1.4], [8, 46, 1.6], [77, 44, 1.6]];
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      {spots.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={`${x}%`} cy={`${y}%`} r={r} fill={color} opacity="0.7" />)}
    </svg>
  );
}

/** A cloud in a 160 x 70 box. */
export function cloud(fill: string, shade: string): ReactNode {
  return (
    <>
      <path d="M22 62a20 20 0 0 1 2-40 32 32 0 0 1 58-8 26 26 0 0 1 42 14 18 18 0 0 1 12 34z" fill={fill} />
      <path d="M22 62a20 20 0 0 1-18-14c30 8 100 8 148-8a18 18 0 0 1-16 22z" fill={shade} />
    </>
  );
}

/** A spiral shell centred on (x, y). */
export function ammonite(x: number, y: number, size: number, fill = "#e8c79a", line = INK): ReactNode {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 40})`} fill="none" stroke={line} strokeWidth="3" strokeLinecap="round">
      <path d="M20 6A20 20 0 1 1 6-19L12-8z" fill={fill} strokeLinejoin="round" />
      <path d="M12-3A12 12 0 1 0 8 9 8 8 0 1 0-6-4 5 5 0 0 1 3-1" />
      <path d="M-19-4l7 1M-15 13l5-5M0 20v-7M-13-15l5 5M-2-20l1 7M14 14l-5-5" />
    </g>
  );
}

/** A bone lying at an angle, about `size` long. */
export function bone(x: number, y: number, size: number, turn = 0, fill = "#f3e4c4", line = INK): ReactNode {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${turn}) scale(${size / 48})`}
      d="M-14-4H14C12-14 26-14 23-3 28 4 18 13 14 4H-14C-18 13-28 4-23-3-26-14-12-14-14-4Z"
      fill={fill} stroke={line} strokeWidth="3" strokeLinejoin="round"
    />
  );
}

/** A leafy round tree standing on (x, y). */
export function tree(x: number, y: number, size: number, leaf: string, shine: string, line = true): ReactNode {
  const pen = line ? thin : {};
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 100})`}>
      <path d="M-6 0l2-40h8l2 40z" fill="#6d4630" {...pen} />
      <path d="M-34-36a22 22 0 0 1 2-38 34 34 0 0 1 64 0 22 22 0 0 1 2 38 40 40 0 0 1-68 0z" fill={leaf} {...pen} />
      <path d="M-22-66a24 24 0 0 1 24-22" fill="none" stroke={shine} strokeWidth="7" strokeLinecap="round" />
    </g>
  );
}

/** A flag cloth that waves inside its own 44 x 30 box. */
export function pennant(fill: string): ReactNode {
  return <path d="M2 3C16-1 24 9 42 5L34 15l8 11C24 30 16 20 2 25z" fill={fill} {...thin} />;
}

/** The little floating island a landmark stands on (art box 200 x 170). */
export function ground(fill: string, shade: string): ReactNode {
  return (
    <>
      <path d="M8 146C20 168 58 184 98 184s78-14 94-38z" fill={shade} {...outline} />
      <ellipse cx="100" cy="146" rx="92" ry="15" fill={fill} {...outline} />
    </>
  );
}

/** A street lamp standing on (x, y). */
export function lamp(x: number, y: number, size: number): ReactNode {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 100})`}>
      <circle cx="0" cy="-86" r="30" fill="#ffd98a" opacity="0.22" />
      <path d="M-9 0h18l-5-10v-58h-8v58z" fill="#3a3f6e" {...outline} />
      <path d="M-11-70h22l5-26h-32z" fill="#ffe3a0" {...outline} />
      <path d="M-20-96h40L6-110H-6z" fill="#3a3f6e" {...outline} />
    </g>
  );
}
