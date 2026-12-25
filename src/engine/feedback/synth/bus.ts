// The mixer every sound goes through:
//   dry ------------------+
//                         +-> compressor -> trim -> soft ceiling -> low-pass -> master -> speakers
//   wet -> small room ----+
// One mixer per context, so the Sound Lab can render the same chain offline.
import { isMuted, onMuteChange } from "./context";

/** The compressor's built-in make-up gain, taken back out so quiet sounds keep their level. */
const TRIM = 0.55;
/** Nothing leaves the mixer louder than this (1 = full scale). */
export const CEILING = 0.7;
const ROOM_SECONDS = 1.3;

export interface Strip {
  name: string;
  dry: GainNode;
  /** When its last voice ends (context time). */
  end: number;
}

export interface Bus {
  dry: AudioNode;
  wet: AudioNode;
  /** Sounds still ringing, oldest first. */
  strips: Strip[];
  /** End times of single voices that are still sounding. */
  voices: number[];
  lastAt: Map<string, number>;
}

/** Straight up to 60 % of the ceiling, then bends over and never passes it. */
function ceilingCurve(): Float32Array<ArrayBuffer> {
  const size = 2049;
  const curve = new Float32Array(size);
  const knee = CEILING * 0.6;
  const room = CEILING - knee;
  for (let i = 0; i < size; i++) {
    const x = (i / (size - 1)) * 2 - 1;
    const a = Math.abs(x);
    curve[i] = Math.sign(x) * (a <= knee ? a : knee + room * Math.tanh((a - knee) / room));
  }
  return curve;
}

/** A small, soft, slightly dark room made of fading noise. */
function roomImpulse(ctx: BaseAudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * ROOM_SECONDS);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let smooth = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const dark = 0.35 - 0.25 * t; // the tail loses its brightness first
      smooth += dark * (Math.random() * 2 - 1 - smooth); // cosmetic noise
      const rise = Math.min(1, i / (ctx.sampleRate * 0.006));
      data[i] = smooth * rise * Math.exp(-6 * t) * (1 - t);
    }
  }
  return buffer;
}

function buildBus(ctx: BaseAudioContext): Bus {
  const dry = ctx.createGain();
  const wet = ctx.createConvolver();
  wet.buffer = roomImpulse(ctx);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 10;
  comp.ratio.value = 8;
  comp.attack.value = 0.003;
  comp.release.value = 0.16;
  const trim = ctx.createGain();
  trim.gain.value = TRIM;
  const ceiling = ctx.createWaveShaper();
  ceiling.curve = ceilingCurve();
  const soft = ctx.createBiquadFilter();
  soft.type = "lowpass";
  soft.frequency.value = 5200;
  soft.Q.value = -3; // dB: no bump at the corner
  const master = ctx.createGain();
  master.gain.value = isMuted() ? 0 : 1;
  dry.connect(comp);
  wet.connect(comp);
  comp.connect(trim).connect(ceiling).connect(soft).connect(master).connect(ctx.destination);
  if ("resume" in ctx && !(ctx instanceof OfflineAudioContext)) {
    onMuteChange((m) => master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.02));
  }
  return { dry, wet, strips: [], voices: [], lastAt: new Map() };
}

const buses = new WeakMap<BaseAudioContext, Bus>();

export function busOf(ctx: BaseAudioContext): Bus {
  let bus = buses.get(ctx);
  if (!bus) {
    bus = buildBus(ctx);
    buses.set(ctx, bus);
  }
  return bus;
}
