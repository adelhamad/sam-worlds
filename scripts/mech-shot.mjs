// Photographs one mechanic in the dev lab and plays it with its bot solver.
//   node scripts/mech-shot.mjs --id fossil-find --port 5301 --out /tmp/shots
// Options: --levels 1,2,3,4  --seeds 1  --sizes 360x740,390x844,820x1180,844x390
// Needs a running dev server (bunx vite --port 5301 --strictPort).
// Prints one line per puzzle: solved or not, page errors, sideways overflow.
import fs from "node:fs";
import puppeteer from "puppeteer-core";
import { MECH_SELF_SUBMITTING, MECH_SOLVERS } from "./bot/index.mjs";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const id = arg("id", "fossil-map");
const port = arg("port", "5301");
const out = arg("out", "");
const list = (name, fallback) => arg(name, fallback).split(",");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const chrome = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
if (out) fs.mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({ args: ["--mute-audio"], executablePath: chrome, headless: "new" });
let bad = 0;

async function run(size, level, seed) {
  const [width, height] = size.split("x").map(Number);
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.setViewport({ width, height, deviceScaleFactor: 2, hasTouch: true });
  const tap = (selector) => page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    if (typeof el.click === "function") el.click(); else el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    return true;
  }, selector);
  const tid = (name) => tap(`[data-testid="${name}"]`);
  const shot = async (name) => { if (out) await page.screenshot({ path: `${out}/${id}-L${level}-s${seed}-${size}-${name}.png` }); };
  const open = (view) => page.goto(`http://localhost:${port}/?v=${view}#/tour/lab/mech?id=${id}&level=${level}&seed=${seed}&view=${view}`, { waitUntil: "load" });
  await open("play");
  await page.waitForFunction(() => window.__mechLab, { timeout: 15000 });
  await sleep(900);
  await shot("1-start");
  const { question } = await page.evaluate(() => window.__mechLab);
  await MECH_SOLVERS[id](question, question.payload, { page, tid, tap, sleep });
  await sleep(300);
  if (!MECH_SELF_SUBMITTING.includes(id)) { await shot("2-draft"); await tap(".tl-check:not(:disabled)"); }
  for (let i = 0; i < 40 && !(await page.evaluate(() => window.__mechLab.sent)); i++) await sleep(150);
  await shot("3-solved");
  const state = await page.evaluate(() => ({ sent: window.__mechLab.sent, wide: document.documentElement.scrollWidth - innerWidth }));
  await open("teach");
  await sleep(1200);
  await shot("4-teach");
  await open("demo");
  await sleep(1500);
  await shot("5-demo");
  const ok = state.sent === question.answer && errors.length === 0 && state.wide <= 0;
  if (!ok) bad += 1;
  console.log(`${ok ? "ok " : "BAD"} ${id} L${level} seed ${seed} ${size} sent=${state.sent} answer=${question.answer} overflow=${state.wide} ${errors.slice(0, 2).join(" | ")}`);
  await page.close();
}

for (const size of list("sizes", "390x844")) for (const level of list("levels", "1,2,3,4")) for (const seed of list("seeds", "1")) await run(size, level, seed);
await browser.close();
process.exit(bad ? 1 : 0);
