// A "show" — the interactive film a lesson opens with, in every course. The
// shell (ShowPlayer) owns the rhythm: Pogo says a line (spoken + caption), the
// stage acts it out, and some beats ASK the child to do something before the
// film goes on. It cannot be tapped away: NEXT fills up while the line is said,
// an `ask` beat waits for the child, and leaving the first showing takes a long
// press. Whatever happens, the show stays findable (path, lesson bar, shelf).
import type { ReactNode } from "react";
import type { PogoMood } from "../../../ui/tour/Pogo";

export interface ShowBeat {
  id: string;
  /** Pogo's line (≤ 14 simple words). Spoken when sound is on; always in his bubble. */
  say: string;
  mood?: PogoMood;
  /** What the child must do on the stage before the show goes on (≤ 7 words, e.g. "Tap the hot nozzle!"). */
  ask?: string;
  /** Shortest time on this beat, ms. Default: from the length of `say`. */
  ms?: number;
}

export interface ShowStageProps {
  /** Index of the beat on stage, and its id. */
  beat: number;
  beatId: string;
  /** Call when the child has done what the beat asks (ignored on beats without an ask). */
  onDid: () => void;
  /** The present beat's ask is done (true on beats without one). */
  did: boolean;
  /** Reduced motion: show end states. */
  still: boolean;
}

export type ShowEnd = "seen" | "skipped";

export interface ShowPlayerProps {
  /** Title on the opening card (≤ 5 words). */
  title: string;
  beats: ShowBeat[];
  /** Draws the stage. One element for the whole show, so a 3D scene survives from beat to beat. */
  stage: (props: ShowStageProps) => ReactNode;
  /** The child has watched it to the end before: NEXT is ready at once and Skip is a plain tap. */
  again: boolean;
  /** Label of the last button: "Let's play!" before a lesson, "Done" on a replay. */
  endLabel?: string;
  onEnd: (how: ShowEnd) => void;
  testId?: string;
}

/** Every lesson opening gets exactly these. */
export interface OpeningProps {
  again: boolean;
  endLabel?: string;
  onEnd: (how: ShowEnd) => void;
}
