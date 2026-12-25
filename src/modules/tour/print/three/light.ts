// Warm key light with a soft shadow, cool light from behind for a clear rim,
// and a tiny made-up studio for the plastic to mirror.
import {
  BackSide, BoxGeometry, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, PMREMGenerator, Scene, type Texture,
  type WebGLRenderer, type WebGLRenderTarget,
} from "three";
import { freeTree } from "./dispose";

/** Soft boxes around the thing; only seen as reflections. */
function studio(): Scene {
  const scene = new Scene();
  const room = new Mesh(new BoxGeometry(20, 20, 20), new MeshBasicMaterial({ color: "#46507e", side: BackSide }));
  scene.add(room);
  const lamp = (color: string, power: number, at: [number, number, number], size: [number, number, number]) => {
    const mesh = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    mesh.position.set(...at);
    scene.add(mesh);
  };
  // This room has y up (three's own way for reflections); the scene turns it.
  lamp("#fff1dc", 9, [-4, 8.5, 4], [7, 0.4, 5]);
  lamp("#ffe0b8", 5, [-9, 3, 3], [0.4, 5, 5]);
  lamp("#ccd8ff", 5, [8, 4, -7], [3, 7, 0.4]);
  lamp("#2a3160", 1, [0, -9, 0], [18, 0.4, 18]);
  return scene;
}

export function mirrorRoom(renderer: WebGLRenderer): WebGLRenderTarget {
  const maker = new PMREMGenerator(renderer);
  const scene = studio();
  const target = maker.fromScene(scene, 0.05, 0.1, 100);
  freeTree(scene);
  maker.dispose();
  return target;
}

export function lights(frame: number, middle: number, environment: Texture | null, scene: Scene): Group {
  scene.environment = environment;
  scene.environmentIntensity = 0.75;
  scene.environmentRotation.set(Math.PI / 2, 0, 0);
  const group = new Group();
  const key = new DirectionalLight("#fff0da", 2.3);
  key.position.set(-0.95 * frame, -1.6 * frame, middle + 1.95 * frame);
  key.target.position.set(0, 0, middle);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  const reach = frame * 1.35;
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: frame * 0.3, far: frame * 5 });
  key.shadow.radius = 5;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = frame * 0.006;
  key.shadow.intensity = 0.8;
  const rim = new DirectionalLight("#cdd6ff", 1.35);
  rim.position.set(1.4 * frame, 1.7 * frame, middle + 0.8 * frame);
  rim.target.position.set(0, 0, middle);
  group.add(key, key.target, rim, rim.target, new HemisphereLight("#dfe6ff", "#3a3560", 0.75));
  return group;
}
