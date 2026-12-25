// The sand on one stone: rubbing, the big-brush sweep, the final gust of wind.
// Plain class on three canvases (damp sand, dry sand, flying grains) and the
// brush element; React only creates it, listens and destroys it.
import { fossilSfx } from "../../../../engine/feedback/fossilSfx";
import { reducedMotion } from "../../exercises/shared";
import { SandGrains } from "./sandGrains";
import { makeStamp, paintSand } from "./sandPaint";

/** Room around the stone where grains may still fly (CSS px; same as the CSS inset). */
const GRAIN_PAD = 26;
/** Share of the stone that must be clean before the wind takes the rest. */
const CLEAN_ENOUGH = 0.55;
/** Less room below, so the canvas never makes a tight lesson screen scroll. */
const GRAIN_FOOT = 6;
const COLS = 26;
const SWEEP_MS = 420;
const GUST_MS = 700;
const BRUSH_SOUND_MS = 95;
/** Heights of the big brush's strokes, best first (share of the stone's height). */
const SWEEP_ROWS = [0.5, 0.26, 0.74, 0.08, 0.92, 0.38, 0.62];

export interface SandParts {
  box: HTMLElement;
  damp: HTMLCanvasElement;
  dry: HTMLCanvasElement;
  grains: HTMLCanvasElement;
  brush: HTMLElement;
}

export interface SandEvents {
  seed: number;
  /** The first real rub (by hand or big brush). */
  onFirst?: () => void;
  /** The demo rubs by itself without a sound. */
  silent?: () => boolean;
  /** All sand is gone. */
  onClean: () => void;
}

interface Dab {
  x: number;
  y: number;
  angle: number;
  scale: number;
}

export class SandField {
  private width = 0;
  private height = 0;
  private dpr = 1;
  private radius = 30;
  private stamp: HTMLCanvasElement | null = null;
  private readonly dabs: Dab[] = []; // in shares of the stone, so a resize can replay them
  private readonly grains = new SandGrains();
  private cells = new Uint8Array(0);
  private rows = 1;
  private cleaned = 0;
  private last: { x: number; y: number } | null = null;
  private tilt = 0;
  private raf = 0;
  private then = 0;
  private soundAt = 0;
  private clinked = false;
  private touched = false;
  private state: "sandy" | "gust" | "clean" = "sandy";
  private sweeps = { waiting: 0, done: 0, start: 0 };
  private gustStart = 0;
  private readonly watcher: ResizeObserver;

  constructor(private readonly parts: SandParts, private readonly events: SandEvents) {
    this.resize();
    this.watcher = new ResizeObserver(() => this.resize());
    this.watcher.observe(parts.box);
  }

  destroy(): void {
    this.watcher.disconnect();
    cancelAnimationFrame(this.raf);
    this.sweeps.waiting = 0;
    this.state = "clean";
  }

  // ---------- drawing surface ----------

  private resize(): void {
    const width = this.parts.box.clientWidth;
    const height = this.parts.box.clientHeight;
    if (this.state !== "sandy" || width < 8 || height < 8 || (width === this.width && height === this.height)) return;
    this.width = width;
    this.height = height;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.radius = Math.min(62, Math.max(26, Math.min(width, height) * 0.15));
    this.stamp = makeStamp(this.radius * this.dpr, this.events.seed);
    const skin = paintSand(width, height, this.dpr, this.events.seed);
    for (const [canvas, source] of [[this.parts.dry, skin.dry], [this.parts.damp, skin.damp]] as const) {
      canvas.width = source.width;
      canvas.height = source.height;
      canvas.getContext("2d")?.drawImage(source, 0, 0);
    }
    this.parts.grains.width = Math.round((width + GRAIN_PAD * 2) * this.dpr);
    this.parts.grains.height = Math.round((height + GRAIN_PAD + GRAIN_FOOT) * this.dpr);
    this.rows = Math.max(6, Math.round((COLS * height) / width));
    this.cells = new Uint8Array(COLS * this.rows);
    this.cleaned = 0;
    this.last = null;
    this.dabs.forEach((dab) => this.print(dab));
    this.parts.brush.style.transform = `translate3d(${width * 0.76}px, ${height * 0.76}px, 0)`;
  }

  /** Wipe one brush print out of both layers; the damp one a little less, which leaves the rim. */
  private print({ x, y, angle, scale }: Dab): void {
    if (!this.stamp) return;
    for (const [canvas, size] of [[this.parts.dry, 1], [this.parts.damp, 0.84]] as const) {
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      const r = this.radius * this.dpr * scale * size;
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.translate(x * canvas.width, y * canvas.height);
      ctx.rotate(angle);
      ctx.drawImage(this.stamp, -r, -r, r * 2, r * 2);
      ctx.restore();
    }
    this.markCells(x, y, scale);
  }

  private markCells(x: number, y: number, scale: number): void {
    const reach = this.radius * scale * 0.8;
    const cw = this.width / COLS;
    const ch = this.height / this.rows;
    const px = x * this.width;
    const py = y * this.height;
    for (let row = Math.max(0, Math.floor((py - reach) / ch)); row < this.rows && row * ch < py + reach; row++) {
      for (let col = Math.max(0, Math.floor((px - reach) / cw)); col < COLS && col * cw < px + reach; col++) {
        const i = row * COLS + col;
        if (this.cells[i] || Math.hypot((col + 0.5) * cw - px, (row + 0.5) * ch - py) > reach) continue;
        this.cells[i] = 1;
        this.cleaned += 1;
      }
    }
  }

  get share(): number {
    return this.cells.length ? this.cleaned / this.cells.length : 0;
  }

