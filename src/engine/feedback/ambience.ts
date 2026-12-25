// A very quiet bed of sound behind a lesson: wind over the desert, or a museum at
// night with a far clock. It has no notes on purpose, so it can sit under any music
// track. It sounds only while the music is on and the sound is not muted.
import { musicPlaying, onMusicChange } from "./music";
import { noiseBuffer } from "./synth/buffers";
import { busOf } from "./synth/bus";
import { audioCtx, onUnlock } from "./synth/context";

export type AmbienceKind = "desert" | "museum";

interface Bed {
  kind: AmbienceKind;
  ctx: BaseAudioContext;
  /** Fades in. */
  gain: GainNode;
  /** Fades out (its own node, so leaving halfway through the fade-in cannot jump). */
  out: GainNode;
  sources: AudioScheduledSourceNode[];
}

const LEVEL: Record<AmbienceKind, number> = { desert: 0.5, museum: 0.5 };
const FADE = 1.2;

/** The courses that have a bed, by world id. */
const BEDS: Record<string, AmbienceKind> = { fossilhunters: "desert", spyschool: "museum" };

let wanted: AmbienceKind | null = null;
let bed: Bed | null = null;

/** Wind: noise in a band whose place and loudness drift slowly. */
function wind(b: Bed, freq: number, q: number, level: number, speed: number): void {
  const { ctx } = b;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  src.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = freq;
  band.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = level;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = speed;
  const sway = ctx.createGain();
  sway.gain.value = level * 0.6;
  const drift = ctx.createGain();
  drift.gain.value = freq * 0.35;
  lfo.connect(sway).connect(g.gain);
  lfo.connect(drift).connect(band.frequency);
  src.connect(band).connect(g).connect(b.gain);
  b.sources.push(src, lfo);
}

/** Two seconds of a far grandfather clock: tick ... tock ... */
function clockLoop(ctx: BaseAudioContext): AudioBuffer {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, rate * 2, rate);
  const data = buffer.getChannelData(0);
  [[0.05, 760], [1.05, 610]].forEach(([at, freq]) => {
    const from = Math.floor(at * rate);
    for (let i = 0; i < rate * 0.12; i++) {
      const t = i / rate;
      const env = Math.min(1, t / 0.003) * Math.exp(-t * 60);
      data[from + i] = env * (Math.sin(2 * Math.PI * freq * t) + 0.4 * Math.sin(2 * Math.PI * freq * 2.6 * t));
    }
  });
  return buffer;
}

function clock(b: Bed, level: number): void {
  const src = b.ctx.createBufferSource();
  src.buffer = clockLoop(b.ctx);
  src.loop = true;
  const g = b.ctx.createGain();
  g.gain.value = level;
  src.connect(g).connect(b.gain);
  b.sources.push(src);
}

/** Builds and starts a bed in `ctx` (also used by the Sound Lab's offline check). */
export function buildBed(ctx: BaseAudioContext, kind: AmbienceKind): Bed {
  const bus = busOf(ctx);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(LEVEL[kind], ctx.currentTime + FADE);
  const out = ctx.createGain();
  gain.connect(out).connect(bus.dry);
  const made: Bed = { kind, ctx, gain, out, sources: [] };
  if (kind === "desert") {
    wind(made, 330, 0.8, 0.05, 0.07);
    wind(made, 900, 2.2, 0.022, 0.11);
  } else {
    wind(made, 160, 0.6, 0.05, 0.05);
    clock(made, 0.022);
    const room = ctx.createGain();
    room.gain.value = 0.6;
    out.connect(room).connect(bus.wet);
  }
  made.sources.forEach((source) => source.start());
  return made;
}

function drop(old: Bed, fade: number): void {
  const now = old.ctx.currentTime;
  old.out.gain.setTargetAtTime(0, now, fade / 5);
  old.sources.forEach((source) => source.stop(now + fade + 0.1));
}

/** Makes what is playing match what is wanted and allowed right now. */
function sync(): void {
  const ctx = audioCtx();
  const allowed = musicPlaying() && !document.hidden;
  const kind = allowed && ctx ? wanted : null;
  if (bed && bed.kind !== kind) {
    drop(bed, document.hidden ? 0.1 : FADE);
    bed = null;
  }
  if (kind && ctx && !bed) bed = buildBed(ctx, kind);
}

let listening = false;

export function ambienceOf(worldId: string): AmbienceKind | null {
  return BEDS[worldId] ?? null;
}

/** Asks for a bed. It starts by itself as soon as music and a first tap allow it. */
export function startAmbience(kind: AmbienceKind): void {
  wanted = kind;
  if (!listening) {
    listening = true;
    onMusicChange(sync);
    onUnlock(sync);
    document.addEventListener("visibilitychange", sync);
  }
  sync();
}

export function stopAmbience(): void {
  wanted = null;
  sync();
}
