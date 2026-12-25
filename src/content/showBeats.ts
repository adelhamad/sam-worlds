// Lesson shows as DATA: the words of a beat live in strings/, what happens on
// the stage lives in the course's intros.ts, and `beatsOf` puts the two
// together. Played by modules/tour/show/ShowPlayer.tsx.
import type { ShowBeat } from "../modules/tour/show/types";

/** What Pogo says in one beat (≤ 14 simple words), and what the child does (≤ 7 words). */
export type Tell = Pick<ShowBeat, "say" | "ask">;

/** What the stage does in one beat. */
export type SceneBeat<S> = S & Pick<ShowBeat, "id" | "mood" | "ms">;

export type ShowScene<S> = SceneBeat<S> & Tell;

/** Words + scenes, one to one. A missing half is an authoring slip: say so at once. */
export function beatsOf<S>(show: string, tells: readonly Tell[], scenes: SceneBeat<S>[]): ShowScene<S>[] {
  if (tells.length !== scenes.length) throw new Error(`show ${show}: ${tells.length} lines for ${scenes.length} scenes`);
  return scenes.map((scene, i) => ({ ...scene, ...tells[i] }));
}

/** Nobody should have to wait longer than this before NEXT, however long the stage plays. */
const PACE_MAX_MS = 7000;

/** Beats that last (at least) as long as their stage plays, so NEXT never cuts the picture short. */
export function paced<S extends ShowBeat>(beats: S[], plays: (beat: S) => number): S[] {
  return beats.map((beat) => ({ ...beat, ms: beat.ms ?? Math.min(PACE_MAX_MS, plays(beat)) }));
}

/** One beat on a game board (chess, checkers): a position, moves that play by themselves, and maybe his turn. */
export interface BoardScene<B, M extends { from: number; to: number }, Goal extends string> {
  board: B;
  /** Played one after the other, then all over again ("once": the last picture stays). */
  moves?: M[];
  once?: boolean;
  /** After the moves it is his turn; the beat's ask is done when this is reached. */
  goal?: Goal;
  /** Goal "move": how many moves. */
  times?: number;
  /** Goal "stars": squares to land on. Without a goal they are only shown. */
  stars?: number[];
  /** He has to find the piece that can go: no bobbing hints. */
  seek?: boolean;
  /** The only squares he may move to (default: every legal one). */
  only?: number[];
  /** Squares washed in the goal colour. */
  glow?: number[];
  /** Squares with a "not here" cross. */
  no?: number[];
  /** The pieces make an entrance: they fall from the sky, land with a bounce and keep hopping. */
  enter?: boolean;
  /** A crowning burst on this square as the picture appears. */
  crown?: number;
}
