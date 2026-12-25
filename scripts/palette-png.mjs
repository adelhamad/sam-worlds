// A small PNG writer with a palette of at most 256 colours (median cut), for
// flat drawings: about a third of the size of a true-colour PNG and no extra
// dependency. Used by build-notify-art.mjs.
import zlib from "node:zlib";

const CHANNELS = [0, 1, 2, 3];

/** Every different colour with its pixel count: [r, g, b, a, count]. */
function countColours(rgba) {
  const counts = new Map();
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] === 0) rgba.fill(0, i, i + 4); // clear is clear
    const key = rgba.readUInt32BE(i);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].map(([key, count]) => [key >>> 24, (key >>> 16) & 255, (key >>> 8) & 255, key & 255, count]);
}

/** A group of colours, its widest channel and how much splitting it would help. */
function makeBox(colours) {
  let widest = 0;
  let spread = -1;
  for (const c of CHANNELS) {
    const values = colours.map((colour) => colour[c]);
    const range = values.reduce((a, b) => Math.max(a, b)) - values.reduce((a, b) => Math.min(a, b));
    if (range > spread) [widest, spread] = [c, range];
  }
  const weight = colours.reduce((sum, colour) => sum + colour[4], 0);
  return { colours, widest, score: colours.length > 1 ? spread * Math.sqrt(weight) : -1 };
}

function split({ colours, widest }) {
  const sorted = [...colours].sort((a, b) => a[widest] - b[widest]);
  const half = sorted.reduce((sum, colour) => sum + colour[4], 0) / 2;
  let seen = 0;
  let cut = sorted.findIndex((colour) => (seen += colour[4]) >= half) + 1;
  cut = Math.min(Math.max(cut, 1), sorted.length - 1);
  return [makeBox(sorted.slice(0, cut)), makeBox(sorted.slice(cut))];
}

function average({ colours }) {
  const weight = colours.reduce((sum, colour) => sum + colour[4], 0);
  return CHANNELS.map((c) => Math.round(colours.reduce((sum, colour) => sum + colour[c] * colour[4], 0) / weight));
}

function makePalette(colours, size) {
  const boxes = [makeBox(colours)];
  while (boxes.length < size) {
    const best = boxes.reduce((a, b) => (b.score > a.score ? b : a), boxes[0]);
    if (best.score < 0) break;
    boxes.splice(boxes.indexOf(best), 1, ...split(best));
  }
  return boxes.map(average);
}

const distance = (a, b) => CHANNELS.reduce((sum, c) => sum + (a[c] - b[c]) ** 2, 0);

function nearest(palette, colour) {
  let best = 0;
  for (let i = 1; i < palette.length; i++) if (distance(palette[i], colour) < distance(palette[best], colour)) best = i;
  return best;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(zlib.crc32(body), body.length + 4);
  return out;
}

/** `rgba`: a Buffer of width × height × 4 bytes. */
export function palettePng(width, height, rgba, size = 256) {
  const palette = makePalette(countColours(rgba), size);
  const lookup = new Map();
  const rows = Buffer.alloc((width + 1) * height); // each row starts with filter 0
  for (let i = 0; i < width * height; i++) {
    const key = rgba.readUInt32BE(i * 4);
    if (!lookup.has(key)) lookup.set(key, nearest(palette, rgba.subarray(i * 4, i * 4 + 4)));
    rows[i + Math.floor(i / width) + 1] = lookup.get(key);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 3, 0, 0, 0], 8); // 8 bits, palette
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("PLTE", Buffer.from(palette.flatMap((colour) => colour.slice(0, 3)))),
    chunk("tRNS", Buffer.from(palette.map((colour) => colour[3]))),
    chunk("IDAT", zlib.deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
