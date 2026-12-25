// Shapes of the printer: frame, rails, screws, head, spool, tube and screen.
// The kind of machine the family may buy: an open box, the head runs left and
// right on a rail, the rail runs front and back, the plate goes down.
import {
  type BufferGeometry, CubicBezierCurve3, CylinderGeometry, FrontSide, Group, LatheGeometry, Mesh, MeshStandardMaterial,
  PlaneGeometry, Shape, ShapeGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { quiet } from "./geometry";
import { plastic } from "./materials";
import { faceTexture } from "./textures";

export type Paint = MeshStandardMaterial;

export const paint = (color: string, roughness = 0.45, metalness = 0): Paint => new MeshStandardMaterial({ color, roughness, metalness });

type Size = [number, number, number];
type Spot = [number, number, number];

export function solid(geometry: BufferGeometry, material: Paint, at: Spot = [0, 0, 0], shadow = true): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  return mesh;
}

/** A box with soft edges, its middle at `at`. */
export const soft = (size: Size, material: Paint, at: Spot, round = 0.3): Mesh =>
  solid(new RoundedBoxGeometry(...size, 3, Math.min(...size) * round), material, at);

/** A round rod along an axis. */
export function rod(r: number, length: number, along: "x" | "y" | "z", material: Paint, at: Spot): Mesh {
  const geometry = new CylinderGeometry(r, r, length, 20);
  if (along === "x") geometry.rotateZ(Math.PI / 2);
  if (along === "z") geometry.rotateX(Math.PI / 2);
  return solid(geometry, material, at);
}

export interface Sizes {
  /** Overall size (mm of the scene): everything below is a part of it. */
  u: number;
  /** Half the inside, left-right and front-back. */
  half: number;
  height: number;
  base: number;
}

/** Feet, floor, four posts, top ring and a dark back wall that only shows from the front. */
export function buildFrame({ u, half, height, base }: Sizes, body: Paint, dark: Paint): Group {
  const group = new Group();
  const t = u * 0.058;
  const out = half + t / 2;
  const wide = half * 2 + t * 2;
  group.add(soft([wide, wide, base], body, [0, 0, base / 2], 0.22));
  group.add(soft([wide * 0.82, wide * 0.82, 0.02 * u], dark, [0, 0, base]));
  for (const x of [-out, out]) for (const y of [-out, out]) {
    group.add(soft([t, t, height - base * 0.6], body, [x, y, base * 0.6 + (height - base * 0.6) / 2]));
    group.add(rod(t * 0.55, 0.05 * u, "z", dark, [x * 0.94, y * 0.94, -0.012 * u]));
  }
  for (const side of [-out, out]) {
    group.add(soft([wide, t, t * 1.15], body, [0, side, height]), soft([t, wide, t * 1.15], body, [side, 0, height]));
  }
  const wall = new Mesh(new PlaneGeometry(half * 2 + t, height - base), new MeshStandardMaterial({ color: "#222c5c", roughness: 0.9, side: FrontSide }));
  wall.rotation.x = Math.PI / 2;
  wall.position.set(0, half + t * 0.4, base + (height - base) / 2);
  wall.receiveShadow = true;
  group.add(wall);
  return group;
}

/** Threaded screw between two smooth guide rods, one set on each side. */
export function buildScrews({ u, half, height, base }: Sizes, x: number, steel: Paint): { group: Group; paints: Paint[] } {
  const group = new Group();
  const length = height - base;
  const thread = plastic("#c9d2ee", u * 0.032);
  thread.metalness = 0.35;
  thread.roughness = 0.3;
  for (const side of [-1, 1]) {
    const screw = rod(u * 0.021, length, "z", thread, [side * x, half * 0.12, 0]);
    quiet(screw.geometry);
    screw.position.z = base + length / 2;
    group.add(screw, rod(u * 0.012, length, "z", steel, [side * x, half * 0.12 + u * 0.085, base + length / 2]));
    group.add(soft([u * 0.075, u * 0.075, u * 0.05], steel, [side * x, half * 0.12, base + u * 0.02]));
  }
  return { group, paints: [thread] };
}

/** What carries the plate: a frame below it and a nut on each screw. The plate's top is z = 0. */
export function buildCarrier({ u, half }: Sizes, x: number, body: Paint, steel: Paint): Group {
  const group = new Group();
  const z = -u * 0.075;
  group.add(soft([x * 2, u * 0.07, u * 0.045], body, [0, half * 0.12, z]));
  group.add(soft([u * 0.07, half * 1.5, u * 0.045], body, [0, 0, z]));
  for (const side of [-1, 1]) {
    group.add(soft([u * 0.1, u * 0.2, u * 0.075], body, [side * x, half * 0.12 + u * 0.04, z]));
    group.add(rod(u * 0.036, u * 0.1, "z", steel, [side * x, half * 0.12, z]));
  }
  return group;
}

