// One designed sound = one cue. A cue groups its voices on a channel strip, so a
// whole sound can be thinned out, faded or sent to the room as one thing. This is
// what keeps very fast tapping clean: the same sound cannot start twice at once,
// only a few copies may ring, and the oldest one is faded out (never cut).
import { busOf, type Bus, type Strip } from "./bus";
import { live } from "./context";

const MAX_STRIPS = 9;
const MAX_VOICES = 64;

export interface CueOpts {
  /** Shortest time between two starts of this sound (seconds). */
  gap?: number;
  /** How many copies may ring together. */
  max?: number;
  gain?: number;
  /** Amount sent to the room, 0–1. */
  wet?: number;
  /** Random pitch change, in cents either way. */
  vary?: number;
}

interface Channel {
  strip: Strip;
  bus: Bus;
  pitch: number;
}

let channel: Channel | null = null;

function fadeOut(ctx: BaseAudioContext, bus: Bus, strip: Strip): void {
  strip.dry.gain.cancelScheduledValues(ctx.currentTime);
  strip.dry.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
  bus.strips.splice(bus.strips.indexOf(strip), 1);
}

/** Drops finished sounds from the books and makes space for one more. */
function makeRoom(ctx: BaseAudioContext, bus: Bus, name: string, max: number): number {
  bus.strips = bus.strips.filter((strip) => strip.end > ctx.currentTime);
  const same = bus.strips.filter((strip) => strip.name === name);
  if (same.length >= max) fadeOut(ctx, bus, same[0]);
  if (bus.strips.length >= MAX_STRIPS) fadeOut(ctx, bus, bus.strips[0]);
  return same.length;
}

/** Plays one designed sound. Silent when locked, muted or tapped too fast. */
export function cue(name: string, { gap = 0.04, max = 3, gain = 1, wet = 0.12, vary = 20 }: CueOpts, design: () => void): void {
  const ctx = live();
  if (!ctx) return;
  const bus = busOf(ctx);
  const now = ctx.currentTime;
  const last = bus.lastAt.get(name);
  if (last !== undefined && now - last < gap) return;
  bus.lastAt.set(name, now);
  const ringing = makeRoom(ctx, bus, name, max);
  const dry = ctx.createGain();
  dry.gain.value = gain * Math.pow(0.85, ringing); // copies on top of each other get softer
  dry.connect(bus.dry);
  if (wet > 0) {
    const send = ctx.createGain();
    send.gain.value = wet;
    dry.connect(send).connect(bus.wet);
  }
  const strip: Strip = { name, dry, end: now };
  bus.strips.push(strip);
  const outer = channel;
  channel = { strip, bus, pitch: Math.pow(2, ((Math.random() * 2 - 1) * vary) / 1200) }; // cosmetic
  try {
    design();
  } finally {
    channel = outer;
  }
}

export interface VoiceSlot {
  ctx: AudioContext;
  out: AudioNode;
  /** Multiply every frequency by this. */
  pitch: number;
}

/** Where a single voice that ends `length` seconds from now plays; null = stay silent. */
export function voiceSlot(length: number): VoiceSlot | null {
  const ctx = live();
  if (!ctx) return null;
  const bus = channel?.bus ?? busOf(ctx);
  const now = ctx.currentTime;
  if (bus.voices.length >= MAX_VOICES) bus.voices = bus.voices.filter((end) => end > now);
  if (bus.voices.length >= MAX_VOICES) return null;
  bus.voices.push(now + length);
  if (!channel) return { ctx, out: bus.dry, pitch: 1 };
  channel.strip.end = Math.max(channel.strip.end, now + length);
  return { ctx, out: channel.strip.dry, pitch: channel.pitch };
}
