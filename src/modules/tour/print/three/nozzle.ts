// The brass nozzle: cold it is dull, hot its tip glows. Used alone over a bare
// plate, and at the bottom of the printer's head. The tip is the origin.
import {
  Color, CylinderGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, Sprite, SpriteMaterial, Vector2,
} from "three";
import { glowBlend } from "./materials";
import { blobTexture } from "./textures";

const COLD = new Color("#8a7a55");
const BRASS = new Color("#e2ab4a");
const HOT = new Color("#ff7a1a");
const upright = (geometry: LatheGeometry | CylinderGeometry) => geometry.rotateX(Math.PI / 2);

export class Nozzle {
  readonly group = new Group();
  /** Height of the metal part, mm. */
  readonly tall: number;
  readonly metals: MeshStandardMaterial[] = [];
  private readonly brass = new MeshStandardMaterial({ color: BRASS, roughness: 0.28, metalness: 0.55, emissive: HOT, emissiveIntensity: 0 });
  private readonly tip = new MeshStandardMaterial({ color: BRASS, roughness: 0.3, metalness: 0.4, emissive: HOT, emissiveIntensity: 0 });
  private readonly halo: Sprite;
  private readonly drip: Mesh<SphereGeometry, MeshBasicMaterial>;
  private heat = 0.8;

  /** `size` = overall size, mm; `alone` adds the block and tube a free nozzle needs. */
  constructor(size: number, alone: boolean) {
    const u = size;
    this.tall = u * 0.5;
    const cone = new Mesh(upright(new LatheGeometry([[0, 0], [0.05, 0], [0.07, 0.02], [0.16, 0.13]].map(([r, z]) => new Vector2(r * u, z * u)), 28)), this.tip);
    const neck = new Mesh(upright(new LatheGeometry([[0.16, 0.13], [0.24, 0.215], [0.24, 0.23], [0, 0.23]].map(([r, z]) => new Vector2(r * u, z * u)), 28)), this.brass);
    const hex = new Mesh(upright(new CylinderGeometry(0.27 * u, 0.27 * u, 0.16 * u, 6)), this.brass);
    hex.position.z = 0.31 * u;
    this.group.add(cone, neck, hex);
    this.metals.push(this.brass, this.tip);
    if (alone) this.addBlock(u);
    this.halo = new Sprite(new SpriteMaterial({ map: blobTexture("255,140,40", 0.9), blending: glowBlend, depthWrite: false, depthTest: false, transparent: true, opacity: 0 }));
    this.halo.scale.setScalar(u * 0.75);
    this.halo.position.z = u * 0.03;
    this.halo.renderOrder = 950;
    this.drip = new Mesh(new SphereGeometry(u * 0.05, 12, 10), new MeshBasicMaterial({ color: "#ffb15c" }));
    this.drip.visible = false;
    this.group.add(this.halo, this.drip);
    this.group.traverse((node) => { if (node instanceof Mesh && node !== this.drip) node.castShadow = true; });
    this.setHeat(this.heat);
  }

  private addBlock(u: number) {
    const steel = new MeshStandardMaterial({ color: "#cfd6ee", roughness: 0.35, metalness: 0.3 });
    const block = new Mesh(upright(new CylinderGeometry(0.31 * u, 0.31 * u, 0.17 * u, 32)), new MeshStandardMaterial({ color: "#5a66ad", roughness: 0.5 }));
    block.position.z = 0.475 * u;
    this.group.add(block);
    for (let i = 0; i < 4; i++) {
      const fin = new Mesh(upright(new CylinderGeometry(0.28 * u, 0.28 * u, 0.045 * u, 32)), steel);
      fin.position.z = (0.63 + i * 0.09) * u;
      this.group.add(fin);
    }
    const core = new Mesh(upright(new CylinderGeometry(0.14 * u, 0.14 * u, 0.5 * u, 20)), steel);
    core.position.z = 0.77 * u;
    this.group.add(core);
  }

  /** The plastic line coming out while it prints. */
  setDrip(on: boolean, color?: string) {
    this.drip.visible = on;
    if (color) this.drip.material.color.set(color).lerp(new Color("#ffc27a"), 0.55);
  }

  setHeat(heat: number) {
    this.heat = Math.min(1, Math.max(0, heat));
    const h = this.heat;
    this.tip.color.copy(COLD).lerp(BRASS, Math.min(1, h * 2.5));
    this.brass.color.copy(COLD).lerp(BRASS, 0.35 + 0.65 * Math.min(1, h * 2));
    this.tip.emissiveIntensity = h * 1.5;
    this.brass.emissiveIntensity = h * h * 0.28;
    this.halo.material.opacity = h * 0.6;
    this.halo.visible = h > 0.02;
  }
}
