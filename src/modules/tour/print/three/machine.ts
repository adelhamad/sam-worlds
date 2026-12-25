// The whole printer around the plate. Head and rail stay at the top; the plate
// goes down while the print grows. All sizes are parts of `u` (the frame size),
// so the machine always fills the view.
import { Color, Group, Sprite, SpriteMaterial, Vector3 } from "three";
import { PLASTIC, printerRoom, type MachinePart } from "./api";
import {
  buildCarrier, buildFrame, buildHead, buildScreen, buildScrews, buildSpool, FeedTube, paint, rod, soft, type Paint, type Sizes,
} from "./machineParts";
import { Nozzle } from "./nozzle";
import type { PlateParts } from "./plate";
import { ringTexture } from "./textures";

const GLOW = new Color("#ffa51f");

interface Lit {
  paints: Paint[];
  /** Middle of the part, for the ring round it (small parts only). */
  ring?: { on: Group; at: [number, number, number]; size: number };
}

export class Machine {
  readonly group = new Group();
  readonly nozzle: Nozzle;
  /** Height of the nozzle's tip in the room. */
  readonly top: number;
  /** What the camera looks at: middle of the height, and a bit to the right because of the spool. */
  readonly middle: number;
  readonly lean: number;
  /** Head in the back corner, plate down. */
  readonly parked: Vector3;
  private readonly room: number;
  private readonly reach: number;
  private readonly head = new Group();
  private readonly rail = new Group();
  private readonly carrier: Group;
  private readonly fan: Group;
  private readonly spool: Group;
  private readonly tube: FeedTube;
  private readonly tubeEnd: number;
  private readonly parts: Record<MachinePart, Lit>;
  private readonly resting = new Map<Paint, { color: Color; emissive: Color; power: number }>();
  private readonly ring: Sprite;
  private lit: MachinePart | null = null;
  private busy = false;
  private clock = 0;
  private heat = 0.8;

  constructor(u: number, plate: number, bed: PlateParts) {
    const sizes: Sizes = { u, half: plate / 2 + u * 0.11, height: u * 1.45, base: u * 0.11 };
    const railZ = 0.18 * u;
    this.top = u * 0.94;
    this.room = printerRoom(u);
    this.reach = plate / 2;
    this.middle = u * 0.74;
    this.lean = u * 0.09;
    this.parked = new Vector3(-this.reach * 0.8, this.reach * 0.8, this.room);
    const body = paint("#e8e6f4", 0.42);
    const dark = paint("#4a5596", 0.5);
    const steel = paint("#c3cce8", 0.28, 0.45);
    const screwX = plate / 2 + u * 0.055;

    const screws = buildScrews(sizes, screwX, steel);
    this.carrier = buildCarrier(sizes, screwX, dark, steel);
    this.group.add(buildFrame(sizes, body, dark), screws.group, this.carrier);

    // Rail: two rods front to back, and the bridge that rides on them.
    const railPaint = paint("#ff9f5a", 0.42);
    const rodPaint = paint("#c3cce8", 0.28, 0.45);
    const side = sizes.half + u * 0.02;
    for (const x of [-side, side]) this.group.add(rod(u * 0.016, sizes.half * 2 + u * 0.06, "y", rodPaint, [x, 0, this.top + railZ]));
    this.rail.add(rod(u * 0.02, side * 2, "x", rodPaint, [0, u * 0.085, railZ + u * 0.045]), rod(u * 0.02, side * 2, "x", rodPaint, [0, u * 0.085, railZ - u * 0.045]));
    for (const x of [-side, side]) this.rail.add(soft([u * 0.09, u * 0.15, u * 0.15], railPaint, [x, u * 0.085, railZ]));
    this.rail.position.z = this.top;

    const cover = paint("#8b6cff", 0.4);
    const head = buildHead(u, cover, dark);
    this.fan = head.fan;
    this.tubeEnd = head.tall;
    this.nozzle = new Nozzle(u * 0.3, false);
    this.head.add(head.group, this.nozzle.group);
    this.group.add(this.rail, this.head);

    const spool = buildSpool(u * 0.27, PLASTIC.coral);
    this.spool = spool.wheel;
    const spoolAt = new Vector3(sizes.half + u * 0.21, u * 0.02, u * 0.86);
    spool.group.position.copy(spoolAt);
    this.group.add(spool.group);
    const tubePaint = paint("#ffe9d2", 0.25);
    this.tube = new FeedTube(new Vector3(spoolAt.x, spoolAt.y + u * 0.12, spoolAt.z + u * 0.2), u * 0.0145, tubePaint);
    this.group.add(this.tube.mesh);

    const screen = buildScreen(u, paint("#5a66ad", 0.4));
    screen.group.position.set(-sizes.half * 0.5, -sizes.half - u * 0.075, sizes.height + u * 0.02);
    this.group.add(screen.group);

    this.parts = {
      nozzle: { paints: this.nozzle.metals, ring: { on: this.head, at: [0, 0, u * 0.03], size: u * 0.3 } },
      fan: { paints: head.fanPaints, ring: { on: this.head, at: [0, -u * 0.16, u * 0.225], size: u * 0.36 } },
      bed: { paints: [bed.sheet, bed.slab] },
      spool: { paints: spool.paints },
      tube: { paints: [tubePaint] },
      rail: { paints: [railPaint, rodPaint] },
      screw: { paints: screws.paints },
      screen: { paints: screen.paints },
    };
    // Everything else steps back a little while one part is lit.
    for (const extra of [body, dark, steel, cover]) this.keep(extra);
    for (const part of Object.values(this.parts)) part.paints.forEach((one) => this.keep(one));
    this.ring = new Sprite(new SpriteMaterial({ map: ringTexture("#ffd27a"), transparent: true, depthTest: false }));
    this.ring.renderOrder = 970;
    this.ring.visible = false;
    this.group.add(this.ring);
  }

