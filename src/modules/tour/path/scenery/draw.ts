// Path-string helpers for the scenery art. Pure; every strip they draw tiles.

/** The dark outline of the toy style, shared by everything drawn close up. */
export const INK = "#16123a";
export const outline = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
export const thin = { ...outline, strokeWidth: 3 } as const;

const r1 = (value: number) => Math.round(value * 10) / 10;

/** A soft rolling line through evenly spaced heights that meets itself at the tile's edge. */
export function crest(width: number, heights: number[]): string {
  const step = width / heights.length;
  const at = (i: number) => heights[(i + heights.length) % heights.length];
  let d = `M0 ${at(0)}`;
  for (let i = 0; i < heights.length; i += 1) {
    const c1 = at(i) + (at(i + 1) - at(i - 1)) / 6;
    const c2 = at(i + 1) - (at(i + 2) - at(i)) / 6;
    d += `C${r1((i + 1 / 3) * step)} ${r1(c1)} ${r1((i + 2 / 3) * step)} ${r1(c2)} ${r1((i + 1) * step)} ${at(i + 1)}`;
  }
  return d;
}

/** The same line, filled down to the floor of the strip. */
export function hills(width: number, floor: number, heights: number[]): string {
  return `${crest(width, heights)}V${floor}H0Z`;
}

/** A row of flat-roofed blocks: [width, top] each, filled down to the floor. */
export function skyline(floor: number, blocks: [number, number][]): string {
  let d = `M0 ${floor}`;
  for (const [width, top] of blocks) d += `V${top}h${width}`;
  return `${d}V${floor}Z`;
}

/** A grid of small rectangles (windows); `skip` leaves every n-th one dark. */
export function windows(x: number, y: number, cols: number, rows: number, size: [number, number], gap: [number, number], skip = 0): string {
  let d = "";
  for (let i = 0; i < cols * rows; i += 1) {
    if (skip > 0 && (i * 7 + 3) % skip === 0) continue;
    const left = x + (i % cols) * (size[0] + gap[0]);
    const top = y + Math.floor(i / cols) * (size[1] + gap[1]);
    d += `M${left} ${top}h${size[0]}v${size[1]}h${-size[0]}z`;
  }
  return d;
}

/** A toothed wheel around (c, c). */
export function gear(c: number, radius: number, teeth: number): string {
  const inner = radius * 0.8;
  const points: string[] = [];
  for (let i = 0; i < teeth; i += 1) {
    const turn = (Math.PI * 2) / teeth;
    for (const [part, r] of [[0, inner], [0.2, radius], [0.5, radius], [0.7, inner]]) {
      const angle = (i + part) * turn;
      points.push(`${r1(c + Math.cos(angle) * r)} ${r1(c + Math.sin(angle) * r)}`);
    }
  }
  return `M${points.join("L")}Z`;
}
