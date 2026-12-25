// Films in which the child turns the model: this follows the 3D camera (same
// sums as three/rig.ts), so drawings can stay on the models while it swings,
// and the film knows from which side the child is looking.
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { Look, PrintViewHandle, ViewOptions } from "../../three/api";
import type { Spot } from "../kit/project";
import type { Film } from "../kit/useFilm";

const RAD = Math.PI / 180;
const TALL = (27 * RAD) / 2;
const TOP = 89.6 * RAD;

/** Where the camera stands (radians): round the thing (0 = in front, 90° = right), and up. */
export interface Pose {
  turn: number;
  lift: number;
  /** Distance, as a part of the one that frames everything. */
  near: number;
  /** Height it looks at. */
  aim: number;
}
export type Aim = (point: readonly [number, number, number]) => Spot;

const LOOKS: Record<Look, [number, number, number]> = { hero: [30, 25, 1], front: [0, 6, 1], side: [90, 6, 1], top: [0, 89.6, 1], close: [24, 20, 0.52] };

function poseOf(look: Look, { frame, focus }: ViewOptions): Pose {
  const [turn, lift, near] = LOOKS[look];
  return { turn: turn * RAD, lift: lift * RAD, near, aim: look === "top" ? 0 : focus ?? frame * 0.5 };
}

const camera = ({ turn, lift, near }: Pose, frame: number, w: number, h: number) => {
  const half = Math.min(TALL, Math.atan((Math.tan(TALL) * w) / Math.max(1, h)));
  return { far: (frame / Math.sin(half)) * near, ct: Math.cos(turn), st: Math.sin(turn), cl: Math.cos(lift), sl: Math.sin(lift) };
};

/** 3D spot → pixels, for any place of the camera (sets "plate" and "none"). */
export function aimer(pose: Pose, frame: number, w: number, h: number): Aim {
  const { far, ct, st, cl, sl } = camera(pose, frame, w, h);
  return ([x, y, z]) => {
    const up = z - pose.aim;
    const depth = far - (x * st * cl - y * ct * cl + up * sl);
    const k = h / 2 / (depth * Math.tan(TALL));
    return { x: w / 2 + (x * ct + y * st) * k, y: h / 2 - (-x * st * sl + y * ct * sl + up * cl) * k, k };
  };
}

