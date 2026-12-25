// Plays the beats of a board show (chess and checkers share it): moves that
// play by themselves, then — on a beat with a goal — the child's own turn by
// the real rules. The rules of each game come in as a small adapter.
import { useCallback, useEffect, useState } from "react";
import { tourSfx } from "../../../engine/feedback/tourSfx";
import type { BoardScene } from "../../../content/showBeats";

const FIRST_MS = 900;
const STEP_MS = 1100;
/** Linger on the last picture before the moves play again. */
const HOLD_MS = 2300;
/** Nowhere left to go, goal not reached: back to the start of the beat. */
const STUCK_MS = 1500;

/** How long the moves of a beat take, start to finish. */
export function boardMs(scene: { moves?: unknown[]; enter?: boolean }): number {
  if (scene.enter) return 3400;
  return scene.moves?.length ? FIRST_MS + scene.moves.length * STEP_MS : 0;
}

interface AnyMove { from: number; to: number }
type Keys = Record<number, string>;

/** What a move did, for the effects: something captured on a square, somebody crowned. */
export interface Played<B, P> {
  board: B;
  keys: Keys;
  puff?: { sq: number; piece: P };
  crowned?: boolean;
}

export interface BoardRules<B, M extends AnyMove, G extends string, P> {
  squares: (board: B) => number[];
  play: (board: B, keys: Keys, move: M) => Played<B, P>;
  /** Squares of the pieces the child may move now. */
  mine: (board: B) => number[];
  dests: (board: B, from: number, goal: G, chain: boolean) => number[];
  /** Is the goal reached by this move? (`nth` = his moves in this beat, this one included.) */
  reached: (goal: G, before: B, move: M, after: B, nth: number, times: number) => boolean;
  /** The goal can no longer be reached from here: the beat starts over. */
  lost?: (goal: G, now: { board: B; stars: number[]; nth: number; chain: number | null }) => boolean;
  /** Only the piece that just moved may go on (a chain of jumps). */
  chains?: (before: B, move: M) => boolean;
  sound: (before: B, move: M, after: B) => void;
}

export interface ShowBurst<P> { id: number; sq: number; kind: "puff" | "sparkle" | "crown"; piece?: P }

interface Live<B, P> {
  beat: number;
  /** Bumps on every (re)start so the pieces appear anew instead of sliding home. */
  gen: number;
  /** The beat's first showing: only that one makes sounds. */
  first: number;
  board: B;
  keys: Keys;
  /** Scripted moves played so far. */
  step: number;
  /** His own moves in this beat. */
  nth: number;
  chain: number | null;
  stars: number[];
  bursts: ShowBurst<P>[];
  from: number | null;
  won: boolean;
}

export interface BoardShow<B, P> {
  board: B;
  keys: Keys;
  stars: number[];
  bursts: ShowBurst<P>[];
  /** Where the last move started. */
  from: number | null;
  /** It is his turn right now. */
  turn: boolean;
  won: boolean;
  /** Every scripted move has been played. */
  shown: boolean;
  movable: number[];
  /** Movable pieces that bob until he has made his first move. */
  hints: number[];
  held: number | null;
  dots: number[];
  tap: (sq: number) => void;
  grab: (sq: number) => void;
  drop: (from: number, to: number) => void;
}

export interface BoardShowArgs<B, M extends AnyMove, G extends string, P> {
  rules: BoardRules<B, M, G, P>;
  scene: BoardScene<B, M, G>;
  beat: number;
  still: boolean;
  onDid: () => void;
}

