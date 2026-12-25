// Everything that is not the print itself: the cutting sheet, the star, the
// drop line, the X-Y-Z arrows and the sparks of a reward.
import {
  CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PlaneGeometry, Quaternion, RingGeometry, Shape, ShapeGeometry, Sprite, SpriteMaterial, Vector3, type Camera,
} from "three";
import { glowBlend } from "./materials";
import { blobTexture, letterTexture } from "./textures";

const CYAN = "#22d3ee";
const GOLD = "#ffd166";
export const AXIS_COLOURS = { x: "#ff5d7d", y: "#4fd07a", z: "#5f9bff" } as const;
type Axis = keyof typeof AXIS_COLOURS;

function starShape(r: number): Shape {
  const shape = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const at = i % 2 ? r * 0.5 : r;
    if (i === 0) shape.moveTo(Math.cos(a) * at, Math.sin(a) * at);
    else shape.lineTo(Math.cos(a) * at, Math.sin(a) * at);
  }
  shape.closePath();
  return shape;
}

/** The see-through cutting sheet. */
export class CutSheet {
  readonly group = new Group();

  constructor(width: number) {
    const sheet = new Mesh(new PlaneGeometry(width, width), new MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.16, side: DoubleSide, depthWrite: false }));
    sheet.renderOrder = 800;
    this.group.add(sheet);
    const edge = new MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.95 });
    const thick = Math.max(0.35, width * 0.008);
    for (let i = 0; i < 4; i++) {
      const bar = new Mesh(new CylinderGeometry(thick, thick, width + thick * 2, 8), edge);
      const a = (i * Math.PI) / 2;
      bar.position.set((Math.cos(a) * width) / 2, (Math.sin(a) * width) / 2, 0);
      bar.rotation.z = a;
      bar.renderOrder = 801;
      this.group.add(bar);
    }
    this.group.visible = false;
  }

  set(z: number | null) {
    this.group.visible = z !== null;
    if (z !== null) this.group.position.z = z;
  }
}

/** A dashed-looking thin post from a floating thing down to the plate, with a ring where it lands. */
export class DropLine {
  readonly group = new Group();
  private readonly post: Mesh;
  private readonly ring: Mesh;

  constructor(size: number, color: string) {
    const paint = new MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false });
    this.post = new Mesh(new CylinderGeometry(size * 0.035, size * 0.035, 1, 8).rotateX(Math.PI / 2).translate(0, 0, 0.5), paint);
    this.ring = new Mesh(new RingGeometry(size * 0.2, size * 0.3, 32), new MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false }));
    this.ring.position.z = 0.12;
    this.post.renderOrder = 700;
    this.ring.renderOrder = 2;
    this.group.add(this.post, this.ring);
    this.group.visible = false;
  }

  set(at: Vector3 | null) {
    this.group.visible = at !== null && at.z > 0.4;
    if (!at) return;
    this.group.position.set(at.x, at.y, 0);
    this.post.scale.z = Math.max(0.01, at.z);
  }
}

export class Star {
  readonly group = new Group();
  private readonly star: Mesh;
  private readonly body = new Group();
  private readonly line: DropLine;
  private clock = 0;

  constructor(private readonly size: number) {
    const geometry = new ExtrudeGeometry(starShape(size), { depth: size * 0.16, bevelEnabled: true, bevelSize: size * 0.16, bevelThickness: size * 0.16, bevelSegments: 4 });
    geometry.translate(0, 0, -size * 0.08).rotateX(Math.PI / 2);
    this.star = new Mesh(geometry, new MeshStandardMaterial({ color: "#ffd24a", emissive: "#ffab1f", emissiveIntensity: 0.5, roughness: 0.35 }));
    this.star.castShadow = true;
    const halo = new Sprite(new SpriteMaterial({ map: blobTexture("255,205,90", 0.55), blending: glowBlend, transparent: true, depthWrite: false }));
    halo.scale.setScalar(size * 5);
    this.body.add(halo, this.star);
    this.line = new DropLine(size * 1.6, GOLD);
    this.group.add(this.body, this.line.group);
    this.group.visible = false;
  }

  get on(): boolean {
    return this.group.visible;
  }

  set(at: [number, number, number] | null) {
    this.group.visible = at !== null;
    if (!at) return;
    this.body.position.set(...at);
    this.line.set(new Vector3(...at));
  }

  /** `turn` = where the camera stands: the star keeps its face to it, swaying a little. */
  tick(ms: number, turn: number) {
    this.clock += ms;
    this.star.rotation.z = turn + Math.sin(this.clock * 0.0014) * 0.45;
    this.star.position.z = Math.sin(this.clock * 0.0026) * this.size * 0.16;
  }
}

