// Drawn parts of the cube puzzles: the three shadow cards and a small slanted
// picture of a set of towers (for the teach card).
import { shadowsOf } from "../../../../engine/print/vox";
import { DESIGN } from "../../../../strings/print/design";

const S = DESIGN.cubes;
export type View = "front" | "side" | "top";
export const VIEWS: View[] = ["front", "side", "top"];

/** Shadow of the towers from one side: which squares of the card are dark, row 0 at the bottom. */
export function shadowCells(towers: number[], size: number, maxTall: number, view: View): { rows: number; cells: boolean[] } {
  const { front, side, top } = shadowsOf(towers, size);
  if (view === "top") return { rows: size, cells: top };
  const line = view === "front" ? front : side;
  return { rows: maxTall, cells: Array.from({ length: maxTall * size }, (_, i) => line[i % size] > Math.floor(i / size)) };
}

const U = 20;
/** The shadow on squared paper; where the front of the model is, there is the plate's tab. */
export function ShadowPicture({ towers, size, maxTall, view, className = "" }: { towers: number[]; size: number; maxTall: number; view: View; className?: string }) {
  const { rows, cells } = shadowCells(towers, size, maxTall, view);
  const [w, h] = [size * U, rows * U];
  const lines = [...Array.from({ length: size + 1 }, (_, i) => `M${i * U} 0V${h}`), ...Array.from({ length: rows + 1 }, (_, i) => `M0 ${i * U}H${w}`)].join("");
  return (
    <svg className={`pl-shadow ${className}`} viewBox={`-7 -3 ${w + 14} ${h + 13}`} aria-hidden="true">
      <path d={lines} className="pl-shadow-grid" />
      {cells.map((dark, i) => (dark ? (
        <rect key={i} className="pl-shadow-cell" x={(i % size) * U - 0.3} y={(rows - 1 - Math.floor(i / size)) * U - 0.3} width={U + 0.6} height={U + 0.6} />
      ) : null))}
      {view === "top" ? <path className="pl-shadow-tab" d={`M${w / 2 - 9} ${h + 1}h18l-2 6h-14z`} /> : <path className="pl-shadow-floor" d={`M-4 ${h + 1}H${w + 4}`} />}
      {view === "side" && <path className="pl-shadow-tab" d={`M-5 ${h + 1}h9v6h-9z`} />}
    </svg>
  );
}

const A = 17;
const B = 9;
const C = 19;
/** Towers seen from the front right. `lit` = one tower that stands out. */
export function CubesPicture({ towers, size, lit = -1, colour, deep, bright }: { towers: number[]; size: number; lit?: number; colour: string; deep: string; bright: string }) {
  const at = (x: number, y: number, z: number): [number, number] => [(x + y) * A, (x - y) * B - z * C];
  const poly = (...points: Array<[number, number]>) => points.map((point) => point.join()).join(" ");
  const spots = Array.from({ length: size * size }, (_, i) => i).sort((a, b) => (a % size) - Math.floor(a / size) - ((b % size) - Math.floor(b / size)));
  return (
    <svg className="pl-iso" viewBox={`-6 ${-size * B - 4 * C} ${2 * size * A + 12} ${2 * size * B + 4 * C + 16}`} aria-hidden="true">
      <polygon points={poly(at(0, 0, 0), at(size, 0, 0), at(size, size, 0), at(0, size, 0))} fill="#39457c" stroke="#5a69ab" strokeWidth="1.5" />
      <path d={`M${at(size / 2 - 0.4, -0.05, 0)}L${at(size / 2 + 0.4, -0.05, 0)}l-3 6l${-0.8 * A + 3} ${-0.8 * B}z`} fill="#ffd166" />
      {spots.map((i) => {
        const [x, y] = [i % size, Math.floor(i / size)];
        const on = i === lit;
        return (
          <g key={i} className={on ? "pl-iso-lit" : ""} opacity={lit < 0 || on ? 1 : 0.55}>
            {on && <polygon points={poly(at(x, y, 0), at(x + 1, y, 0), at(x + 1, y + 1, 0), at(x, y + 1, 0))} fill="none" stroke="#ffb454" strokeWidth="3.5" strokeLinejoin="round" />}
            {Array.from({ length: towers[i] ?? 0 }, (_, z) => (
              <g key={z} stroke={deep} strokeWidth="1" strokeLinejoin="round">
                <polygon points={poly(at(x, y, z), at(x + 1, y, z), at(x + 1, y, z + 1), at(x, y, z + 1))} fill={colour} />
                <polygon points={poly(at(x + 1, y, z), at(x + 1, y + 1, z), at(x + 1, y + 1, z + 1), at(x + 1, y, z + 1))} fill={deep} />
                <polygon points={poly(at(x, y, z + 1), at(x + 1, y, z + 1), at(x + 1, y + 1, z + 1), at(x, y + 1, z + 1))} fill={bright} />
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/** Which way the front and the right side are, as small signs at the plan. */
export function PlanSign({ view }: { view: "front" | "side" }) {
  return (
    <span className={`pl-plan-sign is-${view}`}>
      <svg viewBox="0 0 20 14" aria-hidden="true"><path d="M10 1l8 11H2z" fill="currentColor" /></svg>
      {view === "front" ? S.front : S.side}
    </span>
  );
}
