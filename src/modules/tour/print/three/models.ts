// The models on the plate: plastic or ghost, cut open, moved, tipped over.
import {
  BackSide, Color, EdgesGeometry, FrontSide, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, Plane, PlaneGeometry, Vector3,
  type WebGLRenderer,
} from "three";
import type { Bounds } from "../../../../engine/print/mesh";
import type { Solid } from "../../../../engine/print/types";
import { PLASTIC, type ModelLook } from "./api";
import { freeTree } from "./dispose";
import { buildGeometry } from "./geometry";
import { cutColour, cutFace, ghostDepth, ghostGlass, plastic, stencilCount } from "./materials";
import { blobTexture } from "./textures";
import { easeInOut, easeOut, fall, type Motion } from "./tween";

const WHOLE = 1e5;
/** The cut sits a hair under the asked height, so a face at exactly that height is not drawn twice. */
const HAIR = 0.02;

export class Model {
  /** Stands where the model stands. */
  readonly root = new Group();
  /** Tips, hops and shakes inside it. */
  private readonly pose = new Group();
  readonly bounds: Bounds;
  readonly triangles: Float32Array;
  readonly ghost: boolean;
  private readonly plane = new Plane(new Vector3(0, 0, -1), WHOLE);
  private readonly mesh: Mesh;
  private stencils: Mesh[] = [];
  private cap: Mesh<PlaneGeometry, MeshBasicMaterial> | null = null;
  private readonly shade: Mesh<PlaneGeometry, MeshBasicMaterial> | null = null;
  private readonly capColour: Color;

  constructor(readonly id: string, solids: Solid[], look: ModelLook, order: number, grounded: boolean) {
    const { geometry, bounds, triangles } = buildGeometry(solids, look.tint);
    this.bounds = bounds;
    this.triangles = triangles;
    this.ghost = look.ghost ?? false;
    const color = look.color ?? PLASTIC.violet;
    this.capColour = cutColour(color);
    this.root.position.set(...(look.at ?? [0, 0, 0]));
    this.root.add(this.pose);
    if (this.ghost) {
      const depth = new Mesh(geometry, ghostDepth());
      depth.renderOrder = 900;
      this.mesh = new Mesh(geometry, ghostGlass(color));
      this.mesh.renderOrder = 901;
      const lines = new LineSegments(new EdgesGeometry(geometry, 38), new LineBasicMaterial({ color: new Color(color).lerp(new Color("#fff"), 0.55), transparent: true, opacity: 0.85 }));
      lines.renderOrder = 902;
      this.pose.add(depth, this.mesh, lines);
      return;
    }
    this.mesh = new Mesh(geometry, plastic(color, look.layer ?? 1, this.plane));
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.pose.add(this.mesh);
    this.addCut(order);
    if (grounded) {
      this.shade = this.contact();
      this.root.add(this.shade);
    }
  }