  private keep(one: Paint) {
    this.resting.set(one, { color: one.color.clone(), emissive: one.emissive.clone(), power: one.emissiveIntensity });
  }

  /** Nozzle tip to a spot over the plate; returns how high the plate now stands in the room. */
  place(at: Vector3): number {
    const inside = (v: number) => Math.min(this.reach, Math.max(-this.reach, v));
    const [x, y] = [inside(at.x), inside(at.y)];
    const floor = this.top - Math.min(this.room * 1.04, Math.max(0, at.z));
    this.head.position.set(x, y, this.top);
    this.rail.position.y = y;
    this.carrier.position.z = floor;
    this.tube.follow(new Vector3(x, y, this.top + this.tubeEnd - 0.5));
    return floor;
  }

  setHeat(heat: number) {
    this.heat = heat;
    this.nozzle.setHeat(heat);
  }

  setBusy(on: boolean) {
    this.busy = on;
  }

  glow(part: MachinePart | null) {
    this.lit = part;
    this.clock = 0;
    const chosen = new Set(part ? this.parts[part].paints : []);
    for (const [one, rest] of this.resting) {
      const back = part !== null && !chosen.has(one);
      one.color.copy(rest.color).multiplyScalar(back ? 0.42 : 1);
      if (chosen.has(one) && !one.map) one.color.lerp(GLOW, 0.55);
      one.emissive.copy(chosen.has(one) && !one.emissiveMap ? GLOW : rest.emissive);
      one.emissiveIntensity = rest.power * (back ? 0.3 : 1);
    }
    this.nozzle.setHeat(part && part !== "nozzle" ? 0 : this.heat);
    const ring = part ? this.parts[part].ring : undefined;
    this.ring.visible = Boolean(ring);
    if (ring) {
      ring.on.add(this.ring);
      this.ring.position.set(...ring.at);
      this.ring.scale.setScalar(ring.size);
      this.ring.userData.size = ring.size;
    }
    this.pulse();
  }

  private pulse() {
    if (!this.lit) return;
    const beat = 0.5 + 0.5 * Math.cos(this.clock * 0.0052);
    for (const one of this.parts[this.lit].paints) one.emissiveIntensity = one.emissiveMap ? 0.7 + 0.5 * beat : 0.12 + 0.3 * beat;
    if (this.ring.visible) this.ring.scale.setScalar((this.ring.userData.size as number) * (1 + 0.1 * beat));
  }

  /** Returns true while something in the machine moves by itself. */
  tick(ms: number): boolean {
    this.clock += ms;
    if (this.busy) {
      this.fan.rotation.y += ms * 0.022;
      this.spool.rotation.x -= ms * 0.0009;
    }
    this.pulse();
    return this.busy || this.lit !== null;
  }
}
