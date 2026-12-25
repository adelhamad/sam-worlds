// A 3D-printed chess piece drawn the way the printer makes it: a stack of thin
// layers. Shared by the Print Lab emblem, home scene and path scenery.

const INK = "#16123a";

/** Half-width of each layer, from the bed up. */
const PROFILES = {
  P: [15, 16, 14, 10, 8, 7, 6, 6, 11, 7, 9, 11, 11, 9, 5],
  R: [16, 17, 15, 11, 10, 10, 10, 10, 10, 10, 11, 14, 15, 15],
  B: [15, 16, 14, 10, 8, 7, 6, 11, 7, 9, 11, 11, 10, 8, 6, 3, 4],
  N: [16, 17, 15, 10, 9, 9, 10, 11, 12, 13, 14, 12, 9, 7, 5, 4],
  Q: [17, 18, 16, 12, 10, 8, 7, 7, 6, 12, 8, 9, 11, 13, 15, 8, 4],
  K: [17, 18, 16, 12, 10, 9, 8, 7, 12, 8, 10, 12, 13, 5, 3, 8, 3],
} as const;

export type PrintPiece = keyof typeof PROFILES;

/** Filament colours: [plastic, shade between layers]. */
export const FILAMENT = {
  orange: ["#ff9f43", "#d9731c"],
  cream: ["#f6ead0", "#cfbb90"],
  teal: ["#35c9b4", "#1f9484"],
  violet: ["#a98bff", "#7b5ce0"],
  coral: ["#ff7a70", "#d4483f"],
  blue: ["#6ea8ff", "#4677d8"],
  dim: ["#4d4a86", "#3c3970"],
} as const;

export type Filament = keyof typeof FILAMENT;

export const layersOf = (piece: PrintPiece): number => PROFILES[piece].length;

interface StackProps {
  piece: PrintPiece;
  /** Middle of the piece's foot. */
  x: number;
  y: number;
  color: Filament;
  /** Height of one layer. */
  h?: number;
  /** Stretch of the widths. */
  wide?: number;
  /** Stop after this many layers: a half-printed piece. */
  upTo?: number;
  /** Ink width; 0 for far-away shapes. */
  line?: number;
}

export function stack({ piece, x, y, color, h = 4, wide = 1, upTo, line = 3 }: StackProps) {
  const [fill, shade] = FILAMENT[color];
  const rows = PROFILES[piece].slice(0, upTo).map((half, i) => ({ half: half * wide, top: y - (i + 1) * h }));
  const bar = (row: { half: number; top: number }) => ({ x: x - row.half, y: row.top, width: row.half * 2, height: h + 0.4, rx: h / 2 });
  return (
    <g>
      {line > 0 && rows.map((row, i) => <rect key={i} {...bar(row)} fill={INK} stroke={INK} strokeWidth={line * 2} />)}
      {rows.map((row, i) => <rect key={i} {...bar(row)} fill={fill} />)}
      <path d={rows.map((row) => `M${x - row.half + h / 2} ${row.top + h}h${row.half * 2 - h}`).join("")} stroke={shade} strokeWidth={h * 0.3} strokeLinecap="round" />
    </g>
  );
}

/** A reel of filament seen from the side of its flange, centred on (x, y). */
export function reel(x: number, y: number, r: number, color: Filament, line = 3) {
  const [fill, shade] = FILAMENT[color];
  const pen = line > 0 ? { stroke: INK, strokeWidth: line } : {};
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color === "dim" ? "#3a3766" : "#5b6787"} {...pen} />
      <circle cx={x} cy={y} r={r * 0.74} fill={fill} {...pen} />
      <circle cx={x} cy={y} r={r * 0.55} fill="none" stroke={shade} strokeWidth={r * 0.08} />
      <circle cx={x} cy={y} r={r * 0.34} fill={color === "dim" ? "#2b2958" : "#fff4dc"} {...pen} />
      {/* three holes, so a turning reel is seen to turn */}
      {[0, 120, 240].map((turn) => <circle key={turn} cx={x} cy={y - r * 0.18} r={r * 0.08} fill={INK} transform={`rotate(${turn} ${x} ${y})`} />)}
    </g>
  );
}
