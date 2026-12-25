// Triangles → a binary STL file, the format every slicer opens. Pure.
// mm, z up, the model in the middle and standing exactly on z = 0.
import { trianglesBounds } from "./mesh";

const HEAD = 80;
const PER_TRIANGLE = 50;

/** `title` goes in the 80-byte header (plain letters; it must not begin with "solid"). */
export function stlBytes(triangles: Float32Array, title: string): Uint8Array<ArrayBuffer> {
  const count = Math.floor(triangles.length / 9);
  const bytes = new Uint8Array(HEAD + 4 + count * PER_TRIANGLE);
  const view = new DataView(bytes.buffer);
  const plain = title.replace(/[^\x20-\x7e]/g, "").replace(/^solid/i, "model").slice(0, HEAD);
  for (let i = 0; i < plain.length; i++) bytes[i] = plain.charCodeAt(i);
  view.setUint32(HEAD, count, true);
  const { min, max } = trianglesBounds(triangles);
  const shift = [-(min[0] + max[0]) / 2, -(min[1] + max[1]) / 2, -min[2]];
  for (let n = 0; n < count; n++) {
    const at = HEAD + 4 + n * PER_TRIANGLE;
    const p = Array.from({ length: 9 }, (_, i) => Math.fround(triangles[n * 9 + i] + shift[i % 3]));
    normal(p).forEach((v, i) => view.setFloat32(at + i * 4, v, true));
    p.forEach((v, i) => view.setFloat32(at + 12 + i * 4, v, true));
  }
  return bytes;
}

/** Which way the triangle faces (length 1). A sliver with no face gets 0, 0, 0: slicers work it out themselves. */
function normal(p: number[]): [number, number, number] {
  const [ux, uy, uz] = [p[3] - p[0], p[4] - p[1], p[5] - p[2]];
  const [vx, vy, vz] = [p[6] - p[0], p[7] - p[1], p[8] - p[2]];
  const n: [number, number, number] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  const size = Math.hypot(...n);
  return size > 0 ? [n[0] / size, n[1] / size, n[2] / size] : [0, 0, 0];
}
