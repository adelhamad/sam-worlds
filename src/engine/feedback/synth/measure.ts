// Offline checks for the Sound Lab: renders a sound through the real mixer with
// OfflineAudioContext and measures it. Development only.
import { busOf } from "./bus";
import { playInto } from "./context";

const RATE = 44100;
/** Silence before the first hit: live, the mixer has always been running for a while. */
const LEAD = 0.3;

export interface SoundReport {
  name: string;
  /** Loudest sample after the mixer (1 = full scale). */
  peak: number;
  /** Loudest 50 ms, in dB (how loud it feels). */
  loud: number;
  /** Seconds until it has faded below -60 dB. */
  seconds: number;
  /** Loudest sample in the first 1 ms and in the last 20 ms of the render. */
  start: number;
  end: number;
  /** Share of the energy above 4 kHz, in percent. */
  high: number;
}

/** One thing to play at a moment of the render. */
export type Hit = [at: number, play: () => void];

/** Renders hits at their own times, exactly as live taps would arrive. */
export function render(hits: Hit[], seconds: number): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(2, Math.ceil(RATE * (LEAD + seconds)), RATE);
  busOf(ctx); // the mixer runs from the start, as it does live
  for (const [at, play] of hits) {
    void ctx.suspend(LEAD + at).then(() => { playInto(ctx, play); return ctx.resume(); });
  }
  return ctx.startRendering();
}

function peakOf(data: Float32Array, from: number, to: number): number {
  let peak = 0;
  for (let i = Math.max(0, from); i < Math.min(data.length, to); i++) peak = Math.max(peak, Math.abs(data[i]));
  return peak;
}

function energy(data: Float32Array): number {
  return data.reduce((sum, x) => sum + x * x, 0);
}

async function energyAbove(buffer: AudioBuffer, hz: number): Promise<number> {
  const ctx = new OfflineAudioContext(1, buffer.length, RATE);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  let node: AudioNode = src;
  for (let i = 0; i < 3; i++) {
    const high = ctx.createBiquadFilter();
    high.type = "highpass";
    high.frequency.value = hz;
    node = node.connect(high);
  }
  node.connect(ctx.destination);
  src.start();
  return energy((await ctx.startRendering()).getChannelData(0));
}

function loudest(data: Float32Array): number {
  const size = Math.floor(RATE * 0.05);
  let best = 0;
  for (let i = 0; i + size <= data.length; i += size) best = Math.max(best, energy(data.subarray(i, i + size)) / size);
  return 10 * Math.log10(best || 1e-12);
}

export async function measure(name: string, hits: Hit[], seconds = 4.5): Promise<SoundReport> {
  const buffer = await render(hits, seconds);
  const from = Math.floor(RATE * LEAD);
  const data = buffer.getChannelData(0);
  let last = data.length - 1;
  while (last > 0 && Math.abs(data[last]) < 0.001) last--;
  return {
    name,
    peak: Math.max(peakOf(data, 0, data.length), peakOf(buffer.getChannelData(1), 0, data.length)),
    loud: loudest(data),
    seconds: Math.max(0, last - from) / RATE,
    start: peakOf(data, from, from + RATE * 0.001),
    end: peakOf(data, data.length - RATE * 0.02, data.length),
    high: (100 * (await energyAbove(buffer, 4000))) / (energy(data) || 1),
  };
}
