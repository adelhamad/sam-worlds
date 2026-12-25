// Studio audit (My Chess Set): every design the controls allow must be closed,
// in one lump, exactly as tall and wide as the sliders say, stand on z = 0 and
// print without helper posts; its STL file must be valid; the print check must
// tell the truth about the shapes that are meant to be a problem; saved designs
// must survive any rubbish. Run alone: `bun scripts/audit-print-studio.ts`.
import {
  designSolids, FOOT_RANGE, neckRange, newDesign, NOTCHES, OWN_PIECES, OWN_ROWS, OWN_STEPS, readStudio, RINGS_MAX, rowsFrom, STUDIO_FEET, STUDIO_PIECES, tallRange,
  tidyDesign, type StudioDesign, type StudioFoot,
} from "../src/engine/print/design";
import { checkDesign, type CheckId, type DesignReport } from "../src/engine/print/designCheck";
import { HEAD_STYLES } from "../src/engine/print/designHeads";
import { modelTriangles, solidTriangles } from "../src/engine/print/mesh";
import { stlBytes } from "../src/engine/print/stl";
import type { PieceName } from "../src/engine/print/types";
import { mulberry32 } from "../src/engine/rng";
import { meshProblems } from "./audit-print-mesh";

const nameOf = (d: StudioDesign) => [d.piece, d.head, `${d.tall}x${d.foot}`, d.base, "neck", d.neck, "rings", d.rings, "gaps", d.notches, d.ownOn ? `own ${String(d.own)}` : ""].join(" ");

const lampOk = (report: DesignReport, id: CheckId) => report.lamps.find((lamp) => lamp.id === id)?.ok;

/** Reads the file back the way a slicer does. */
export function stlProblems(bytes: Uint8Array): string[] {
  const out: string[] = [];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (new TextDecoder().decode(bytes.slice(0, 5)).toLowerCase() === "solid") out.push("header says it is a text STL");
  const count = view.getUint32(80, true);
  if (bytes.length !== 84 + count * 50) return [...out, `${count} triangles do not fit in ${bytes.length} bytes`];
  if (count < 100) out.push(`only ${count} triangles`);
  let low = Infinity;
  let bad = 0;
  let turned = 0;
  let flat = 0;
  for (let n = 0; n < count; n++) {
    const v = Array.from({ length: 12 }, (_, i) => view.getFloat32(84 + n * 50 + i * 4, true));
    if (v.some((x) => !Number.isFinite(x))) bad++;
    low = Math.min(low, v[5], v[8], v[11]);
    const [u, w] = [[v[6] - v[3], v[7] - v[4], v[8] - v[5]], [v[9] - v[3], v[10] - v[4], v[11] - v[5]]];
    const c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const size = Math.hypot(...c);
    const long = Math.hypot(v[0], v[1], v[2]);
    if (long === 0) flat++;
    else if (Math.abs(long - 1) > 1e-3 || (size > 1e-6 && (c[0] * v[0] + c[1] * v[1] + c[2] * v[2]) / size < 0.99)) turned++;
  }
  if (bad) out.push(`${bad} triangles are not finite`);
  if (turned) out.push(`${turned} normals do not fit their triangle`);
  if (flat > count * 0.01) out.push(`${flat} triangles without a face`);
  if (low !== 0) out.push(`stands on z = ${low}, not 0`);
  return out;
}

/** What must hold for everything the sliders make (his own outline may be as wild as he likes). */
function checkTurned(design: StudioDesign, report: DesignReport): string[] {
  const out: string[] = [];
  if (Math.abs(report.wide - design.foot) > 0.05) out.push(`${report.wide.toFixed(2)} mm wide`);
  if (design.base !== "bowl" && !lampOk(report, "slope")) out.push(`droops ${JSON.stringify(report.lamps[2])}`);
  if (design.base === "bowl" && lampOk(report, "stand")) out.push("a round foot passes as steady");
  if (lampOk(report, "square") !== design.foot <= 37.5) out.push("the square lamp does not fit the foot");
  return out;
}

function checkOne(design: StudioDesign, mesh = true): string[] {
  const out: string[] = [];
  const solids = designSolids(design);
  if (mesh) solids.forEach((solid, i) => meshProblems(solidTriangles(solid)).forEach((what) => out.push(`[${i} ${solid.kind}] ${what}`)));
  const report = checkDesign(design);
  out.push(...(design.ownOn ? [] : checkTurned(design, report)));
  if (Math.abs(report.tall - design.tall) > 0.05) out.push(`${report.tall.toFixed(2)} mm tall`);
  if (report.lumps !== 1) out.push(`${report.lumps} separate lumps`);
  const { grams, minutes, layers } = report;
  if (!(grams > 0.2 && grams < 60) || !(minutes > 15 && minutes < 420) || layers !== Math.ceil(design.tall / 0.2 - 1e-6)) out.push(`odd guess: ${grams.toFixed(1)} g, ${minutes.toFixed(0)} min, ${layers} layers`);
  return out.map((what) => `${nameOf(design)}: ${what}`);
}

/** The two other feet are tried only slim and tall, or wide and low. */
const sizesOf = (piece: PieceName, base: StudioFoot): Array<[tall: number, foot: number]> => {
  const { min, max } = tallRange(piece);
  const crossed: Array<[number, number]> = [[max, FOOT_RANGE.min], [min, FOOT_RANGE.max]];
  return base === "step" ? [...crossed, [min, FOOT_RANGE.min], [max, FOOT_RANGE.max]] : crossed;
};

