// The building blocks of every sound: a gliding tone, moving air, struck
// materials, plucked strings, loose grains and a heavy thump. All of them start
// and end on a ramp (no clicks) and stay below about 4 kHz.
import { noiseBuffer, stringBuffer } from "./buffers";
import { voiceSlot } from "./cue";

const SILENT = 0.0001;
const TAIL = 0.05;
/** Partials above this are left out: small ears. */
const TOP = 4000;

export interface GlideOpts {
  gain?: number;
  type?: OscillatorType;
  attack?: number;
  /** Low-pass that closes from here to a third of it (takes the edge off saw waves). */
  cut?: number;
  /** Vibrato: speed in Hz and depth as a share of the pitch. */
  vib?: [number, number];
  /** Share of the length that is held before the fade. */
  hold?: number;
}

/** A single voice sliding from `f0` to `f1`: blips, boings, thunks, soft hums. */
export function glide(f0: number, f1: number, at: number, dur: number, opts: GlideOpts = {}): void {
  const { gain = 0.08, type = "sine", attack = 0.012, cut, vib, hold = 0 } = opts;
  const slot = voiceSlot(at + dur);
  if (!slot) return;
  const { ctx, out, pitch } = slot;
  const t0 = ctx.currentTime + at;
  const rise = Math.min(attack, dur * 0.5);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0 * pitch, t0);
  osc.frequency.exponentialRampToValueAtTime(f1 * pitch, t0 + dur * 0.85);
  g.gain.setValueAtTime(SILENT, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + rise);
  if (hold > 0) g.gain.setValueAtTime(gain, t0 + Math.max(rise, dur * hold));
  g.gain.exponentialRampToValueAtTime(SILENT, t0 + dur);
  if (cut) {
    const low = ctx.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.setValueAtTime(cut, t0);
    low.frequency.exponentialRampToValueAtTime(cut / 3, t0 + dur);
    osc.connect(low).connect(g);
  } else osc.connect(g);
  g.connect(out);
  if (vib) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = vib[0];
    depth.gain.value = f1 * vib[1];
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(t0);
    lfo.stop(t0 + dur + TAIL);
  }
  osc.start(t0);
  osc.stop(t0 + dur + TAIL);
}

/** A steady note with a quick start and a natural fade. */
export function note(freq: number, at: number, dur: number, gain = 0.12, type: OscillatorType = "sine"): void {
  glide(freq, freq, at, dur, { gain, type, attack: 0.012 });
}

/** Band-passed noise sweeping from `f0` to `f1`: air, paper, sand. `peak` = where it is loudest (0–1). */
export function swish(at: number, dur: number, gain: number, f0: number, f1: number, q = 0.9, peak = 0.4): void {
  const slot = voiceSlot(at + dur);
  if (!slot) return;
  const { ctx, out, pitch } = slot;
  const t0 = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  src.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = q;
  band.frequency.setValueAtTime(f0 * pitch, t0);
  band.frequency.exponentialRampToValueAtTime(f1 * pitch, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(SILENT, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + Math.max(0.002, dur * peak));
  g.gain.exponentialRampToValueAtTime(SILENT, t0 + dur);
  src.connect(band).connect(g).connect(out);
  src.start(t0, Math.random() * 1.5); // cosmetic: never the same grain of noise
  src.stop(t0 + dur + TAIL);
}

/** How a material rings: [times the base pitch, loudness, seconds]. */
const MATERIAL = {
  /** A chess piece on a wooden board: short, round. */
  wood: [[1, 1, 0.1], [2.57, 0.4, 0.05], [4.3, 0.16, 0.025]],
  /** Dry and hollow, a little brighter than wood. */
  bone: [[1, 1, 0.12], [2.05, 0.5, 0.08], [3.4, 0.28, 0.04]],
  /** Small machined parts. */
  metal: [[1, 1, 0.16], [1.52, 0.5, 0.12], [2.63, 0.35, 0.07]],
  /** A small bell with a long, sweet tail. */
  bell: [[0.5, 0.3, 1.1], [1, 1, 1], [2, 0.42, 0.65], [2.99, 0.2, 0.4]],
  /** Glass and gems. */
  glass: [[1, 1, 0.55], [2.01, 0.2, 0.35], [3.02, 0.1, 0.18]],
  /** A marimba-like bar: warm, for little tunes. */
  mallet: [[1, 1, 0.38], [3.95, 0.16, 0.07]],
} as const satisfies Record<string, readonly (readonly [number, number, number])[]>;

export type Material = keyof typeof MATERIAL;

/** Something made of `material` is struck. `ring` stretches or shortens its tail. */
export function strike(material: Material, freq: number, at: number, gain: number, ring = 1): void {
  for (const [ratio, level, seconds] of MATERIAL[material]) {
    const f = freq * ratio;
    if (f > TOP) continue;
    glide(f, f * 0.997, at, seconds * ring, { gain: gain * level, attack: 0.003 });
  }
}

/** A plucked, finger-damped string. */
export function pluck(freq: number, at: number, gain: number): void {
  const slot = voiceSlot(at + 0.7);
  if (!slot) return;
  const { ctx, out, pitch } = slot;
  const src = ctx.createBufferSource();
  src.buffer = stringBuffer(ctx, freq);
  src.playbackRate.value = pitch;
  const g = ctx.createGain();
  g.gain.value = gain;
  const low = ctx.createBiquadFilter(); // a fingertip, not a pick
  low.type = "lowpass";
  low.frequency.value = 2200;
  src.connect(low).connect(g).connect(out);
  src.start(ctx.currentTime + at);
}

/** Loose grains (sand, gravel) falling between `at` and `at + spread`. */
export function grains(count: number, at: number, spread: number, gain: number, low = 1500, high = 3000): void {
  for (let i = 0; i < count; i++) {
    const f = low + Math.random() * (high - low); // cosmetic scatter
    const when = at + spread * ((i + Math.random() * 0.8) / count);
    swish(when, 0.018 + Math.random() * 0.02, gain * (1 - (0.6 * i) / count), f, f * 0.8, 3, 0.2);
  }
}

/** A heavy, soft hit: a deep fall you feel plus a middle part small speakers can play. */
export function thump(at: number, gain: number, f0 = 120, f1 = 42, dur = 0.28): void {
  glide(f0, f1, at, dur, { gain, attack: 0.005 });
  glide(f0 * 2.1, f1 * 1.8, at, dur * 0.5, { gain: gain * 0.35, type: "triangle", attack: 0.005 });
}
