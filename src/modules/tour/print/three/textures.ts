// Small pictures drawn on a canvas: no image files, so nothing to load.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from "three";

function paint(size: [number, number], draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, mips = false): CanvasTexture {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = size;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, size[0], size[1]);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = mips;
  texture.minFilter = mips ? LinearMipmapLinearFilter : LinearFilter;
  return texture;
}

/** The dark, finely speckled sheet with a line every 10 mm. `width` in mm. */
export function plateTexture(width: number): CanvasTexture {
  const texture = paint([1024, 1024], (ctx, w, h) => {
    ctx.fillStyle = "#333c66";
    ctx.fillRect(0, 0, w, h);
    // A steady speckle (its own little number line, so every plate looks the same).
    let seed = 7;
    const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = next() > 0.5 ? "rgba(150,166,226,0.10)" : "rgba(8,12,34,0.16)";
      ctx.fillRect(next() * w, next() * h, 2.2, 2.2);
    }
    const mm = w / width;
    const half = width / 2;
    for (let at = -Math.floor(half / 10) * 10; at <= half; at += 10) {
      const p = (at + half) * mm;
      ctx.fillStyle = at === 0 ? "rgba(176,192,246,0.42)" : "rgba(160,178,240,0.22)";
      const thick = Math.max(2, 0.22 * mm);
      ctx.fillRect(p - thick / 2, 0, thick, h);
      ctx.fillRect(0, p - thick / 2, w, thick);
    }
  }, true);
  texture.anisotropy = 4;
  return texture;
}

/** Dark in the middle, fading out: the soft shadow right under a thing, or a glow. */
export function blobTexture(rgb: string, middle = 1): CanvasTexture {
  return paint([128, 128], (ctx, w, h) => {
    const fade = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    fade.addColorStop(0, `rgba(${rgb},${middle})`);
    fade.addColorStop(0.45, `rgba(${rgb},${middle * 0.55})`);
    fade.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, w, h);
  });
}

/** A round badge with one letter (for the arrows). */
export function letterTexture(letter: string, color: string): CanvasTexture {
  return paint([128, 128], (ctx, w, h) => {
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 82px 'Nunito Variable', 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letter, w / 2, h / 2 + 6);
  });
}

/** The printer's little screen: a friendly face. */
export function faceTexture(): CanvasTexture {
  return paint([256, 144], (ctx, w, h) => {
    const back = ctx.createLinearGradient(0, 0, 0, h);
    back.addColorStop(0, "#22306a");
    back.addColorStop(1, "#141d47");
    ctx.fillStyle = back;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffe2a8";
    for (const x of [w * 0.34, w * 0.66]) {
      ctx.beginPath();
      ctx.ellipse(x, h * 0.42, 13, 19, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#ffe2a8";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.52, 34, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
  });
}

/** A ring that says "look here". */
export function ringTexture(color: string): CanvasTexture {
  return paint([256, 256], (ctx, w, h) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2 - 16, 0, Math.PI * 2);
    ctx.stroke();
  });
}