/** The extremes of every control: size, foot, head and base with each other; neck, rings and gaps in turns. */
function extremes(): StudioDesign[] {
  const out: StudioDesign[] = [];
  for (const piece of STUDIO_PIECES) for (const head of HEAD_STYLES[piece]) for (const base of STUDIO_FEET) {
    for (const [tall, foot] of sizesOf(piece, base)) {
      const { min: thin, max: thick } = neckRange(foot);
      const pairs = out.length % 4 ? [[thin, 0], [thick, RINGS_MAX]] : [[thin, RINGS_MAX], [thick, 0]];
      pairs.forEach(([neck, rings], i) => out.push({ ...newDesign(piece), head, base, tall, foot, neck, rings, notches: i ? NOTCHES.min : NOTCHES.max }));
    }
  }
  return out;
}

function ownOnes(): StudioDesign[] {
  const rng = mulberry32(11);
  return OWN_PIECES.flatMap((piece) => {
    const usual = newDesign(piece);
    const rows = [rowsFrom(usual), Array(OWN_ROWS).fill(2), Array(OWN_ROWS).fill(OWN_STEPS), [20, 2, 20, 2, 20, 2, 20, 2, 20, 2, 20, 2], ...Array.from({ length: 12 }, () => Array.from({ length: OWN_ROWS }, () => 2 + Math.floor(rng() * 19)))];
    return rows.map((own) => ({ ...usual, own, ownOn: true }));
  });
}

function checkHonesty(): string[] {
  const out: string[] = [];
  const pawn = newDesign("pawn");
  const own = (rows: number[]) => checkDesign({ ...pawn, own: rows, ownOn: true });
  for (const piece of STUDIO_PIECES) {
    const dark = checkDesign(newDesign(piece)).lamps.filter((lamp) => !lamp.ok);
    if (dark.length) out.push(`the first ${piece} already has amber lamps: ${dark.map((lamp) => lamp.id).join(", ")}`);
  }
  if (lampOk(own([20, 20, 6, 6, 6, 6, 6, 20, 20, 16, 12, 8]), "slope")) out.push("a wide shelf in the air passes the slope lamp");
  if (!lampOk(own([20, 18, 14, 10, 8, 8, 8, 10, 12, 12, 10, 6]), "slope")) out.push("a gentle outline does not pass the slope lamp");
  if (lampOk(own([4, 6, 8, 10, 14, 16, 16, 14, 12, 10, 8, 6]), "stand")) out.push("a tiny foot passes as steady");
  if (lampOk(own([20, 16, 8, 4, 2, 2, 4, 8, 12, 12, 10, 6]), "neck")) out.push("a hair-thin outline passes as strong");
  for (const piece of STUDIO_PIECES) for (const neck of [2, 3, 5]) {
    if (lampOk(checkDesign({ ...newDesign(piece), neck }), "neck") !== neck >= 4) out.push(`${piece} with a neck of ${neck} mm: the neck lamp says the opposite`);
  }
  const kept = own(rowsFrom(pawn));
  if (kept.lamps.some((lamp) => !lamp.ok)) out.push(`his outline starts with amber lamps: ${JSON.stringify(kept.lamps.filter((lamp) => !lamp.ok))}`);
  return out;
}

function checkSaves(): string[] {
  const out: string[] = [];
  const rubbish = [undefined, null, 7, "x", {}, { designs: null }, { designs: { pawn: 3 }, printed: "pawn" }, { designs: { rook: { tall: NaN, foot: 900, neck: -4, head: "cross", color: "red", own: [1], name: 5 } }, saved: ["rook", "duck"] }];
  for (const raw of rubbish) {
    try {
      const studio = readStudio(raw as Parameters<typeof readStudio>[0]);
      for (const piece of STUDIO_PIECES) out.push(...checkOne(studio.designs[piece] ?? newDesign(piece)));
    } catch (error) {
      out.push(`a save of ${JSON.stringify(raw)} breaks the studio: ${String(error)}`);
    }
  }
  for (const design of [...ownOnes(), newDesign("king")]) {
    if (JSON.stringify(tidyDesign(design.piece, JSON.parse(JSON.stringify(design)))) !== JSON.stringify(design)) out.push(`${nameOf(design)} changes when it is saved and read again`);
  }
  return out;
}

export function auditPrintStudio(): string[] {
  const out = [...checkHonesty(), ...checkSaves()];
  [...extremes(), ...ownOnes()].forEach((design, i) => out.push(...checkOne(design, i % 2 === 0)));
  for (const piece of STUDIO_PIECES) for (const head of HEAD_STYLES[piece]) {
    const design = { ...newDesign(piece), head };
    out.push(...stlProblems(stlBytes(modelTriangles(designSolids(design)), `Sam's ${piece}`)).map((what) => `STL ${piece} ${head}: ${what}`));
  }
  return out;
}

if (import.meta.main) {
  const problems = auditPrintStudio();
  problems.slice(0, 60).forEach((line) => console.log(line));
  for (const piece of STUDIO_PIECES) {
    const { grams, minutes, layers, neck, contact } = checkDesign(newDesign(piece));
    console.log(`${piece}: ${layers} layers, ${minutes.toFixed(0)} min, ${grams.toFixed(1)} g, neck ${neck.toFixed(1)}, stands on ${contact.toFixed(1)}`);
  }
  console.log(problems.length ? `print studio: ${problems.length} problems` : "print studio: ok");
  if (problems.length) process.exitCode = 1;
}
