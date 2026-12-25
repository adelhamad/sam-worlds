// The camera on its arm: fixed looks, turning by finger with a little swing
// afterwards, and never below the plate.
import { PerspectiveCamera, Vector3 } from "three";
import type { Look } from "./api";
import { easeInOut, type Motion } from "./tween";

interface Pose {
  /** Round the thing: 0 = from the front, 90 degrees = from the right. */
  turn: number;
  /** Up from the plate. */
  lift: number;
  /** Distance, as a part of the one that frames everything. */
  near: number;
}

const deg = Math.PI / 180;
const LOOKS: Record<Look, Pose> = {
  hero: { turn: 30 * deg, lift: 25 * deg, near: 1 },
  front: { turn: 0, lift: 6 * deg, near: 1 },
  side: { turn: 90 * deg, lift: 6 * deg, near: 1 },
  top: { turn: 0, lift: 89.6 * deg, near: 1 },
  close: { turn: 24 * deg, lift: 20 * deg, near: 0.52 },
};
const PRINTER_LOOKS: Partial<Record<Look, Pose>> = {
  hero: { turn: 27 * deg, lift: 17 * deg, near: 1.08 },
  front: { turn: 0, lift: 6 * deg, near: 1.12 },
  side: { turn: 90 * deg, lift: 6 * deg, near: 1.12 },
  close: { turn: 16 * deg, lift: 9 * deg, near: 0.5 },
};
const LOWEST = 3 * deg;
const HIGHEST = 84 * deg;
const VIEW = 27;

export class Rig {
  readonly camera = new PerspectiveCamera(VIEW, 1, 1, 1000);
  private turn = 0;
  private lift = 0;
  private near = 1;
  private readonly target = new Vector3();
  private readonly eye = new Vector3();
  private vTurn = 0;
  private vLift = 0;
  private held = false;
  spin = false;

  constructor(private frame: number, private focus: (look: Look) => Vector3, private printer: boolean, look: Look) {
    this.camera.up.set(0, 0, 1);
    this.set(look);
  }

  private pose(look: Look): Pose {
    return (this.printer ? PRINTER_LOOKS[look] : undefined) ?? LOOKS[look];
  }

  private set(look: Look) {
    const pose = this.pose(look);
    this.turn = pose.turn;
    this.lift = pose.lift;
    this.near = pose.near;
    this.target.copy(this.focus(look));
    this.place();
  }

  /** Where the camera stands: 0 = in front, turning to the right. */
  get around(): number {
    return this.turn;
  }

  get moving(): boolean {
    return this.held || this.spin || Math.abs(this.vTurn) + Math.abs(this.vLift) > 0.00004;
  }

  resize(aspect: number) {
    this.camera.aspect = aspect;
    this.place();
    this.camera.updateProjectionMatrix();
  }

  place() {
    const tall = (VIEW * deg) / 2;
    const half = Math.min(tall, Math.atan(Math.tan(tall) * this.camera.aspect));
    const far = (this.frame / Math.sin(half)) * this.near;
    const flat = Math.cos(this.lift);
    this.eye.set(Math.sin(this.turn) * flat, -Math.cos(this.turn) * flat, Math.sin(this.lift)).multiplyScalar(far);
    this.camera.position.copy(this.target).add(this.eye);
    this.camera.lookAt(this.target);
    this.camera.near = Math.max(0.5, far - this.frame * 3.2);
    this.camera.far = far + this.frame * 5;
    this.camera.updateProjectionMatrix();
  }

  lookAt(look: Look, ms: number, motion: Motion): Promise<void> {
    const to = this.pose(look);
    const [turn, lift, near] = [this.turn, this.lift, this.near];
    const from = this.target.clone();
    const target = this.focus(look);
    // The short way round.
    const swing = Math.atan2(Math.sin(to.turn - turn), Math.cos(to.turn - turn));
    this.vTurn = 0;
    this.vLift = 0;
    return motion.run("camera", ms, (t) => {
      this.turn = turn + swing * t;
      this.lift = lift + (to.lift - lift) * t;
      this.near = near + (to.near - near) * t;
      this.target.lerpVectors(from, target, t);
      this.place();
    }, easeInOut);
  }

  grab() {
    this.held = true;
    this.spin = false;
    this.vTurn = 0;
    this.vLift = 0;
  }

  /** Finger moved: parts of the view's size. `ms` since the last move. */
  drag(dx: number, dy: number, ms: number) {
    const [turn, lift] = [-dx * 3.6, dy * 2.4];
    this.turn += turn;
    this.lift = Math.min(Math.max(LOWEST, this.lift + lift), Math.max(HIGHEST, Math.min(this.lift, LOOKS.top.lift)));
    const keep = 0.6;
    this.vTurn = this.vTurn * (1 - keep) + (turn / Math.max(8, ms)) * keep;
    this.vLift = this.vLift * (1 - keep) + (lift / Math.max(8, ms)) * keep;
    this.place();
  }

  release(idleMs: number, still: boolean) {
    this.held = false;
    if (idleMs > 90 || still) {
      this.vTurn = 0;
      this.vLift = 0;
    }
  }

  tick(ms: number) {
    if (this.spin && !this.held) {
      this.turn += ms * 0.00042;
      this.place();
      return;
    }
    if (this.held || !this.moving) return;
    this.turn += this.vTurn * ms;
    this.lift = Math.min(HIGHEST, Math.max(LOWEST, this.lift + this.vLift * ms));
    const slow = Math.exp(-ms / 260);
    this.vTurn *= slow;
    this.vLift *= slow;
    this.place();
  }
}

/** Drag on the canvas turns the model. Returns the clean-up. */
export function listenToDrag(canvas: HTMLCanvasElement, rig: Rig, still: boolean, grabbed: () => void, wake: () => void): () => void {
  let finger = -1;
  let last = { x: 0, y: 0, at: 0 };
  const down = (e: PointerEvent) => {
    if (finger !== -1 || !e.isPrimary) return;
    finger = e.pointerId;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // The finger is already gone: the drag simply ends with the next up.
    }
    last = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    grabbed();
    rig.grab();
    wake();
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== finger) return;
    const size = Math.max(120, Math.min(canvas.clientWidth, canvas.clientHeight));
    rig.drag((e.clientX - last.x) / size, (e.clientY - last.y) / size, e.timeStamp - last.at);
    last = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    wake();
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== finger) return;
    finger = -1;
    rig.release(e.timeStamp - last.at, still);
    wake();
  };
  const events: Array<[string, (e: PointerEvent) => void]> = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["lostpointercapture", up]];
  for (const [name, fn] of events) canvas.addEventListener(name, fn as EventListener);
  return () => {
    for (const [name, fn] of events) canvas.removeEventListener(name, fn as EventListener);
  };
}
