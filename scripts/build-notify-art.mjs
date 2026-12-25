// Notification pictures — photographs Pogo's five feelings from the dev bench
// /#/tour/lab/notify (NotifyLab.tsx) into public/notify/. Run it again after
// changing Pogo's drawing, his moods or the scenes:
//
//   bun scripts/build-notify-art.mjs [--port 5290] [--out public/notify]
//
// It starts its own dev server (or uses --port of one that is running) and
// needs Chrome/Chromium (set CHROME_PATH if it is not in a usual place).
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { palettePng } from "./palette-png.mjs";

const MAX_TOTAL = 500_000;
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const out = path.resolve(arg("out", "public/notify"));

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];
  const found = candidates.find((file) => file && fs.existsSync(file));
  if (!found) throw new Error("Chrome not found — set CHROME_PATH");
  return found;
}

async function reachable(port) {
  try {
    return (await fetch(`http://localhost:${port}/`)).ok;
  } catch {
    return false;
  }
}

/** Use the dev server on --port, or start one on a spare port. */
async function devServer() {
  const given = arg("port", "");
  if (given) return { port: Number(given), stop: () => {} };
  const port = 5300 + Math.floor(Math.random() * 200);
  // Dev tool: runs the project's own vite through bunx.
  // eslint-disable-next-line sonarjs/no-os-command-from-path
  const child = spawn("bunx", ["vite", "--port", String(port), "--strictPort"], { stdio: "ignore" });
  for (let i = 0; i < 80 && !(await reachable(port)); i++) await sleep(250);
  return { port, stop: () => child.kill() };
}

const server = await devServer();
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: "new" });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 1600, deviceScaleFactor: 1 });
  await page.goto(`http://localhost:${server.port}/#/tour/lab/notify`);
  await page.waitForSelector("[data-note]", { timeout: 60_000 });
  await sleep(800);
  let total = 0;
  for (const box of await page.$$("[data-note]")) {
    const name = path.basename(await box.evaluate((el) => el.dataset.note));
    const shot = await box.screenshot({ omitBackground: true });
    // The page's own canvas unpacks the picture; palettePng packs it small.
    const { width, height, data } = await page.evaluate(async (base64) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob());
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bitmap, 0, 0);
      const rgba = ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
      let text = "";
      for (let i = 0; i < rgba.length; i += 8192) text += String.fromCharCode(...rgba.subarray(i, i + 8192));
      return { width: bitmap.width, height: bitmap.height, data: btoa(text) };
    }, Buffer.from(shot).toString("base64"));
    const png = palettePng(width, height, Buffer.from(data, "base64"));
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, name), png);
    total += png.length;
    console.log(`${name.padEnd(20)} ${width}x${height} ${(png.length / 1000).toFixed(1)} kB`);
  }
  console.log(`total ${(total / 1000).toFixed(1)} kB`);
  if (total > MAX_TOTAL) {
    console.error(`Too big: keep all pictures together under ${MAX_TOTAL / 1000} kB`);
    process.exitCode = 1;
  }
} finally {
  await browser.close();
  server.stop();
}
