// The print bed: a dark, speckled sheet on a warm metal slab.
import { ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Shape, ShapeGeometry } from "three";
import { plateTexture } from "./textures";

function rounded(w: number, d: number, r: number): Shape {
  const [x, y] = [w / 2, d / 2];
  const shape = new Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

export interface PlateParts {
  group: Group;
  sheet: MeshStandardMaterial;
  slab: MeshStandardMaterial;
}

/** `width` in mm; its top is z = 0. */
export function buildPlate(width: number): PlateParts {
  const group = new Group();
  const thick = width * 0.035;
  const corner = width * 0.06;
  const sheet = new MeshStandardMaterial({ map: plateTexture(width), roughness: 0.78, metalness: 0.05 });
  const top = new ShapeGeometry(rounded(width, width, corner), 8);
  const uv = top.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / width + 0.5, uv.getY(i) / width + 0.5);
  const face = new Mesh(top, sheet);
  face.receiveShadow = true;
  const slab = new MeshStandardMaterial({ color: "#59639a", roughness: 0.4, metalness: 0.35 });
  const body = new Mesh(new ExtrudeGeometry(rounded(width - 0.6, width - 0.6, corner), {
    depth: thick, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 2, curveSegments: 8,
  }), slab);
  body.position.z = -thick - 0.34;
  // The little tab in front to pull the bendy sheet off by.
  const tab = new Mesh(new ExtrudeGeometry(rounded(width * 0.26, width * 0.12, width * 0.03), { depth: thick * 0.5, bevelEnabled: false }), slab);
  tab.position.set(0, -width / 2, -thick * 0.62);
  group.add(face, body, tab);
  return { group, sheet, slab };
}
