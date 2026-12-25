// Triangles (engine/print/mesh.ts) → what the graphics chip wants: soft
// normals on round things, sharp ones on corners, block seams and tints.
import { BufferAttribute, BufferGeometry, Color } from "three";
import { solidTriangles, trianglesBounds, type Bounds } from "../../../../engine/print/mesh";
import type { Solid } from "../../../../engine/print/types";

/** Faces that meet at a flatter angle than this (cosine) share a soft normal. */
const SOFT = 0.8;

/** Corners closer than 0.01 mm are the same corner. */
const keyOf = (t: Float32Array, i: number) =>
  (Math.round(t[i] * 100) + 65536) + (Math.round(t[i + 1] * 100) + 65536) * 131072 + (Math.round(t[i + 2] * 100) + 65536) * 17179869184;

function softNormals(t: Float32Array, out: Float32Array, at: number) {
  const faces = t.length / 9;
  const flat = new Float32Array(faces * 4);
  const corners = new Map<number, number[]>();
  for (let f = 0; f < faces; f++) {
    const i = f * 9;
    const [ux, uy, uz] = [t[i + 3] - t[i], t[i + 4] - t[i + 1], t[i + 5] - t[i + 2]];
    const [vx, vy, vz] = [t[i + 6] - t[i], t[i + 7] - t[i + 1], t[i + 8] - t[i + 2]];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const size = Math.hypot(n[0], n[1], n[2]) || 1;
    flat.set([n[0] / size, n[1] / size, n[2] / size, size], f * 4);
    for (let k = 0; k < 3; k++) {
      const key = keyOf(t, i + k * 3);
      const list = corners.get(key);
      if (list) list.push(f);
      else corners.set(key, [f]);
    }
  }
  for (let f = 0; f < faces; f++) {
    const [nx, ny, nz] = [flat[f * 4], flat[f * 4 + 1], flat[f * 4 + 2]];
    for (let k = 0; k < 3; k++) {
      let [x, y, z] = [0, 0, 0];
      for (const g of corners.get(keyOf(t, f * 9 + k * 3)) ?? []) {
        const [gx, gy, gz, size] = [flat[g * 4], flat[g * 4 + 1], flat[g * 4 + 2], flat[g * 4 + 3]];
        if (gx * nx + gy * ny + gz * nz < SOFT) continue;
        x += gx * size; y += gy * size; z += gz * size;
      }
      const length = Math.hypot(x, y, z) || 1;
      out.set([x / length, y / length, z / length], at + f * 9 + k * 3);
    }
  }
}

/** Where a corner lies on the block grid, in the two directions of its face: whole numbers are seams. */
function seams(solid: Extract<Solid, { kind: "vox" }>, t: Float32Array, normals: Float32Array, at: number, cells: Float32Array, paint: (corner: number, block: string) => void) {
  const { vox, cell } = solid;
  const shift = [vox.w / 2, vox.d / 2, 0];
  for (let i = 0; i < t.length; i += 9) {
    const n = [normals[at + i], normals[at + i + 1], normals[at + i + 2]];
    const axis = n.findIndex((v) => Math.abs(v) > 0.7);
    const [a, b] = [0, 1, 2].filter((k) => k !== axis);
    const middle = [0, 1, 2].map((k) => (t[i + k] + t[i + 3 + k] + t[i + 6 + k]) / 3 / cell + shift[k] - n[k] * 0.3);
    const block = middle.map((v) => Math.floor(v)).join(",");
    for (let k = 0; k < 3; k++) {
      const corner = (at + i) / 3 + k;
      cells[corner * 2] = t[i + k * 3 + a] / cell + shift[a];
      cells[corner * 2 + 1] = t[i + k * 3 + b] / cell + shift[b];
      paint(corner, block);
    }
  }
}

/** For shapes that use the plastic but are not models: no seams, no tints. */
export function quiet(geometry: BufferGeometry) {
  const many = geometry.getAttribute("position").count;
  geometry.setAttribute("aCell", new BufferAttribute(new Float32Array(many * 2).fill(0.5), 2));
  geometry.setAttribute("aTint", new BufferAttribute(new Float32Array(many * 4), 4));
}

export interface Built {
  geometry: BufferGeometry;
  bounds: Bounds;
  triangles: Float32Array;
}

export function buildGeometry(solids: Solid[], tint?: Record<string, string>): Built {
  const parts = solids.map(solidTriangles);
  const size = parts.reduce((sum, part) => sum + part.length, 0);
  const position = new Float32Array(size);
  const normal = new Float32Array(size);
  const cells = new Float32Array((size / 3) * 2).fill(0.5);
  const tints = new Float32Array((size / 3) * 4);
  const colours = new Map(Object.entries(tint ?? {}).map(([block, hex]) => [block, new Color(hex)]));
  let at = 0;
  parts.forEach((part, i) => {
    position.set(part, at);
    softNormals(part, normal, at);
    const solid = solids[i];
    if (solid.kind === "vox") {
      seams(solid, part, normal, at, cells, (corner, block) => {
        const colour = colours.get(block);
        if (colour) tints.set([colour.r, colour.g, colour.b, 1], corner * 4);
      });
    }
    at += part.length;
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  geometry.setAttribute("aCell", new BufferAttribute(cells, 2));
  geometry.setAttribute("aTint", new BufferAttribute(tints, 4));
  return { geometry, bounds: trianglesBounds(position), triangles: position };
}
