import { type Material, type Object3D, Texture } from "three";

function freeMaterial(material: Material) {
  for (const value of Object.values(material)) if (value instanceof Texture) value.dispose();
  material.dispose();
}

/** Frees everything the graphics chip holds for this branch and takes it out of the scene. */
export function freeTree(root: Object3D) {
  root.traverse((node) => {
    const thing = node as Object3D & { geometry?: { dispose: () => void }; material?: Material | Material[] };
    thing.geometry?.dispose();
    if (Array.isArray(thing.material)) thing.material.forEach(freeMaterial);
    else if (thing.material) freeMaterial(thing.material);
    (node as { dispose?: () => void }).dispose?.();
  });
  root.removeFromParent();
}
