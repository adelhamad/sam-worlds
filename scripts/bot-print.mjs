// Print Lab solvers for the lesson bot (lesson-bot.mjs) and, run on its own, a
// quick check of the widgets on the dev bench: every task at a few seeds, solved
// by taps.
//
//   node scripts/bot-print.mjs --port 5290 [--task path,turn] [--seeds 1,2,3] [--shots <dir>] [--w 390 --h 800]
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Card ids bottom first: each layer takes the first unused card that looks like it. */
function stackIds({ vox, cards }) {
  const area = vox.w * vox.d;
  const left = [...cards];
  return Array.from({ length: vox.h }, (_, z) => {
    const slice = vox.cells.slice(z * area, (z + 1) * area);
    return left.splice(left.findIndex((card) => card.cells === slice), 1)[0].id;
  });
}

/** Solvers by payload kind; `tid` taps the element with that test id. */
export function printSolvers(tid) {
  /** Tap these ids one after the other, `wait` ms apart. */
  const taps = async (ids, wait) => {
    for (const id of ids) {
      await tid(id);
      await sleep(wait);
    }
    await sleep(300);
  };
  const times = (id, count) => Array.from({ length: count }, () => id);
  /** The up / down taps that take a value from `from` to `to`. */
  const steps = (id, from, to) => times(`${id}-${to > from ? "up" : "down"}`, Math.abs(to - from));
  return {
    "print-parts": (q, p) => taps(p.missing.flatMap((part) => [`pl-tray-${part}`, `pl-spot-${part}`]), 260),
    "print-drive": (q, p) => taps(["x", "y", "z"].flatMap((axis, i) => steps(`pl-axis-${axis}`, p.start[i], p.goal[i])), 220),
    "print-path": (q, p) => taps(p.solution.map((cell) => `pl-cell-${cell}`), 90),
    "print-stack": (q, p) => taps(stackIds(p).map((id) => `pl-card-${id}`), 450),
    "print-slice": (q, p) => taps(times("pl-cut-up", p.target), 260),
    "print-support": (q) => taps(q.answer.split(",").map((cell) => `pl-cell-${cell}`), 120),
    "print-turn": (q, p) => taps(p.solution.map((way) => `pl-tip-${way}`), 1000),
    "print-doctor": (q) => taps([`pl-knob-${q.answer.replace(":", "-")}`], 250),
    "print-cubes": (q, p) => taps(p.towers.flatMap((tall, i) => times(`pl-tower-${i}`, tall)), 150),
    "print-spin": (q, p) => taps(p.rows.flatMap((r, i) => steps(`pl-row-${i}`, p.start[i], r)), 120),
    "print-code": (q, p) => taps(p.open.flatMap(({ start }, i) => steps(`pl-num-${i}`, start, Number(q.answer.split(",")[i]))), 140),
    "print-ask": (q) => taps(q.answer.split(";").map((part) => `pl-chip-${part.replace("=", "-")}`), 220),
    "print-fix": (q) => taps([`pl-part-${q.answer.split("|")[0]}`, `pl-change-${q.answer.split("|")[1]}`], 220),
  };
}

// ------------------------------------------------------------------ bench run

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};

const launch = () => puppeteer.launch({
  args: ["--mute-audio", "--enable-unsafe-swiftshader"], headless: "new",
  executablePath: process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});

/** The page plus what went on in it: script errors and test ids nobody has. */
async function openBench() {
  const browser = await launch();
  const page = await browser.newPage();
  await page.setViewport({ width: Number(arg("w", 390)), height: Number(arg("h", 800)), hasTouch: true });
  const errors = [];
  const missing = new Set();
  page.on("pageerror", (error) => errors.push(error.message));
  const tid = async (id) => {
    const found = await page.evaluate((test) => {
      const el = document.querySelector(`[data-testid="${test}"]`);
      if (typeof el?.click === "function") el.click();
      else el?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      return Boolean(el);
    }, id);
    if (!found) missing.add(id);
  };
  return { browser, page, errors, missing, solvers: printSolvers(tid) };
}

const BASE = `http://localhost:${arg("port", "5290")}/#/tour/lab/print`;
const SHOTS = arg("shots", "");

/** Solve one bench puzzle; returns what went amiss ("" = solved). */
async function solveOne({ page, errors, missing, solvers }, { task, seed, d }) {
  missing.clear();
  errors.length = 0;
  await page.goto(`${BASE}?task=${task}&seed=${seed}&d=${d}`, { waitUntil: "load" });
  await sleep(1300);
  // The same question the bench page plans for this address.
  const q = await page.evaluate(async (params) => {
    const { planPrintLesson } = await import("/src/engine/print/planner.ts");
    const { TASK_HOME } = await import("/src/engine/print/puzzles.ts");
    const lesson = { tasks: [params.task], unit: TASK_HOME[params.task], replace: { task: params.task } };
    return planPrintLesson(lesson, 1, params.seed, { difficulty: params.d, easier: false })[0];
  }, { task, seed, d });
  await solvers[q.payload.tour](q, q.payload);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${task}-${seed}-${d}.png` });
  await page.evaluate(() => document.querySelector(".tl-check:not(:disabled)")?.click());
  await sleep(300);
  const verdict = await page.evaluate(() => document.querySelector('[data-testid="lab-status"]')?.dataset.verdict);
  if (verdict === "true" && !errors.length) return "";
  return [verdict ? `verdict ${verdict}` : "CHECK was not ready", `no element: ${[...missing].join(" ") || "-"}`, ...errors].join(" | ");
}

async function bench() {
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const lab = await openBench();
  await lab.page.goto(BASE, { waitUntil: "load" });
  const every = await lab.page.evaluate(async () => (await import("/src/engine/print/puzzles.ts")).PRINT_TASK_IDS);
  const tasks = arg("task", "") ? arg("task", "").split(",") : every;
  const seeds = arg("seeds", "1,2").split(",").map(Number);
  let bad = 0;
  for (const run of tasks.flatMap((task) => seeds.flatMap((seed) => [0.1, 0.9].map((d) => ({ task, seed, d }))))) {
    const problem = await solveOne(lab, run);
    if (problem) bad++;
    console.log(`${problem ? "MISS" : "ok  "} ${run.task} seed ${run.seed} d ${run.d} ${problem}`);
  }
  await lab.browser.close();
  process.exit(bad ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await bench();