  private addCut(order: number) {
    const { min, max } = this.bounds;
    this.stencils = [BackSide, FrontSide].map((side) => {
      const mesh = new Mesh(this.mesh.geometry, stencilCount(side, this.plane));
      mesh.renderOrder = 10 + order * 2;
      mesh.visible = false;
      this.pose.add(mesh);
      return mesh;
    });
    const cap = new Mesh(new PlaneGeometry(max[0] - min[0] + 2, max[1] - min[1] + 2), cutFace(this.capColour.clone()));
    cap.position.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, 0);
    cap.renderOrder = 11 + order * 2;
    cap.visible = false;
    cap.onAfterRender = (renderer: WebGLRenderer) => renderer.clearStencil();
    this.root.add(cap);
    this.cap = cap;
  }

  /** The soft dark patch where it touches the plate. */
  private contact() {
    const { min } = this.bounds;
    const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    const t = this.triangles;
    for (let i = 0; i < t.length; i += 3) {
      if (t[i + 2] > min[2] + 3) continue;
      box.x0 = Math.min(box.x0, t[i]); box.x1 = Math.max(box.x1, t[i]);
      box.y0 = Math.min(box.y0, t[i + 1]); box.y1 = Math.max(box.y1, t[i + 1]);
    }
    const shade = new Mesh(new PlaneGeometry((box.x1 - box.x0) * 1.5 + 3, (box.y1 - box.y0) * 1.5 + 3),
      new MeshBasicMaterial({ map: blobTexture("4,8,26", 0.75), transparent: true, depthWrite: false }));
    shade.position.set((box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2, 0.06);
    shade.renderOrder = 1;
    return shade;
  }

  /** `cut` in plate mm (null = whole); `floor` = how high the plate stands in the room. */
  setCut(cut: number | null, floor: number) {
    if (this.ghost || !this.cap) return;
    const base = this.root.position.z;
    const open = cut !== null && cut < base + this.bounds.max[2] - HAIR;
    const none = cut !== null && cut <= base + this.bounds.min[2] + HAIR;
    this.plane.constant = open && cut !== null ? floor + cut - HAIR : WHOLE;
    this.mesh.visible = !none;
    for (const mesh of [...this.stencils, this.cap]) mesh.visible = open && !none;
    if (open && cut !== null) this.cap.position.z = cut - HAIR - base;
    if (this.shade) this.shade.visible = !none && base + this.bounds.min[2] < 2;
  }

  /** 1 = just laid down and still warm. */
  setWarm(warm: number) {
    this.cap?.material.color.copy(this.capColour).lerp(new Color("#ffd08a"), warm * 0.55);
  }

  move(to: [number, number, number], ms: number, motion: Motion, moved: () => void): Promise<void> {
    const from = this.root.position.clone();
    const end = new Vector3(...to);
    return motion.run(`move:${this.id}`, ms, (t) => {
      this.root.position.lerpVectors(from, end, t);
      moved();
    }, easeInOut);
  }

  /** Tips over a quarter turn on its spot, its lowest corner always on the plate. */
  tip(way: "left" | "right" | "front" | "back", ms: number, motion: Motion): Promise<void> {
    const { min, max } = this.bounds;
    const sideways = way === "left" || way === "right";
    const ahead = way === "right" || way === "back" ? 1 : -1;
    const axis = sideways ? 0 : 1;
    const [across, up] = [(min[axis] + max[axis]) / 2, (min[2] + max[2]) / 2];
    // Seen from the side a model has few different corners; only those can be the lowest.
    const corners = new Map<string, [number, number]>();
    for (let i = 0; i < this.triangles.length; i += 3) {
      const [u, z] = [this.triangles[i + axis], this.triangles[i + 2]];
      corners.set(`${u.toFixed(1)},${z.toFixed(1)}`, [u, z]);
    }
    const sideView = [...corners.values()];
    if (this.shade) this.shade.visible = false;
    return motion.run(`tip:${this.id}`, ms, (t) => {
      const a = ahead * t * (Math.PI / 2);
      const [c, s] = [Math.cos(a), Math.sin(a)];
      this.pose.rotation.set(sideways ? 0 : -a, sideways ? a : 0, 0);
      const slide = across - (across * c + up * s);
      const low = sideView.reduce((least, [u, z]) => Math.min(least, z * c - u * s), Infinity);
      this.pose.position.set(sideways ? slide : 0, sideways ? 0 : slide, min[2] - low);
    }, fall);
  }

  shake(motion: Motion) {
    void motion.run(`shake:${this.id}`, 460, (t) => {
      const swing = t >= 1 ? 0 : Math.sin(t * Math.PI * 6) * (1 - t);
      this.pose.rotation.set(0, swing * 0.07, swing * 0.1);
    }, (t) => t);
  }

  hop(motion: Motion) {
    const tall = Math.min(14, 3 + (this.bounds.max[2] - this.bounds.min[2]) * 0.22);
    void motion.run(`hop:${this.id}`, 620, (t) => {
      const up = t < 0.72 ? Math.sin((t / 0.72) * Math.PI) : Math.sin(((t - 0.72) / 0.28) * Math.PI) * 0.16;
      const squash = t >= 1 ? 0 : Math.sin(t * Math.PI * 3) * 0.05 * (1 - t);
      this.pose.position.z = t >= 1 ? 0 : up * tall;
      this.pose.scale.set(1 + squash, 1 + squash, 1 - squash * 1.4);
    }, (t) => t);
  }

  /** Pops up when it first appears. */
  arrive(motion: Motion) {
    void motion.run(`arrive:${this.id}`, 260, (t) => {
      const size = 0.9 + 0.1 * t;
      this.pose.scale.set(size, size, size);
    }, easeOut);
  }

  free(motion: Motion) {
    for (const what of ["move", "tip", "shake", "hop", "arrive"]) motion.stop(`${what}:${this.id}`);
    freeTree(this.root);
  }
}
