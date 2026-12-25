// A line of plastic: a slightly squashed round bead that grows along its path.
import { BufferAttribute, BufferGeometry, Group, Mesh, SphereGeometry, Vector3 } from "three";
import { quiet } from "./geometry";
import { plastic } from "./materials";

const SIDES = 12;

export class Bead {
  readonly group = new Group();
  private readonly geometry = new BufferGeometry();
  private readonly spine: Vector3[] = [];
  private readonly along: number[] = [0];
  private readonly head: Mesh;

  /** The bead lies ON the given points (its underside is at their height). */
  constructor(points: Array<[number, number, number]>, private readonly width: number, color: string) {
    this.smooth(points.map((p) => new Vector3(...p)));
    const skin = plastic(color, 0);
    this.build();
    const tube = new Mesh(this.geometry, skin);
    const ball = () => {
      const mesh = new Mesh(new SphereGeometry(width / 2, SIDES, 10), skin);
      mesh.scale.z = 0.72;
      mesh.castShadow = true;
      return mesh;
    };
    const start = ball();
    this.head = ball();
    for (const mesh of [start, this.head]) quiet(mesh.geometry);
    tube.castShadow = true;
    tube.receiveShadow = true;
    tube.frustumCulled = false;
    this.group.add(tube, start, this.head);
    start.position.copy(this.lifted(this.spine[0]));
    this.grow(0);
  }

  private lifted(p: Vector3): Vector3 {
    return new Vector3(p.x, p.y, p.z + this.width * 0.36);
  }

  /** Points close together, with rounded corners. */
  private smooth(points: Vector3[]) {
    const bend = this.width * 0.55;
    const add = (p: Vector3) => {
      const last = this.spine[this.spine.length - 1];
      if (last && last.distanceTo(p) < 1e-3) return;
      // Straight runs get points in between, so that the line grows smoothly.
      const steps = last ? Math.min(200, Math.ceil(last.distanceTo(p) / (this.width * 0.7))) : 1;
      for (let k = 1; k <= steps; k++) {
        const next = last ? last.clone().lerp(p, k / steps) : p;
        if (last) this.along.push(this.along[this.along.length - 1] + last.distanceTo(p) / steps);
        this.spine.push(next);
      }
    };
    points.forEach((p, i) => {
      const [before, after] = [points[i - 1], points[i + 1]];
      if (!before || !after) {
        add(p);
        return;
      }
      const into = p.clone().sub(before);
      const out = after.clone().sub(p);
      const r = Math.min(bend, into.length() / 2, out.length() / 2);
      const a = p.clone().addScaledVector(into.normalize(), -r);
      const b = p.clone().addScaledVector(out.normalize(), r);
      for (let k = 0; k <= 5; k++) {
        const t = k / 5;
        add(a.clone().lerp(p, t).lerp(p.clone().lerp(b, t), t));
      }
    });
    if (this.spine.length === 1) add(this.spine[0].clone().add(new Vector3(0.01, 0, 0)));
  }

  private build() {
    const rings = this.spine.length;
    const position = new Float32Array(rings * SIDES * 3);
    const normal = new Float32Array(rings * SIDES * 3);
    const index: number[] = [];
    for (let i = 0; i < rings; i++) {
      const way = this.spine[Math.min(rings - 1, i + 1)].clone().sub(this.spine[Math.max(0, i - 1)]).normalize();
      const across = new Vector3(-way.y, way.x, 0);
      if (across.lengthSq() < 1e-6) across.set(1, 0, 0);
      across.normalize();
      const up = new Vector3().crossVectors(way, across).normalize();
      if (up.z < 0) up.negate();
      const middle = this.lifted(this.spine[i]);
      for (let k = 0; k < SIDES; k++) {
        const a = (k / SIDES) * Math.PI * 2;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const at = middle.clone().addScaledVector(across, (c * this.width) / 2).addScaledVector(up, s * this.width * 0.36);
        const n = across.clone().multiplyScalar(c * 0.72).addScaledVector(up, s).normalize();
        position.set([at.x, at.y, at.z], (i * SIDES + k) * 3);
        normal.set([n.x, n.y, n.z], (i * SIDES + k) * 3);
        if (i + 1 < rings) {
          const [p, q] = [i * SIDES + k, i * SIDES + ((k + 1) % SIDES)];
          index.push(p, q, q + SIDES, p, q + SIDES, p + SIDES);
        }
      }
    }
    this.geometry.setAttribute("position", new BufferAttribute(position, 3));
    this.geometry.setAttribute("normal", new BufferAttribute(normal, 3));
    quiet(this.geometry);
    this.geometry.setIndex(index);
  }

  /** Draws the first part (0 … 1) and says where its end is. */
  grow(t: number): Vector3 {
    const total = this.along[this.along.length - 1];
    const want = total * Math.min(1, Math.max(0, t));
    let i = 1;
    while (i < this.along.length - 1 && this.along[i] < want) i++;
    const part = Math.min(1, (want - this.along[i - 1]) / Math.max(1e-6, this.along[i] - this.along[i - 1]));
    const end = this.spine[i - 1].clone().lerp(this.spine[i], part);
    this.geometry.setDrawRange(0, (part >= 1 ? i : i - 1) * SIDES * 6);
    this.head.position.copy(this.lifted(end));
    return end;
  }
}
