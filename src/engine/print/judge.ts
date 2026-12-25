// Serialisers and verdicts for Print Lab. Pure: the planner writes
// `question.answer` with them and the widgets report the child's answer with
// them, so the store can compare plain strings. A component never decides.
import type {
  AskPayload, AskSlot, CodePayload, CubesPayload, FaultId, FlawId, KnobId, PartId, PathPayload, SlicePayload, StackPayload,
  Tumble, TurnPayload,
} from "./types";
import { drooping, shadowsOf, sliceAt, tumble } from "./vox";

/** What a solved puzzle with many right answers reports. */
export const PRINT_DONE = "printed";
const miss = (what: string) => `miss:${what}`;

/** `placed[spot] = part`, serialised in a fixed order. */
export function partsAnswer(placed: Partial<Record<PartId, PartId>>): string {
  return (Object.keys(placed) as PartId[]).sort((a, b) => a.localeCompare(b)).map((spot) => `${spot}:${placed[spot]}`).join(",");
}

export const driveAnswer = ([x, y, z]: [number, number, number]): string => `X${x} Y${y} Z${z}`;

/** The line starts at `start`, steps to side-by-side cells, never crosses itself and covers every cell. */
export function pathVerdict(payload: PathPayload, line: number[]): string {
  const { w, cells } = payload;
  const need = Array.from(cells).filter((cell) => cell === "1").length;
  const legal = line[0] === payload.start && new Set(line).size === line.length && line.every((cell, i) =>
    cells[cell] === "1" && (i === 0 || neighbours(line[i - 1], cell, w)));
  return legal && line.length === need ? PRINT_DONE : miss(line.join("-"));
}

export function neighbours(a: number, b: number, w: number): boolean {
  const rows = Math.abs(Math.floor(a / w) - Math.floor(b / w));
  const cols = Math.abs((a % w) - (b % w));
  return rows + cols === 1;
}

/** Card ids bottom first. Slices that look the same may swap. */
export function stackVerdict(payload: StackPayload, ids: string[]): string {
  const right = ids.length === payload.vox.h && ids.every((id, z) =>
    payload.cards.find((card) => card.id === id)?.cells === sliceAt(payload.vox, z));
  return right ? PRINT_DONE : miss(ids.join(">"));
}

/** What the slice looks like at a layer (same text = same picture). */
export function sliceLook(model: SlicePayload["model"], layer: number): string {
  return model.kind === "vox" ? sliceAt(model.vox, layer) : String(model.radii[layer]);
}

export const sliceLayers = (model: SlicePayload["model"]): number => (model.kind === "vox" ? model.vox.h : model.radii.length);

export function sliceVerdict(payload: SlicePayload, layer: number): string {
  return sliceLook(payload.model, layer) === sliceLook(payload.model, payload.target) ? PRINT_DONE : miss(String(layer));
}

export const supportAnswer = (cells: number[]): string => [...cells].sort((a, b) => a - b).join(",");

export function turnVerdict(payload: TurnPayload, ways: Tumble[]): string {
  const end = ways.reduce(tumble, payload.vox);
  return drooping(end).length <= payload.best ? PRINT_DONE : miss(ways.join(">") || "still");
}

/** What each knob can be set to; `ok` is the healthy level. Shown as real numbers (PLA). */
export const KNOB_LEVELS: Record<KnobId, { labels: string[]; ok: number }> = {
  heat: { labels: ["170°", "210°", "250°"], ok: 1 },
  bed: { labels: ["20°", "60°"], ok: 1 },
  gap: { labels: ["Too low", "Just right", "Too high"], ok: 1 },
  speed: { labels: ["Slow", "Normal", "Turbo"], ok: 1 },
  support: { labels: ["Off", "On"], ok: 1 },
  fill: { labels: ["0%", "15%", "100%"], ok: 1 },
};

/** Which knob a fault points at, and the level that knob stands at while the print is sick. */
export const FAULT_KNOB: Record<FaultId, { knob: KnobId; bad: number }> = {
  strings: { knob: "heat", bad: 2 },
  splits: { knob: "heat", bad: 0 },
  curl: { knob: "bed", bad: 0 },
  loose: { knob: "gap", bad: 2 },
  squashed: { knob: "gap", bad: 0 },
  ripples: { knob: "speed", bad: 2 },
  droop: { knob: "support", bad: 0 },
  sunken: { knob: "fill", bad: 0 },
};

export const doctorAnswer = (knob: KnobId, level: number): string => `${knob}:${level}`;

export function cubesVerdict(payload: CubesPayload, towers: number[]): string {
  const { size } = payload;
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const right = payload.show === "model"
    ? same(towers, payload.towers)
    : same(shadowsOf(towers, size), shadowsOf(payload.towers, size));
  return right ? PRINT_DONE : miss(towers.join(""));
}

export const spinAnswer = (rows: number[]): string => rows.join(",");

/** Values of the open numbers, in the order of `payload.open`. */
export const codeAnswer = (values: number[]): string => values.join(",");

export function codeSolution(payload: Pick<CodePayload, "lines" | "open">): number[] {
  return payload.open.map(({ line, key }) => (key === "up" ? payload.lines[line].up : payload.lines[line].nums[key]));
}

/** The program with the child's numbers in it. */
export function codeWith(payload: Pick<CodePayload, "lines" | "open">, values: number[]): CodePayload["lines"] {
  const lines = payload.lines.map((line) => ({ ...line, nums: { ...line.nums } }));
  payload.open.forEach(({ line, key }, i) => {
    if (key === "up") lines[line].up = values[i];
    else lines[line].nums[key] = values[i];
  });
  return lines;
}

/** "piece=rook;tall=40" in slot order. */
export function askAnswer(payload: AskPayload, choices: Partial<Record<AskSlot, string>>): string {
  return payload.slots.map(({ slot }) => `${slot}=${choices[slot] ?? "?"}`).join(";");
}

/** The follow-up that repairs each flaw: which part, what change (ids; words live in strings). */
export const FLAW_FIX: Record<FlawId, { part: string; change: string }> = {
  floating: { part: "head", change: "touch" },
  "thin-neck": { part: "neck", change: "thicker" },
  "round-base": { part: "base", change: "flat" },
  "too-tall": { part: "all", change: "shorter" },
  "too-wide": { part: "base", change: "narrower" },
  "wrong-head": { part: "head", change: "swap" },
};

export const fixAnswer = (part: string, change: string): string => `${part}|${change}`;
