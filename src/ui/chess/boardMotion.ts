// How a piece moves on a board once its square changes — shared by the chess
// and the checkers board. The wrapper travels along a path of squares while the
// art on top lifts, leans, hops and lands with a squash; dust and a faint trail
// go into the effects layer. Web Animations API, so nothing re-renders;
// skipped entirely under reduced motion.
//
// Expected markup: [data-piece][data-at] > .bfx-shadow + .bfx-art > .bfx-body,
// and an empty .bfx-layer inside the field. One-shot bursts carry .bfx-burst.
import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { dust, fidget, hopFrames, hopShadow, NOT_THERE, reducedMotion, SET_DOWN, slideFrames, streak } from "./boardFx";

const SETTLE_MS = 230; // the squash after arriving
const HAND_MS = 300;
const HAND_LANDS_MS = 110;
const FIDGET_MS = 4600; // now and then ONE resting piece shuffles or blinks

export interface Placed {
  key: string;
  sq: number;
  /** What it is (piece type / kind): a change means it was crowned. */
  form: string;
}

/** How one move is travelled. */
export interface MovePlan {
  /** Squares in order, start and end included (a knight turns a corner). */
  path: number[];
  ms: number;
  hop: boolean;
  /** Kicks up dust at take-off too. */
  hoof?: boolean;
}

export interface BoardMotion {
  /** Ref for the board's field (the element holding squares and pieces). */
  field: RefObject<HTMLDivElement>;
  /** Call right before reporting a drop: the next move is set down, not slid. */
  setDown: () => void;
}

interface Parts {
  wrap: HTMLElement;
  art: Element;
  body: Element | null;
  shadow: Element | null;
  layer: HTMLElement;
}

function partsOf(field: HTMLElement | null, key: string): Parts | null {
  const wrap = field?.querySelector<HTMLElement>(`[data-piece="${key}"]`);
  const art = wrap?.querySelector(".bfx-art");
  const layer = field?.querySelector<HTMLElement>(".bfx-layer");
  if (!wrap || !art?.animate || !layer) return null;
  return { wrap, art, layer, body: wrap.querySelector(".bfx-body"), shadow: wrap.querySelector(".bfx-shadow") };
}

function travel(wrap: HTMLElement, path: number[], size: number, ms: number): void {
  const at = (sq: number) => `translate(${(sq % size) * 100}%, ${Math.floor(sq / size) * 100}%)`;
  const legs = path.slice(1).map((sq, i) => Math.hypot((sq % size) - (path[i] % size), Math.floor(sq / size) - Math.floor(path[i] / size)));
  const whole = legs.reduce((sum, leg) => sum + leg, 0) || 1;
  let gone = 0;
  const frames: Keyframe[] = [{ transform: at(path[0]), offset: 0 }];
  legs.forEach((leg, i) => {
    gone += leg;
    frames.push({ transform: at(path[i + 1]), offset: Math.min(1, gone / whole) });
  });
  wrap.animate(frames, { duration: ms, easing: path.length > 2 ? "linear" : "cubic-bezier(0.4, 0, 0.25, 1)" });
}

/** The crown drops in (a king checker wears it), or the new piece grows out of the light. */
function crownIn({ art, body }: Parts, arrive: number): void {
  const crown = art.querySelector("[data-crown]");
  if (crown) {
    crown.animate([
      { transform: "translateY(-150px) rotate(-24deg)", opacity: 0, offset: 0 },
      { transform: "translateY(-110px) rotate(-18deg)", opacity: 1, offset: 0.2 },
      { transform: "translateY(5px) rotate(0deg)", opacity: 1, offset: 0.6, easing: "ease-out" },
      { transform: "translateY(-16px) rotate(7deg)", opacity: 1, offset: 0.76, easing: "ease-in" },
      { transform: "translateY(0) rotate(0deg)", opacity: 1, offset: 1 },
    ], { duration: 640, delay: arrive, fill: "backwards", easing: "ease-in" });
    body?.animate([
      { transform: "scale(1)" }, { transform: "scale(1.12, 0.84)" }, { transform: "scale(0.96, 1.06)" }, { transform: "scale(1)" },
    ], { duration: 300, delay: arrive + 370 });
    return;
  }
  body?.animate([
    { transform: "scale(0.7) rotate(0deg)" },
    { transform: "scale(1.32) rotate(-7deg)", offset: 0.4 },
    { transform: "scale(0.95) rotate(3deg)", offset: 0.72 },
    { transform: "scale(1) rotate(0deg)" },
  ], { duration: 560, delay: arrive, fill: "backwards", easing: "ease-out" });
}

