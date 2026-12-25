// The 3D scene of Print Lab. Draws only when something changes; frees
// everything on destroy(). Room and plate share x and y; the plate ("stage")
// may stand higher or lower in the room, because in a real printer of this
// kind the plate sinks while the print grows and the head stays up.
import { Group, NeutralToneMapping, PCFShadowMap, Scene, Vector3, WebGLRenderer, type WebGLRenderTarget } from "three";
import type { Solid } from "../../../../engine/print/types";
import { PLASTIC, plateWidth, type Look, type MachinePart, type ModelLook, type PrintViewHandle, type ViewOptions } from "./api";
import { Bead } from "./bead";
import { freeTree } from "./dispose";
import { Axes, CutSheet, DropLine, Sparks, Star } from "./extras";
import { lights, mirrorRoom } from "./light";
import { Machine } from "./machine";
import { Model } from "./models";
import { Nozzle } from "./nozzle";
import { buildPlate } from "./plate";
import { listenToDrag, Rig } from "./rig";
import { layerPath } from "./section";
import { easeInOut, linear, Motion } from "./tween";

type Spot = [number, number, number];

export interface SceneEvents {
  /** The graphics chip took the picture away (true) or gave it back (false). */
  onLost?: (lost: boolean) => void;
}

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export class PrintScene implements PrintViewHandle {
  private readonly scene = new Scene();
  private readonly stage = new Group();
  private readonly models = new Map<string, Model>();
  private readonly beads = new Map<string, Bead>();
  private readonly motion: Motion;
  private readonly rig: Rig;
  private readonly machine: Machine | null = null;
  private readonly nozzle: Nozzle | null = null;
  private readonly drop: DropLine | null = null;
  private readonly nozzleAt = new Vector3(0, 0, 0);
  private nozzleOn = false;
  private readonly star: Star;
  private readonly axes: Axes;
  private readonly sheet: CutSheet;
  private mirror: WebGLRenderTarget;
  private cut: number | null = null;
  private made = 0;
  private prints = 0;
  private raf = 0;
  private last = 0;
  private dirty = true;
  private onScreen = true;
  private lost = false;
  private dead = false;
  private readonly undo: Array<() => void> = [];

  /** Throws when the device cannot draw 3D; PrintCanvas then shows its drawn stand-in. */
  static async create(host: HTMLElement, options: ViewOptions, events: SceneEvents = {}): Promise<PrintScene> {
    const renderer = new WebGLRenderer({ antialias: true, alpha: true, stencil: true, powerPreference: "default" });
    const scene = new PrintScene(host, renderer, options, events);
    // One frame first, so that whoever gets the view already has a picture.
    await new Promise<void>((done) => { window.setTimeout(done, 0); });
    return scene;
  }

  private constructor(private readonly host: HTMLElement, private readonly renderer: WebGLRenderer, private readonly options: ViewOptions, private readonly events: SceneEvents) {
    const { frame, set = "plate", orbit = true, spin = false, look = "hero" } = options;
    const still = reduced();
    this.motion = new Motion(still, () => this.wake());
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = NeutralToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.localClippingEnabled = true;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    this.mirror = mirrorRoom(renderer);
    const width = plateWidth(options);
    const printer = set === "printer";
    this.scene.add(lights(frame, printer ? frame * 0.7 : frame * 0.4, this.mirror.texture, this.scene));
    this.scene.add(this.stage);
    const bed = set === "none" ? null : buildPlate(width);
    if (bed) this.stage.add(bed.group);
    if (printer && bed) {
      this.machine = new Machine(frame, width, bed);
      this.scene.add(this.machine.group);
      this.nozzleAt.copy(this.machine.parked);
    } else {
      this.nozzle = new Nozzle(frame * 0.34, true);
      this.nozzle.group.visible = false;
      this.drop = new DropLine(frame * 0.2, "#ffb15c");
      this.stage.add(this.nozzle.group, this.drop.group);
    }
    this.star = new Star(frame * 0.085);
    this.axes = new Axes(width * 0.45, width * 0.46);
    this.sheet = new CutSheet(width * 0.9);
    this.stage.add(this.star.group, this.axes.group, this.sheet.group);
    this.rig = new Rig(frame, (at) => this.focus(at), printer, look);
    this.rig.spin = spin && !still;
    this.placeNozzle(this.nozzleAt);
    this.mount(orbit, still);
  }

  private mount(orbit: boolean, still: boolean) {
    const canvas = this.renderer.domElement;
    canvas.className = "pl-3d-canvas";
    canvas.style.touchAction = orbit ? "none" : "auto";
    canvas.style.cursor = orbit ? "grab" : "default";
    this.host.appendChild(canvas);
    if (orbit) this.undo.push(listenToDrag(canvas, this.rig, still, () => this.motion.stop("camera"), () => this.wake()));
    const size = new ResizeObserver(() => this.resize());
    size.observe(this.host);
    const seen = new IntersectionObserver((entries) => {
      this.onScreen = entries[entries.length - 1].isIntersecting;
      if (this.onScreen) this.wake();
    });
    seen.observe(this.host);
    const back = () => { if (!document.hidden) this.wake(); };
    document.addEventListener("visibilitychange", back);
    const lost = (e: Event) => {
      e.preventDefault();
      this.lost = true;
      this.events.onLost?.(true);
    };
    const found = () => {
      this.lost = false;
      // three.js brings back everything but pictures it had rendered itself (the old one is gone already).
      this.mirror = mirrorRoom(this.renderer);
      this.scene.environment = this.mirror.texture;
      this.events.onLost?.(false);
      this.wake();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", found);
    this.undo.push(() => {
      size.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", back);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", found);
    });
    this.resize();
  }

  // ------------------------------------------------------------------ frames

  private resize() {
    const [w, h] = [this.host.clientWidth, this.host.clientHeight];
    if (this.dead || w < 2 || h < 2) return;
    this.renderer.setSize(w, h, false);
    this.rig.resize(w / h);
    // At once: a resized canvas is blank until it is drawn again.
    this.draw();
  }

  private draw() {
    if (!this.lost) this.renderer.render(this.scene, this.rig.camera);
    this.dirty = false;
  }

  private wake() {
    this.dirty = true;
    if (this.raf || this.dead) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame((now) => this.frame(now));
  }

  private frame(now: number) {
    this.raf = 0;
    // After a pause (hidden tab) the story goes on where it was.
    const ms = Math.min(120, Math.max(0, now - this.last));
    this.last = now;
    this.motion.tick(ms);
    if (this.dead) return;
    this.rig.tick(ms);
    const idle = !this.motion.still;
    if (idle && this.star.on) this.star.tick(ms, this.rig.around);
    const lively = this.machine?.tick(ms) ?? false;
    if (this.onScreen) this.draw();
    const show = this.onScreen && (this.rig.moving || lively || (idle && this.star.on));
    if (this.raf || !(this.motion.busy || show || this.dirty && this.onScreen)) return;
    this.raf = requestAnimationFrame((next) => this.frame(next));
  }

  private focus(look: Look): Vector3 {
    const { frame, focus } = this.options;
    if (!this.machine) return new Vector3(0, 0, look === "top" ? 0 : focus ?? frame * 0.5);
    return look === "close" ? new Vector3(0, 0, this.machine.top - frame * 0.12) : new Vector3(this.machine.lean, 0, focus ?? this.machine.middle);
  }

  // ------------------------------------------------------------------ models

  private applyCut() {
    for (const model of this.models.values()) model.setCut(this.cut, this.stage.position.z);
    this.wake();
  }

  setModel(id: string, solids: Solid[], look: ModelLook = {}) {
    this.models.get(id)?.free(this.motion);
    this.made += 1;
    const model = new Model(id, solids, look, this.made % 200, this.options.set !== "none");
    this.models.set(id, model);
    this.stage.add(model.root);
    model.setCut(this.cut, this.stage.position.z);
    this.wake();
  }

  removeModel(id: string) {
    this.models.get(id)?.free(this.motion);
    this.models.delete(id);
    this.wake();
  }

  moveModel(id: string, at: Spot, ms = 500): Promise<void> {
    return this.models.get(id)?.move(at, ms, this.motion, () => this.applyCut()) ?? Promise.resolve();
  }

  async tipModel(id: string, way: "left" | "right" | "front" | "back", solids: Solid[], look?: ModelLook, ms = 620): Promise<void> {
    const model = this.models.get(id);
    if (model) await model.tip(way, ms, this.motion);
    // Something newer took its place meanwhile: leave that alone.
    if (this.dead || (model && this.models.get(id) !== model)) return;
    this.setModel(id, solids, look);
  }

  setCut(z: number | null) {
    this.motion.stop("print");
    this.cut = z;
    this.applyCut();
  }

  setPlane(z: number | null) {
    this.sheet.set(z);
    this.wake();
  }

  shake(id: string) {
    this.models.get(id)?.shake(this.motion);
  }

  hop(id: string) {
    this.models.get(id)?.hop(this.motion);
  }

  // ---------------------------------------------------------------- printing

  private get solid(): Model[] {
    return [...this.models.values()].filter((model) => !model.ghost);
  }

  private get head(): Nozzle | null {
    return this.machine?.nozzle ?? (this.nozzleOn ? this.nozzle : null);
  }

  async printTo(z: number, ms: number): Promise<void> {
    const models = this.solid;
    const from = this.cut ?? 0;
    const head = this.head;
    // One visible step per layer while the eye can follow; smooth when it goes faster than that.
    const layers = Math.max(1, Math.round(Math.abs(z - from)));
    const steps = ms / layers > 70 ? layers : 0;
    const pass = Math.min(1500, Math.max(420, ms / layers));
    const pieces = models.map((model) => ({ triangles: model.triangles, at: model.root.position.toArray() }));
    let path: ((t: number) => [number, number]) | null = null;
    let round = -1;
    const start = this.nozzleAt.clone();
    const run = (this.prints += 1);
    this.motion.stop("nozzle");
    head?.setDrip(true, "#ffb15c");
    this.machine?.setBusy(true);
    await this.motion.run("print", ms, (t) => {
      const grown = steps ? Math.min(1, Math.ceil(t * steps) / steps) : t;
      const height = from + (z - from) * grown;
      this.cut = height;
      for (const model of models) model.setWarm(t < 1 ? 1 : 0);
      if (head) {
        const now = (t * ms) / pass;
        if (Math.floor(now) !== round) {
          round = Math.floor(now);
          path = layerPath(pieces, Math.max(from + 0.05, height - 0.05), this.options.frame * 0.09) ?? path;
        }
        const [x, y] = path?.(now % 1) ?? [start.x, start.y];
        const near = Math.min(1, (t * ms) / 260);
        this.placeNozzle(new Vector3(start.x + (x - start.x) * near, start.y + (y - start.y) * near, start.z + (height + 0.25 - start.z) * near));
      }
      this.applyCut();
    }, linear);
    // A newer print has taken over: it looks after the nozzle now.
    if (run !== this.prints) return;
    head?.setDrip(false);
    this.machine?.setBusy(false);
    void this.motion.run("warm", 500, (t) => models.forEach((model) => model.setWarm(1 - t)));
  }

  private placeNozzle(at: Vector3) {
    this.nozzleAt.copy(at);
    if (this.machine) {
      const floor = this.machine.place(at);
      if (floor !== this.stage.position.z) {
        this.stage.position.z = floor;
        this.applyCut();
      }
    } else if (this.nozzle) {
      this.nozzle.group.visible = this.nozzleOn;
      this.nozzle.group.position.copy(at);
      this.drop?.set(this.nozzleOn ? at : null);
    }
    this.wake();
  }

  setNozzle(at: Spot | null, ms = 0): Promise<void> {
    this.motion.stop("print");
    const wasOn = this.nozzleOn;
    this.nozzleOn = at !== null;
    if (!at && !this.machine) {
      this.motion.stop("nozzle");
      this.placeNozzle(this.nozzleAt);
      return Promise.resolve();
    }
    const from = this.nozzleAt.clone();
    const to = at ? new Vector3(...at) : this.machine?.parked ?? from;
    // A free nozzle that was not there appears at its place instead of flying in from nowhere.
    const jump = !this.machine && !wasOn;
    return this.motion.run("nozzle", jump ? 0 : ms, (t) => this.placeNozzle(from.clone().lerp(to, t)), easeInOut);
  }

  setHeat(heat: number) {
    (this.machine ?? this.nozzle)?.setHeat(heat);
    this.wake();
  }

  drawLine(id: string, points: Spot[], ms = 0, color: string = PLASTIC.coral): Promise<void> {
    const old = this.beads.get(id);
    if (old) freeTree(old.group);
    this.beads.delete(id);
    if (!points.length) return Promise.resolve();
    const bead = new Bead(points, Math.max(0.8, this.options.frame * 0.045), color);
    this.beads.set(id, bead);
    this.stage.add(bead.group);
    const head = ms > 0 ? this.head : null;
    head?.setDrip(true, color);
    return this.motion.run(`line:${id}`, ms, (t) => {
      const end = bead.grow(t);
      if (head && !this.motion.has("nozzle")) this.placeNozzle(end.setZ(end.z + 0.3));
      if (t >= 1) head?.setDrip(false);
    }, linear);
  }

  clearLines() {
    for (const [id, bead] of this.beads) {
      this.motion.stop(`line:${id}`);
      freeTree(bead.group);
    }
    this.beads.clear();
    this.head?.setDrip(false);
    this.wake();
  }

  // -------------------------------------------------------------- the extras

  setStar(at: Spot | null) {
    this.star.set(at);
    this.star.tick(0, this.rig.around);
    this.wake();
  }

  glow(part: MachinePart | null) {
    this.machine?.glow(part);
    this.wake();
  }

  setAxes(on: boolean | "x" | "y" | "z") {
    this.axes.set(on);
    this.wake();
  }

  lookAt(look: Look, ms = 700): Promise<void> {
    this.rig.spin = false;
    return this.rig.lookAt(look, ms, this.motion);
  }

  celebrate() {
    // A burst is all motion; without motion there is nothing to show.
    if (this.motion.still) return;
    const { frame } = this.options;
    const from = new Vector3(0, 0, frame * 0.4 + this.stage.position.z);
    const model = this.solid[0];
    if (model) from.set(model.root.position.x, model.root.position.y, this.stage.position.z + model.root.position.z + model.bounds.max[2] * 0.75);
    const sparks = new Sparks(from, frame);
    this.scene.add(sparks.group);
    this.made += 1;
    void this.motion.run(`sparks:${this.made}`, 1300, (t) => sparks.show(t, this.rig.camera), linear).then(() => {
      freeTree(sparks.group);
      this.wake();
    });
  }

  destroy() {
    if (this.dead) return;
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.undo.forEach((undo) => undo());
    this.motion.close();
    freeTree(this.scene);
    this.mirror.dispose();
    this.renderer.dispose();
    // iOS allows only a few live pictures: give this one back now, not when memory runs out.
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
