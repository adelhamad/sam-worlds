// Grains that fly off the brush: a small particle pool on its own canvas.
type Ctx = CanvasRenderingContext2D;

interface Grain {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
}

const COLORS = ["#f6dca4", "#e8c180", "#cf9d58", "#a97a42", "#fff0c9"];
const MAX = 170;
const GRAVITY = 620; // px/s²

export class SandGrains {
  private grains: Grain[] = [];

  get busy(): boolean {
    return this.grains.length > 0;
  }

  /** Throw `count` grains from a point, mostly along (dx, dy) — a unit-ish direction. */
  spray(x: number, y: number, dx: number, dy: number, count: number, spread: number): void {
    for (let i = 0; i < count && this.grains.length < MAX; i++) {
      const push = 60 + Math.random() * 190;
      this.grains.push({
        x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread,
        vx: dx * push + (Math.random() - 0.5) * 130, vy: dy * push * 0.6 - 40 - Math.random() * 150,
        size: 1.2 + Math.random() * 2.6, life: 0.35 + Math.random() * 0.45,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    }
  }

  /** Move and draw one frame; `seconds` since the last one. */
  frame(ctx: Ctx, seconds: number, pad: number, dpr: number): void {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, pad * dpr, pad * dpr);
    for (const grain of this.grains) {
      grain.life -= seconds;
      grain.vy += GRAVITY * seconds;
      grain.x += grain.vx * seconds;
      grain.y += grain.vy * seconds;
      ctx.globalAlpha = Math.max(0, Math.min(1, grain.life * 5));
      ctx.fillStyle = grain.color;
      ctx.beginPath();
      ctx.arc(grain.x, grain.y, grain.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    this.grains = this.grains.filter((grain) => grain.life > 0);
  }
}
