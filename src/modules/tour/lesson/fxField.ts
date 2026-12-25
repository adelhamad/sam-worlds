// A small canvas particle field: a fixed pool, one animation frame loop that
// runs only while something is alive, and nothing left behind when it is done.
// Purely cosmetic (Math.random is fine here) and never drawn for reduced motion.
import type { ConfettiShape } from "../../../ui/tour/Confetti";
import type { LessonTheme } from "./fxThemes";

/** Never more pieces than this in the air: a new burst reuses the oldest. */
const POOL = 40;
const INK = "#16123a";
const GRAVITY = 1150;
const DRAG = 1.9;

interface Piece {
  /** Seconds since it was thrown; negative = still waiting its turn. */
  age: number;
  life: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  spin: number;
  flip: number;
  size: number;
  path: Path2D;
  color: string;
}

interface Ring {
  age: number;
  life: number;
  x: number;
  y: number;
  reach: number;
  color: string;
}

export interface BurstSpec {
  x: number;
  y: number;
  count: number;
  /** Throw speed, px per second. */
  power: number;
  /** Middle of the fan in radians (-PI/2 = straight up) and its half-width. */
  aim?: number;
  fan?: number;
  /** Milliseconds before it goes off. */
  wait?: number;
  /** Radius the light ring grows to (0 = no ring). */
  ring?: number;
  size?: number;
}

const paths = new Map<string, Path2D>();
function pathOf(shape: ConfettiShape): Path2D {
  let path = paths.get(shape.d);
  if (!path) {
    path = new Path2D(shape.d);
    paths.set(shape.d, path);
  }
  return path;
}

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

export class FxField {
  private pieces: Piece[] = [];
  private rings: Ring[] = [];
  private frame = 0;
  private last = 0;
  private width = 0;
  private height = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly theme: LessonTheme) {}

  burst({ x, y, count, power, aim = -Math.PI / 2, fan = Math.PI, wait = 0, ring = 0, size = 17 }: BurstSpec): void {
    const age = -wait / 1000;
    for (let i = 0; i < count; i++) {
      const shape = this.theme.shapes[i % this.theme.shapes.length];
      const angle = aim + (((i + Math.random()) / count) * 2 - 1) * fan;
      const speed = power * (0.45 + Math.random() * 0.65);
      this.pieces.push({
        age, life: 0.75 + Math.random() * 0.5, x, y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - power * 0.22,
        turn: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 13, flip: 4 + Math.random() * 7,
        size: size * (0.65 + Math.random() * 0.7), path: pathOf(shape), color: pick(shape.colors),
      });
    }
    if (this.pieces.length > POOL) this.pieces.splice(0, this.pieces.length - POOL);
    if (ring > 0) this.rings.push({ age, life: 0.5, x, y, reach: ring, color: this.theme.glow });
    this.start();
  }

  destroy(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.pieces = [];
    this.rings = [];
  }

  private start(): void {
    if (this.frame) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.width * ratio);
    this.canvas.height = Math.round(this.height * ratio);
    this.canvas.getContext("2d")?.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    const ctx = this.canvas.getContext("2d");
    const dt = Math.min(0.04, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);
    this.rings = this.rings.filter((ring) => (ring.age += dt) < ring.life);
    this.pieces = this.pieces.filter((piece) => (piece.age += dt) < piece.life);
    for (const ring of this.rings) if (ring.age > 0) drawRing(ctx, ring);
    for (const piece of this.pieces) {
      if (piece.age <= 0) continue;
      const slow = Math.exp(-DRAG * dt);
      piece.vx *= slow;
      piece.vy = piece.vy * slow + GRAVITY * dt;
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.turn += piece.spin * dt;
      drawPiece(ctx, piece);
    }
    const busy = this.pieces.length + this.rings.length > 0;
    this.frame = busy ? requestAnimationFrame(this.tick) : 0;
    if (!busy) this.canvas.width = 0; // hand the bitmap back until the next burst
  };
}

function drawRing(ctx: CanvasRenderingContext2D, { age, life, x, y, reach, color }: Ring): void {
  const t = age / life;
  const out = 1 - (1 - t) ** 3;
  ctx.save();
  ctx.globalAlpha = (1 - t) * 0.85;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1 + 13 * (1 - t);
  ctx.beginPath();
  ctx.arc(x, y, Math.max(1, reach * out), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPiece(ctx: CanvasRenderingContext2D, { age, life, x, y, turn, flip, size, path, color }: Piece): void {
  const t = age / life;
  const grow = Math.min(1, age / 0.09);
  const scale = (size / 24) * grow * (t > 0.75 ? 1 - (t - 0.75) * 2.4 : 1);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  // a slow tumble, never quite edge-on
  ctx.scale(scale * (0.62 + 0.38 * Math.cos(age * flip)), scale);
  ctx.translate(-12, -12);
  ctx.globalAlpha = t > 0.75 ? (1 - t) * 4 : 1;
  ctx.fillStyle = color;
  ctx.fill(path);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";
  ctx.stroke(path);
  ctx.restore();
}
