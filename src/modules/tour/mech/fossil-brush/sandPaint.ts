// The look of the sand (layered noise, ripples, pebbles) and of the brush's
// print. Pure canvas painting; everything here is cosmetic.
import { mulberry32, type RNG } from "../../../../engine/rng";

type Ctx = CanvasRenderingContext2D;

export function makeCanvas(width: number, height: number): [HTMLCanvasElement, Ctx] {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return [canvas, canvas.getContext("2d") as Ctx];
}

/** Smooth random hills: a random lattice, blended between its points. */
function hills(rng: RNG, width: number, height: number, cell: number): (x: number, y: number) => number {
  const cols = Math.ceil(width / cell) + 2;
  const lattice = Float32Array.from({ length: cols * (Math.ceil(height / cell) + 2) }, () => rng());
  const ease = (t: number) => t * t * (3 - 2 * t);
  return (x, y) => {
    const cx = Math.floor(x / cell);
    const cy = Math.floor(y / cell);
    const tx = ease(x / cell - cx);
    const ty = ease(y / cell - cy);
    const i = cy * cols + cx;
    const top = lattice[i] + (lattice[i + 1] - lattice[i]) * tx;
    const low = lattice[i + cols] + (lattice[i + cols + 1] - lattice[i + cols]) * tx;
    return top + (low - top) * ty;
  };
}

/** Per-pixel sand: big soft hills, wind ripples bent by them, fine grain with dark and bright specks. */
function paintGrain(ctx: Ctx, rng: RNG, width: number, height: number, dpr: number): void {
  const image = ctx.createImageData(width, height);
  const { data } = image;
  const big = hills(rng, width, height, 70 * dpr);
  const small = hills(rng, width, height, 13 * dpr);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const hill = big(x, y);
      const ripple = Math.sin(((y / dpr) * 0.42) + hill * 9 + (x / dpr) * 0.035) * 7;
      const speck = rng();
      const grain = (speck - 0.5) * 26 + (speck > 0.985 ? 34 : 0) - (speck < 0.02 ? 46 : 0);
      const light = (hill - 0.5) * 34 + (small(x, y) - 0.5) * 20 + ripple + grain;
      const i = (y * width + x) * 4;
      data[i] = 232 + light;
      data[i + 1] = 193 + light * 0.95;
      data[i + 2] = 128 + light * 0.8;
      data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}

const STONES = ["#b98d63", "#9c7a63", "#d9b48a", "#8f8378", "#c9a27c"];

function paintPebble(ctx: Ctx, rng: RNG, x: number, y: number, r: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rng() * Math.PI);
  const squash = 0.66 + rng() * 0.2;
  const oval = (dx: number, dy: number, scale: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(dx, dy, r * scale, r * scale * squash, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  oval(r * 0.12, r * 0.3, 1.16, "rgba(84, 48, 14, 0.4)");
  oval(0, 0, 1.08, "rgba(58, 34, 20, 0.85)");
  oval(0, 0, 0.88, STONES[Math.floor(rng() * STONES.length)]);
  oval(-r * 0.24, -r * 0.24, 0.36, "rgba(255, 246, 224, 0.55)");
  ctx.restore();
}

export interface SandSkin {
  /** The dry sand on top. */
  dry: HTMLCanvasElement;
  /** The darker, damp sand under it: shows as a soft rim round every rubbed place. */
  damp: HTMLCanvasElement;
}

/** Paint a full cover of sand; sizes in CSS px. Same seed, same sand. */
export function paintSand(width: number, height: number, dpr: number, seed: number): SandSkin {
  const rng = mulberry32(seed);
  const [dry, ctx] = makeCanvas(width * dpr, height * dpr);
  paintGrain(ctx, rng, dry.width, dry.height, dpr);
  const [damp, wet] = makeCanvas(dry.width, dry.height);
  wet.drawImage(dry, 0, 0);
  wet.globalCompositeOperation = "multiply";
  wet.fillStyle = "#a8743f";
  wet.fillRect(0, 0, damp.width, damp.height);
  const pebbles = Math.round((width * height) / 4200);
  for (let i = 0; i < pebbles; i++) {
    const r = (rng() < 0.2 ? 5 + rng() * 4 : 1.8 + rng() * 2.4) * dpr;
    paintPebble(ctx, rng, rng() * dry.width, rng() * dry.height, r);
  }
  return { dry, damp };
}

/**
 * The print of the brush: a flat row of soft bristle clumps, wide across the
 * direction of travel (the x axis of the stamp), so a single pass leaves streaks.
 */
export function makeStamp(radius: number, seed: number): HTMLCanvasElement {
  const rng = mulberry32(seed);
  const [stamp, ctx] = makeCanvas(radius * 2, radius * 2);
  const dab = (x: number, y: number, r: number, alpha: number) => {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, `rgba(0, 0, 0, ${alpha})`);
    glow.addColorStop(0.55, `rgba(0, 0, 0, ${alpha * 0.8})`);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  dab(radius, radius, radius * 0.72, 0.5);
  for (let i = 0; i < 46; i++) {
    const across = (rng() * 2 - 1) * 0.86;
    const along = (rng() * 2 - 1) * 0.42 * Math.sqrt(1 - across * across);
    const r = radius * (0.07 + rng() * 0.12);
    dab(radius + along * radius, radius + across * radius, r, 0.35 + rng() * 0.5);
  }
  return stamp;
}
