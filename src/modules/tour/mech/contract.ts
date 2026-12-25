// Props of a mechanic's three components (see engine/mech/types.ts).
import type { MechBase } from "../../../engine/mech/types";
import type { ExerciseProps, TeachProps } from "../exercises/contract";

/**
 * The puzzle itself. `onDraft(value | null)` whenever the child's work changes
 * (CHECK lights up when non-null) — or, for a `selfSubmit` mechanic, one
 * `onSubmit(value)` when the attempt is over (after its closing animation).
 * Ignore every tap while `disabled`. Keyed by question id: always starts clean.
 */
export type MechExerciseProps<P extends MechBase> = ExerciseProps & { payload: P };

/** The solved puzzle, small, on the "Almost — look at this." sheet: teach the idea, max ~200 px high. */
export type MechTeachProps<P extends MechBase> = TeachProps & { payload: P };

/** The opening demo: loops by itself, lets the child try; call `onPlay` when they do something. */
export interface MechDemoProps {
  level: number;
  onPlay: () => void;
}
