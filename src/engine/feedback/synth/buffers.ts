// Sample buffers computed once per sample rate: noise and plucked strings.
let noise: AudioBuffer | null = null;

/** Two seconds of soft noise (its hiss above about 4 kHz taken off), for sand, air and paper. */
export function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  if (!noise || noise.sampleRate !== ctx.sampleRate) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    const step = 1 - Math.exp((-2 * Math.PI * 3000) / ctx.sampleRate);
    let a = 0;
    let b = 0;
    for (let i = 0; i < data.length; i++) {
      a += step * (Math.random() * 2 - 1 - a); // cosmetic noise
      b += step * (a - b);
      data[i] = b * 1.7;
    }
  }
  return noise;
}

const strings = new Map<string, AudioBuffer>();
const STRING_SECONDS = 0.7;

/** A plucked string (Karplus-Strong): a burst of soft noise going round a short loop. */
export function stringBuffer(ctx: BaseAudioContext, freq: number): AudioBuffer {
  const rate = ctx.sampleRate;
  const key = `${Math.round(freq * 10)}@${rate}`;
  const known = strings.get(key);
  if (known) return known;
  const length = Math.floor(rate * STRING_SECONDS);
  const buffer = ctx.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0);
  const period = rate / freq - 0.5; // the averaging below adds half a sample
  const whole = Math.floor(period);
  const part = period - whole;
  let soft = 0;
  let mean = 0;
  const burst = Array.from({ length: whole + 2 }, () => {
    soft += 0.16 * (Math.random() * 2 - 1 - soft); // cosmetic noise
    mean += soft / (whole + 2);
    return soft;
  });
  const at = (i: number) => (i < 0 ? 0 : data[i]);
  const damp = Math.pow(0.001, 1 / (freq * 0.55)); // a finger-damped, short note
  let peak = 0;
  for (let i = 0; i < length; i++) {
    if (i < burst.length) data[i] = burst[i] - mean;
    else {
      const a = at(i - whole) * (1 - part) + at(i - whole - 1) * part;
      const b = at(i - whole - 1) * (1 - part) + at(i - whole - 2) * part;
      data[i] = damp * 0.5 * (a + b);
    }
    peak = Math.max(peak, Math.abs(data[i]));
  }
  for (let i = 0; i < length; i++) {
    const rise = Math.min(1, i / (rate * 0.002));
    const fall = Math.min(1, (length - i) / (rate * 0.05));
    data[i] = (data[i] / (peak || 1)) * rise * fall;
  }
  strings.set(key, buffer);
  return buffer;
}