/** Chunky arrows with a letter each, from the plate's front left corner. */
export class Axes {
  readonly group = new Group();
  private readonly arms: Array<{ axis: Axis; paint: MeshStandardMaterial; letter: SpriteMaterial; group: Group }> = [];

  constructor(corner: number, length: number) {
    const thick = length * 0.035;
    const ways: Record<Axis, [number, number, number]> = { x: [0, Math.PI / 2, 0], y: [-Math.PI / 2, 0, 0], z: [0, 0, 0] };
    for (const axis of ["x", "y", "z"] as Axis[]) {
      const color = AXIS_COLOURS[axis];
      const paint = new MeshStandardMaterial({ color, roughness: 0.4, emissive: color, emissiveIntensity: 0.25, transparent: true });
      const shaft = new Mesh(new CylinderGeometry(thick, thick, length * 0.8, 20).rotateX(Math.PI / 2).translate(0, 0, length * 0.4), paint);
      const head = new Mesh(new ConeGeometry(thick * 2.5, length * 0.2, 24).rotateX(Math.PI / 2).translate(0, 0, length * 0.88), paint);
      const letter = new SpriteMaterial({ map: letterTexture(axis.toUpperCase(), color), transparent: true, depthTest: false });
      const badge = new Sprite(letter);
      badge.scale.setScalar(length * 0.24);
      badge.position.z = length * 1.13;
      badge.renderOrder = 980;
      const arm = new Group();
      arm.add(shaft, head, badge);
      arm.rotation.set(...ways[axis]);
      this.arms.push({ axis, paint, letter, group: arm });
      this.group.add(arm);
    }
    this.group.add(new Mesh(new CylinderGeometry(thick * 1.5, thick * 1.5, thick * 2.4, 20).rotateX(Math.PI / 2), new MeshStandardMaterial({ color: "#f1eee6", roughness: 0.4 })));
    this.group.position.set(-corner, -corner, thick * 1.3);
    this.group.visible = false;
  }

  set(on: boolean | Axis) {
    this.group.visible = on !== false;
    for (const arm of this.arms) {
      const strong = on === true || on === arm.axis;
      arm.paint.opacity = strong ? 1 : 0.22;
      arm.letter.opacity = strong ? 1 : 0.3;
      arm.group.scale.setScalar(typeof on === "string" && strong ? 1.12 : 1);
    }
  }
}

interface Spark {
  at: Vector3;
  speed: Vector3;
  size: number;
  turn: number;
  spin: number;
}

/** A burst of little stars and dots that fly up, fall and fade by shrinking. */
export class Sparks {
  readonly group = new Group();
  private readonly meshes: InstancedMesh[];
  private readonly sparks: Spark[];
  private readonly matrix = new Matrix4();
  private readonly twist = new Quaternion();

  constructor(from: Vector3, private readonly frame: number) {
    const colours = [GOLD, "#ff7a59", "#8b6cff", "#5fd68b", "#fff4d8"].map((hex) => new Color(hex));
    const many = 26;
    this.meshes = [new ShapeGeometry(starShape(1)), new CircleGeometry(0.62, 14)].map((geometry) => {
      const mesh = new InstancedMesh(geometry, new MeshBasicMaterial({ side: DoubleSide, toneMapped: false }), many);
      mesh.frustumCulled = false;
      mesh.renderOrder = 960;
      for (let i = 0; i < many; i++) mesh.setColorAt(i, colours[i % colours.length]);
      this.group.add(mesh);
      return mesh;
    });
    // Only decoration, so plain chance is fine here.
    this.sparks = Array.from({ length: many * 2 }, (_, i) => {
      const a = (i / many) * Math.PI * 2 + Math.random() * 0.6;
      const out = frame * (0.35 + Math.random() * 0.75);
      return {
        at: from.clone(), speed: new Vector3(Math.cos(a) * out, Math.sin(a) * out, frame * (0.7 + Math.random() * 0.95)),
        size: frame * (0.028 + Math.random() * 0.035), turn: Math.random() * 6, spin: (Math.random() - 0.5) * 9,
      };
    });
  }

  /** t: 0 … 1. */
  show(t: number, camera: Camera) {
    const s = t * 1.25;
    const half = this.sparks.length / 2;
    this.sparks.forEach((spark, i) => {
      const at = spark.at.clone().addScaledVector(spark.speed, s * (1 - s * 0.22));
      at.z -= this.frame * 1.05 * s * s;
      const size = spark.size * Math.min(1, t * 9) * Math.min(1, (1 - t) * 2.6);
      this.twist.copy(camera.quaternion).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), spark.turn + spark.spin * s));
      this.matrix.compose(at, this.twist, new Vector3(size, size, size));
      this.meshes[i < half ? 0 : 1].setMatrixAt(i % half, this.matrix);
    });
    for (const mesh of this.meshes) mesh.instanceMatrix.needsUpdate = true;
  }
}