/** Keep a moving piece above everything it passes, until its LAST move is over (jumps can chain fast). */
function raise(wrap: HTMLElement, anim: Animation): void {
  const turn = String(Number(wrap.dataset.turn ?? 0) + 1);
  wrap.dataset.turn = turn;
  wrap.style.zIndex = "5";
  anim.onfinish = () => {
    if (wrap.dataset.turn === turn) wrap.style.zIndex = "";
  };
}

/** Plays one move; returns when (ms from now) the piece touches down. */
function playMove(parts: Parts, plan: MovePlan, size: number, byHand: boolean): number {
  const { wrap, art, shadow, layer } = parts;
  const from = plan.path[0];
  const to = plan.path[plan.path.length - 1];
  if (byHand) {
    raise(wrap, art.animate(SET_DOWN, { duration: HAND_MS, easing: "ease-out" }));
    dust(layer, size, to, HAND_LANDS_MS);
    return HAND_LANDS_MS;
  }
  const total = plan.ms + SETTLE_MS;
  const lean = Math.sign((to % size) - (from % size)) * (plan.hop ? 9 : 6);
  travel(wrap, plan.path, size, plan.ms);
  const frames = plan.hop ? hopFrames(plan.ms, total, lean) : slideFrames(plan.ms, total, lean);
  raise(wrap, art.animate(frames, { duration: total }));
  if (plan.hop) shadow?.animate(hopShadow(plan.ms, total), { duration: total });
  else streak(layer, size, from, to, plan.ms);
  if (plan.hoof) dust(layer, size, from, 0, 4);
  dust(layer, size, to, plan.ms, plan.hoof ? 8 : 6);
  return plan.ms;
}

/** Bursts wait for the piece that causes them: each new one learns when it lands. */
function timeBursts(field: HTMLElement | null, arrive: number): void {
  field?.querySelectorAll<HTMLElement>(".bfx-burst:not([data-timed])").forEach((burst) => {
    burst.dataset.timed = "";
    burst.style.setProperty("--wait", `${Math.round(arrive)}ms`);
  });
}

/** `plan` describes how a piece gets from `was` to `now`; `forms` = everything that moved with it. */
export function useBoardMotion(
  placed: Placed[], size: number, wobble: { sq: number; n: number } | null, plan: (was: Placed, now: Placed, forms: string[]) => MovePlan,
): BoardMotion {
  const field = useRef<HTMLDivElement>(null);
  const carried = useRef(false);
  const last = useRef(new Map<string, Placed>());
  const lastWobble = useRef(wobble?.n);

  useLayoutEffect(() => {
    const before = last.current;
    const byHand = carried.current;
    carried.current = false;
    last.current = new Map(placed.map((one) => [one.key, one]));
    if (reducedMotion()) return;
    const moved = placed.flatMap((now) => {
      const was = before.get(now.key);
      return was && was.sq !== now.sq ? [{ was, now }] : [];
    });
    let arrive = 0;
    moved.forEach(({ was, now }, i) => {
      const parts = partsOf(field.current, now.key);
      if (!parts) return;
      // Only the first piece was carried (a castling rook still hops by itself).
      const hand = byHand && (moved.length === 1 || now.form !== "R");
      const lands = playMove(parts, plan(was, now, moved.map((one) => one.now.form)), size, hand);
      if (was.form !== now.form) crownIn(parts, lands);
      arrive = i === 0 ? lands : Math.max(arrive, lands);
    });
    if (moved.length > 0) timeBursts(field.current, arrive);
  });

  useLayoutEffect(() => {
    if (!wobble || wobble.n === lastWobble.current) return;
    lastWobble.current = wobble.n;
    const art = field.current?.querySelector(`[data-at="${wobble.sq}"] .bfx-art`);
    if (art?.animate && !reducedMotion()) art.animate(NOT_THERE, { duration: 300, easing: "ease-out" });
  }, [wobble]);

  useEffect(() => {
    if (reducedMotion()) return;
    const id = window.setInterval(() => {
      const calm = field.current?.querySelectorAll(".bfx-calm") ?? [];
      if (document.hidden || calm.length === 0) return;
      fidget(calm[Math.floor(Math.random() * calm.length)]);
    }, FIDGET_MS);
    return () => window.clearInterval(id);
  }, []);

  const setDown = useCallback(() => {
    carried.current = true;
  }, []);
  return { field, setDown };
}