/** A spool lying on its side axle (along x), `r` big, with plastic wound on it. */
export function buildSpool(r: number, color: string): { group: Group; wheel: Group; paints: Paint[] } {
  const group = new Group();
  const wheel = new Group();
  const rim = paint("#f1eee6", 0.5);
  const wound = plastic(color, r * 0.07);
  const wide = r * 0.62;
  for (const side of [-1, 1]) {
    const flange = new LatheGeometry([[r * 0.2, -r * 0.035], [r * 0.97, -r * 0.035], [r, 0], [r * 0.97, r * 0.035], [r * 0.2, r * 0.035]].map(([a, b]) => new Vector2(a, b)), 48);
    wheel.add(solid(flange.rotateZ(-Math.PI / 2), rim, [(side * wide) / 2, 0, 0]));
    // Round windows, so that one can see it turn.
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const hole = new Mesh(new CylinderGeometry(r * 0.17, r * 0.17, 0.4, 24).rotateZ(Math.PI / 2), wound);
      quiet(hole.geometry);
      hole.position.set(side * (wide / 2 + r * 0.03), Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56);
      wheel.add(hole);
    }
  }
  const drum = new CylinderGeometry(r * 0.84, r * 0.84, wide, 48);
  // Wound side by side: the lines run round the drum, so they step along its axle (z before turning).
  drum.rotateX(Math.PI / 2);
  quiet(drum);
  const winding = solid(drum, wound);
  winding.rotation.y = Math.PI / 2;
  wheel.add(winding);
  group.add(wheel, rod(r * 0.13, wide * 1.7, "x", paint("#7d88c4", 0.4, 0.2), [0, 0, 0]));
  return { group, wheel, paints: [rim, wound] };
}

/** The head: a rounded cover with a fan in front. Its nozzle is added by the machine; the tip is the origin. */
export function buildHead(u: number, cover: Paint, dark: Paint): { group: Group; fan: Group; fanPaints: Paint[]; tall: number } {
  const group = new Group();
  const s = u * 0.27;
  const low = u * 0.105;
  group.add(soft([s, s * 0.8, s * 1.02], cover, [0, 0, low + s * 0.51], 0.24));
  group.add(soft([s * 0.62, s * 0.5, s * 0.2], dark, [0, 0, low], 0.3));
  const fan = new Group();
  const ring = paint("#2a3363", 0.5);
  const blade = paint("#ffd166", 0.45);
  const front = -s * 0.4 - s * 0.03;
  const middle = low + s * 0.56;
  const hoop = solid(new TorusGeometry(s * 0.35, s * 0.055, 12, 36).rotateX(Math.PI / 2), ring, [0, front, middle]);
  const back = solid(new CylinderGeometry(s * 0.35, s * 0.35, s * 0.04, 36), ring, [0, front + s * 0.03, middle]);
  const leaf = new Shape();
  leaf.moveTo(0, 0);
  leaf.bezierCurveTo(0.12, 0.12, 0.42, 0.1, 0.92, 0.3);
  leaf.bezierCurveTo(1.0, 0.02, 0.96, -0.12, 0.9, -0.2);
  leaf.bezierCurveTo(0.5, -0.2, 0.2, -0.12, 0, 0);
  for (let i = 0; i < 5; i++) {
    const wing = solid(new ShapeGeometry(leaf, 6).scale(s * 0.33, s * 0.33, 1).rotateZ((i * Math.PI * 2) / 5).rotateX(Math.PI / 2), blade, [0, 0, 0], false);
    fan.add(wing);
  }
  fan.add(solid(new CylinderGeometry(s * 0.09, s * 0.09, s * 0.05, 20), ring, [0, 0, 0], false));
  fan.position.set(0, front - s * 0.02, middle);
  group.add(back, hoop, fan);
  return { group, fan, fanPaints: [ring, blade], tall: low + s * 1.02 };
}

/** A little screen with a face, tipped back a bit. */
export function buildScreen(u: number, body: Paint): { group: Group; paints: Paint[] } {
  const group = new Group();
  const [w, h] = [u * 0.36, u * 0.215];
  const picture = faceTexture();
  const glass = new MeshStandardMaterial({ map: picture, emissive: "#ffffff", emissiveMap: picture, emissiveIntensity: 0.75, roughness: 0.25 });
  group.add(soft([w, u * 0.05, h], body, [0, 0, 0], 0.4));
  const face = new Mesh(new PlaneGeometry(w * 0.86, h * 0.8).rotateX(Math.PI / 2), glass);
  face.position.y = -u * 0.0255;
  group.add(face);
  group.rotation.x = -0.2;
  return { group, paints: [body, glass] };
}

/** The clear tube with the plastic line in it, from the spool over the back to the head. */
export class FeedTube {
  readonly mesh: Mesh<TubeGeometry, MeshStandardMaterial>;

  constructor(private readonly from: Vector3, private readonly r: number, readonly material: MeshStandardMaterial) {
    this.mesh = new Mesh(this.shape(new Vector3()), material);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
  }

  private shape(to: Vector3): TubeGeometry {
    const rise = this.r * 26;
    const curve = new CubicBezierCurve3(this.from, this.from.clone().add(new Vector3(0, 0, rise * 1.5)), to.clone().add(new Vector3(0, 0, rise)), to);
    return new TubeGeometry(curve, 26, this.r, 8);
  }

  follow(to: Vector3) {
    this.mesh.geometry.dispose();
    this.mesh.geometry = this.shape(to);
  }
}
