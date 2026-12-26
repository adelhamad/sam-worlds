// Toy Box audit: every toy and every top of the Magic Piece, at the ends of its
// sliders, must be closed, one lump per part, stand on the plate and print
// without helper posts; pegs must fit their holes with the air that was asked
// for; saves must survive rubbish. Run alone: `bun scripts/audit-print-toys.ts [toy]`.
import { availableParallelism } from "node:os";
import { readStudio } from "../src/engine/print/design";
import { FIT_GAP, holeOutline, PEG_R, PEG_TALL, shoulderOf, type Fit } from "../src/engine/print/magic";
import { modelBounds, modelTriangles, solidTriangles } from "../src/engine/print/mesh";
import { stlBytes } from "../src/engine/print/stl";
import { checkToy, makeToy, newToy, sizeOf, tidyToy, TOY_SPECS, TOYS, toyTall, toyWide, type ToyDesign, type ToyId } from "../src/engine/print/toys";
import { meshProblems } from "./audit-print-mesh";
import { stlProblems } from "./audit-print-studio";

const near = (a: number, b: number, by = 0.06) => Math.abs(a - b) <= by;

function sizeProblems(design: ToyDesign): string[] {
  const { toy, tall, wide } = design;
  // These are built from two parts, or are measured from side to side.
  if (toy === "magic" || toy === "top") return [];
  const made = sizeOf(makeToy(design).whole);
  const out = near(made.tall, tall) ? [] : [`${made.tall.toFixed(2)} mm tall`];
  if (toy !== "dino" && toy !== "sea" && !near(made.wide, wide)) out.push(`${made.wide.toFixed(2)} mm wide`);
  return out;
}

function checkOne(design: ToyDesign, usual: boolean): string[] {
  const out = sizeProblems(design);
  const { plate, whole } = makeToy(design);
  for (const { id, solids } of plate) {
    solids.forEach((solid, i) => meshProblems(solidTriangles(solid)).forEach((what) => out.push(`${id} [${i} ${solid.kind}] ${what}`)));
    const low = modelBounds(solids).min[2];
    if (!near(low, 0, 0.001)) out.push(`${id} stands on z = ${low.toFixed(3)}`);
    if (usual) out.push(...stlProblems(stlBytes(modelTriangles(solids), "Sam's toy")).map((what) => `${id} STL: ${what}`));
  }
  whole.forEach(({ id, solids }) => solids.forEach((solid, i) => meshProblems(solidTriangles(solid)).forEach((what) => out.push(`whole ${id} [${i}] ${what}`))));
  const { lumps, lamps, grams, minutes } = checkToy(design);
  if (lumps !== 1) out.push(`${lumps} lumps in a part`);
  for (const lamp of lamps) if (!lamp.ok && (usual || lamp.id !== "stand")) out.push(`${lamp.id} is amber at z ${lamp.z.toFixed(1)}, r ${lamp.r.toFixed(1)}`);
  if (!(grams > 0.5 && grams < 160) || !(minutes > 8 && minutes < 900)) out.push(`odd guess: ${grams.toFixed(1)} g, ${minutes.toFixed(0)} min`);
  return out.map((what) => `${design.toy} ${design.style} ${design.tall}x${design.wide}: ${what}`);
}

function sizes(toy: ToyId): Array<[tall: number, wide: number]> {
  const [t, w, usual] = [toyTall(toy), toyWide(toy), newToy(toy)];
  return [[usual.tall, usual.wide], [t.min, w.min], [t.min, w.max], [t.max, w.min], [t.max, w.max]];
}

function checkPeg(): string[] {
  const out: string[] = [];
  for (const [fit, gap] of Object.entries(FIT_GAP) as Array<[Fit, number]>) {
    const [apex, roof, wall] = holeOutline(gap);
    if (!near(wall[0] - PEG_R, gap, 1e-6)) out.push(`the ${fit} hole has ${wall[0] - PEG_R} mm of air`);
    if (roof[1] <= PEG_TALL || apex[1] - roof[1] < roof[0] - 1e-6) out.push(`the ${fit} hole is too shallow or its roof too flat`);
  }
  // One body for every top: it must not change with the style.
  const bodies = new Set(TOY_SPECS.magic.styles.map((style) => JSON.stringify(makeToy({ ...newToy("magic"), style }).plate[0].solids)));
  if (bodies.size !== 1) out.push("the magic body changes with its top");
  const { whole } = makeToy(newToy("magic"));
  if (whole[1].at[2] !== shoulderOf(newToy("magic").tall)) out.push("the top does not sit on the shoulder");
  return out;
}

function checkSaves(): string[] {
  const out: string[] = [];
  for (const raw of [undefined, null, 3, "x", {}, { designs: { magic: 4, top: { tall: NaN, wide: 999, style: "cat", fit: 1, name: 7 } }, printed: ["duck", "top"], paid: "top" }]) {
    try {
      const { toys } = readStudio({ toys: raw } as unknown as Parameters<typeof readStudio>[0]);
      for (const toy of TOYS) if (toys.designs[toy] && JSON.stringify(tidyToy(toy, toys.designs[toy])) !== JSON.stringify(toys.designs[toy])) out.push(`${toy} is not tidy after reading ${JSON.stringify(raw)}`);
    } catch (error) {
      out.push(`a save of ${JSON.stringify(raw)} breaks the Toy Box: ${String(error)}`);
    }
  }
  if (readStudio({ designs: {} }).toys.saved.length) out.push("an old save does not get an empty Toy Box");
  return out;
}

export function auditPrintToys(only?: string): string[] {
  const out = [...checkPeg(), ...checkSaves()];
  for (const toy of TOYS) {
    if (only && toy !== only) continue;
    for (const style of TOY_SPECS[toy].styles) sizes(toy).forEach(([tall, wide], i) => out.push(...checkOne({ ...newToy(toy), style, tall, wide }, i === 0)));
  }
  return out;
}

async function allAtOnce(): Promise<string[]> {
  const todo: ToyId[] = [...TOYS];
  const out: string[] = [];
  const worker = async () => {
    for (let toy = todo.shift(); toy; toy = todo.shift()) {
      const run = Bun.spawn(["bun", import.meta.path, toy], { stdout: "pipe", stderr: "inherit" });
      const text = await new Response(run.stdout).text();
      if (await run.exited) out.push(...text.trim().split("\n").slice(0, -1), `${toy}: see above`);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(4, availableParallelism() - 1)) }, worker));
  return out;
}

if (import.meta.main) {
  // Without a name: every toy in its own process, a few at a time, so it takes as long as the slowest one.
  const only = process.argv[2];
  const problems = only ? auditPrintToys(only) : await allAtOnce();
  problems.slice(0, 80).forEach((line) => console.log(line));
  console.log(problems.length ? `toy box: ${problems.length} problems` : "toy box: ok");
  if (problems.length) process.exitCode = 1;
}