export function useBoardShow<B, M extends AnyMove, G extends string, P>({ rules, scene, beat, still, onDid }: BoardShowArgs<B, M, G, P>): BoardShow<B, P> {
  const moves = scene.moves ?? [];

  const after = (now: Live<B, P>, move: M): Live<B, P> => {
    const played = rules.play(now.board, now.keys, move);
    const bursts = [...now.bursts];
    const add = (burst: Omit<ShowBurst<P>, "id">) => bursts.push({ ...burst, id: now.gen * 100 + bursts.length });
    if (played.puff) add({ ...played.puff, kind: "puff" });
    if (played.crowned) add({ sq: move.to, kind: "crown" });
    if (scene.goal && now.stars.includes(move.to)) add({ sq: move.to, kind: "sparkle" });
    return { ...now, board: played.board, keys: played.keys, bursts, from: move.from };
  };
  const fresh = (gen: number, first = gen): Live<B, P> => {
    const keys: Keys = {};
    rules.squares(scene.board).forEach((sq, i) => { keys[sq] = `g${gen}p${i}`; });
    const bursts: ShowBurst<P>[] = scene.crown === undefined ? [] : [{ id: gen * 100, sq: scene.crown, kind: "crown" }];
    const begin: Live<B, P> = {
      beat, gen, first, board: scene.board, keys, step: 0, nth: 0, chain: null, stars: scene.stars ?? [], bursts, from: null, won: false,
    };
    // Reduced motion: the picture after the moves, at once.
    return still ? { ...moves.reduce(after, begin), step: moves.length } : begin;
  };

  const [live, setLive] = useState(() => fresh(1));
  const [picked, setPicked] = useState<number | null>(null);
  if (live.beat !== beat) {
    setLive(fresh(live.gen + 1));
    setPicked(null);
  }

  const shown = live.step >= moves.length;
  const turn = Boolean(scene.goal) && shown && !live.won;
  const allowed = (from: number): number[] => {
    if (!scene.goal || (live.chain !== null && live.chain !== from)) return [];
    const all = rules.dests(live.board, from, scene.goal, live.chain !== null);
    return scene.only ? all.filter((sq) => scene.only?.includes(sq)) : all;
  };
  const movable = turn ? rules.mine(live.board).filter((sq) => allowed(sq).length > 0) : [];
  let held = picked !== null && movable.includes(picked) ? picked : null;
  if (held === null && movable.length === 1 && !scene.seek) held = movable[0];
  const dots = held === null ? [] : allowed(held);
  const stuck = turn && (movable.length === 0 || Boolean(scene.goal && rules.lost?.(scene.goal, live)));

  // The film: the next scripted move, or the whole beat once more.
  const replays = shown && !scene.goal && !scene.once && moves.length > 0 && !still;
  const { step, gen } = live;
  useEffect(() => {
    let wait = 0;
    let then: (() => void) | null = null;
    if (!shown) {
      wait = step === 0 ? FIRST_MS : STEP_MS;
      then = () => {
        const next = after(live, moves[step]);
        if (gen === live.first) rules.sound(live.board, moves[step], next.board);
        setLive({ ...next, step: step + 1 });
      };
    } else if (replays || stuck) {
      wait = stuck ? STUCK_MS : HOLD_MS;
      then = () => {
        setLive(fresh(gen + 1, live.first));
        setPicked(null);
      };
    }
    if (!then) return undefined;
    const id = window.setTimeout(then, wait);
    return () => window.clearTimeout(id);
    // `live` stands for the whole state of the beat; the helpers only read it and the scene.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, shown, replays, stuck]);

  const go = (from: number, to: number) => {
    const move = { from, to } as M;
    const next = after(live, move);
    rules.sound(live.board, move, next.board);
    const stars = live.stars.filter((sq) => sq !== to);
    if (stars.length < live.stars.length) tourSfx.star((scene.stars?.length ?? 1) - stars.length);
    const nth = live.nth + 1;
    const won = scene.goal === "stars" ? stars.length === 0 : Boolean(scene.goal && rules.reached(scene.goal, live.board, move, next.board, nth, scene.times ?? 1));
    setLive({ ...next, nth, stars, won, chain: rules.chains?.(live.board, move) ? to : null });
    setPicked(to);
    if (won) onDid();
  };

  const pick = useCallback((sq: number) => {
    tourSfx.lift();
    setPicked(sq);
  }, []);
  return {
    board: live.board, keys: live.keys, stars: live.stars, bursts: live.bursts, from: live.from, turn, won: live.won, shown, movable,
    hints: live.nth === 0 && !scene.seek ? movable : [], held, dots,
    tap: (sq) => {
      if (held !== null && dots.includes(sq)) go(held, sq);
      else if (movable.includes(sq)) pick(sq);
    },
    grab: (sq) => { if (movable.includes(sq)) pick(sq); },
    drop: (from, to) => { if (allowed(from).includes(to)) go(from, to); },
  };
}