/** The line of sight through a pixel: t → the spot `t` mm from the camera. */
export function sight(pose: Pose, frame: number, w: number, h: number, px: number, py: number): (t: number) => [number, number, number] {
  const { far, ct, st, cl, sl } = camera(pose, frame, w, h);
  const s = Math.tan(TALL) / (h / 2);
  const [right, up] = [(px - w / 2) * s, (h / 2 - py) * s];
  const way = [right * ct - up * st * sl - st * cl, right * st + up * ct * sl + ct * cl, up * cl - sl];
  const eye = [st * cl * far, -ct * cl * far, sl * far + pose.aim];
  return (t) => [eye[0] + way[0] * t, eye[1] + way[1] * t, eye[2] + way[2] * t];
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const near = (to: number, from: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

interface Swing {
  from: Pose;
  to: Pose;
  ms: number;
  gone: number;
}

export interface Orbit<A> {
  film: Film<A>;
  pose: Pose;
  /** Spread on the element round the stage. */
  hands: Record<"onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel", (e: PointerEvent) => void>;
}

/** `options` must have orbit: true; `free` = the child may turn it now. */
export function useOrbit<A>(film: Film<A>, options: ViewOptions): Orbit<A> {
  const first = useMemo(() => poseOf(options.look ?? "hero", options), [options]);
  const [pose, setPose] = useState(first);
  const cam = useRef({ pose: first, swing: null as Swing | null, vTurn: 0, vLift: 0, finger: -1, x: 0, y: 0, at: 0, raf: 0, last: 0 });
  const { still, onView } = film;

  const put = useCallback((next: Pose) => {
    cam.current.pose = next;
    setPose(next);
  }, []);
  const roll = useCallback(() => {
    const c = cam.current;
    if (c.raf) return;
    c.last = performance.now();
    const frame = (now: number) => {
      c.raf = 0;
      const ms = Math.min(120, Math.max(0, now - c.last));
      c.last = now;
      if (c.swing) {
        const s = c.swing;
        s.gone += ms;
        const t = Math.min(1, s.gone / s.ms);
        const e = easeInOut(t);
        const mix = (a: number, b: number) => a + (b - a) * e;
        put({ turn: s.from.turn + near(s.to.turn, s.from.turn) * e, lift: mix(s.from.lift, s.to.lift), near: mix(s.from.near, s.to.near), aim: mix(s.from.aim, s.to.aim) });
        if (t >= 1) c.swing = null;
      } else if (c.finger === -1) {
        put({ ...c.pose, turn: c.pose.turn + c.vTurn * ms, lift: Math.min(84 * RAD, Math.max(3 * RAD, c.pose.lift + c.vLift * ms)) });
        c.vTurn *= Math.exp(-ms / 260);
        c.vLift *= Math.exp(-ms / 260);
        if (Math.abs(c.vTurn) + Math.abs(c.vLift) < 0.00004) return;
      } else return;
      c.raf = requestAnimationFrame(frame);
    };
    c.raf = requestAnimationFrame(frame);
  }, [put]);
  useEffect(() => {
    const c = cam.current;
    return () => { cancelAnimationFrame(c.raf); c.raf = 0; };
  }, []);

  const watched = useCallback((view: PrintViewHandle) => {
    onView({
      ...view,
      lookAt: (look, ms = 700) => {
        const c = cam.current;
        c.vTurn = 0;
        c.vLift = 0;
        c.swing = null;
        if (still || ms <= 0) put(poseOf(look, options));
        else {
          c.swing = { from: c.pose, to: poseOf(look, options), ms, gone: 0 };
          roll();
        }
        return view.lookAt(look, ms);
      },
    });
  }, [onView, still, options, put, roll]);

  const up = (e: PointerEvent) => {
    const c = cam.current;
    if (e.pointerId !== c.finger) return;
    c.finger = -1;
    if (e.timeStamp - c.at > 90 || still) {
      c.vTurn = 0;
      c.vLift = 0;
    }
    roll();
  };
  const hands: Orbit<A>["hands"] = {
    onPointerDown: (e) => {
      const c = cam.current;
      if (!(e.target instanceof HTMLCanvasElement) || c.finger !== -1 || !e.isPrimary) return;
      Object.assign(c, { finger: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, vTurn: 0, vLift: 0, swing: null });
    },
    onPointerMove: (e) => {
      const c = cam.current;
      if (e.pointerId !== c.finger || !(e.target instanceof HTMLCanvasElement)) return;
      const size = Math.max(120, Math.min(e.target.clientWidth, e.target.clientHeight));
      const [turn, lift] = [(-(e.clientX - c.x) / size) * 3.6, ((e.clientY - c.y) / size) * 2.4];
      const gap = Math.max(8, e.timeStamp - c.at);
      c.vTurn = c.vTurn * 0.4 + (turn / gap) * 0.6;
      c.vLift = c.vLift * 0.4 + (lift / gap) * 0.6;
      Object.assign(c, { x: e.clientX, y: e.clientY, at: e.timeStamp });
      put({ ...c.pose, turn: c.pose.turn + turn, lift: Math.min(Math.max(3 * RAD, c.pose.lift + lift), Math.max(84 * RAD, Math.min(c.pose.lift, TOP))) });
    },
    onPointerUp: up,
    onPointerCancel: up,
  };
  return { film: useMemo(() => ({ ...film, onView: watched }), [film, watched]), pose, hands };
}

/** How far (degrees) the camera stands from looking straight at the front / side. */
export const degreesFrom = (pose: Pose, look: "front" | "side"): number => Math.abs(near(LOOKS[look][0] * RAD, pose.turn)) / RAD;
export const degrees = (radians: number): number => radians / RAD;