  // ---------- rubbing ----------

  /** Rub to a point of the stone (CSS px from its corner). The first call after `lift` only puts the brush down. */
  rubTo(x: number, y: number, scale = 1): void {
    if (this.state !== "sandy") return;
    this.touch();
    const from = this.last ?? { x: x - 0.01, y };
    const dx = x - from.x;
    const dy = y - from.y;
    const far = Math.hypot(dx, dy);
    const step = this.radius * scale * 0.24;
    if (this.last && far < step * 0.5) { this.placeBrush(x, y, 0); return; }
    const angle = Math.atan2(dy, dx);
    const count = Math.max(1, Math.ceil(far / step));
    for (let i = 1; i <= count; i++) {
      const dab = { x: (from.x + (dx * i) / count) / this.width, y: (from.y + (dy * i) / count) / this.height, angle, scale };
      this.dabs.push(dab);
      this.print(dab);
    }
    this.last = { x, y };
    if (!reducedMotion()) this.grains.spray(x, y, dx / (far || 1), dy / (far || 1), Math.min(7, 1 + Math.round(far / 7)), this.radius * scale);
    this.placeBrush(x, y, dx);
    this.scratch();
    if (!this.clinked && this.share > 0.2) { this.clinked = true; this.play(fossilSfx.clink); }
    if (this.share >= CLEAN_ENOUGH) this.gust();
    this.wake();
  }

  lift(): void {
    this.last = null;
    this.parts.brush.removeAttribute("data-busy");
  }

  /** One wide stroke across the stone (the Big brush button). Taps while it moves are remembered. */
  sweep(): void {
    if (this.state !== "sandy") return;
    this.sweeps.waiting += 1;
    this.touch();
    if (this.sweeps.waiting === 1) this.sweeps.start = performance.now();
    this.wake();
  }

  private touch(): void {
    if (this.touched) return;
    this.touched = true;
    this.events.onFirst?.();
  }

  private placeBrush(x: number, y: number, dx: number): void {
    this.tilt += (Math.max(-30, Math.min(30, dx * 2.4)) - this.tilt) * 0.35;
    const { brush } = this.parts;
    brush.setAttribute("data-busy", "");
    // a finger may slide past the edge; the brush stays near the stone
    const bx = Math.max(-6, Math.min(this.width + 6, x));
    const by = Math.max(4, Math.min(this.height + 10, y));
    brush.style.transform = `translate3d(${bx}px, ${by}px, 0) rotate(${this.tilt.toFixed(1)}deg)`;
  }

  private play(sound: () => void): void {
    if (!this.events.silent?.()) sound();
  }

  private scratch(): void {
    const now = performance.now();
    if (now - this.soundAt < BRUSH_SOUND_MS) return;
    this.soundAt = now;
    this.play(fossilSfx.brush);
  }

  // ---------- frames ----------

  private wake(): void {
    if (this.raf) return;
    this.then = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private readonly frame = (now: number): void => {
    this.raf = 0;
    const seconds = Math.min(0.05, Math.max(0, (now - this.then) / 1000));
    this.then = now;
    if (this.sweeps.waiting > 0 && this.state === "sandy") this.sweepFrame(now);
    if (this.state === "gust") this.gustFrame(now);
    const ctx = this.parts.grains.getContext("2d");
    if (ctx) this.grains.frame(ctx, seconds, GRAIN_PAD, this.dpr);
    // A sweep may already have asked for the next frame: never run two loops.
    if (!this.raf && (this.grains.busy || this.sweeps.waiting > 0 || this.state === "gust")) this.raf = requestAnimationFrame(this.frame);
  };

  private sweepFrame(now: number): void {
    const { done, start } = this.sweeps;
    const t = reducedMotion() ? 1 : Math.min(1, Math.max(0, (now - start) / SWEEP_MS));
    const along = done % 2 === 0 ? t : 1 - t;
    const scale = Math.max(1, (this.height * 0.15) / this.radius);
    const y = this.height * (SWEEP_ROWS[done % SWEEP_ROWS.length] + Math.sin(along * Math.PI * 3) * 0.02);
    if (t === 1 && !this.last) this.rubTo(done % 2 === 0 ? 0 : this.width, y, scale);
    this.rubTo(along * this.width, y, scale);
    if (t < 1) return;
    this.sweeps = { waiting: Math.max(0, this.sweeps.waiting - 1), done: done + 1, start: now };
    this.lift();
  }

  /** Enough is clean: the wind takes what is left, from left to right. */
  private gust(): void {
    this.state = "gust";
    this.sweeps.waiting = 0;
    this.gustStart = performance.now();
    this.lift();
    this.parts.brush.setAttribute("data-away", "");
    this.wake();
  }

  private gustFrame(now: number): void {
    const t = reducedMotion() ? 1 : Math.min(1, Math.max(0, (now - this.gustStart) / GUST_MS));
    const edge = this.width * 0.3;
    const front = t * (this.width + edge) * this.dpr;
    for (const canvas of [this.parts.dry, this.parts.damp]) {
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      const fade = ctx.createLinearGradient(front - edge * this.dpr, 0, front, 0);
      fade.addColorStop(0, "rgba(0, 0, 0, 1)");
      fade.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, front, canvas.height);
      ctx.restore();
    }
    if (t < 1) {
      this.grains.spray((front / this.dpr) - edge / 2, Math.random() * this.height, 1.6, -0.2, 7, this.height * 0.8);
      return;
    }
    this.state = "clean";
    for (const canvas of [this.parts.dry, this.parts.damp]) canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    this.play(fossilSfx.reveal);
    this.events.onClean();
  }
}
