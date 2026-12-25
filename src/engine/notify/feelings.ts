// How Pogo feels about not having seen Sam — ONE source for the notifications,
// their pictures (public/notify/) and Pogo on the home screen. Pogo may miss
// him and cry; he never blames him, nothing is ever lost, and one lesson always
// makes Pogo happy again.

export type Feeling =
  | "waiting" // hopeful, looking up at him
  | "teary" // big wet eyes, one tear
  | "crying" // a comic fountain of tears
  | "window" // sitting at the window, looking out for him (after some days: calm, not louder)
  | "joy"; // he came!

export const FEELINGS: readonly Feeling[] = ["waiting", "teary", "crying", "window", "joy"];

/** From this local time (minutes after midnight) on, a day without a lesson feels long. */
export const LATE_FROM_MIN = 17 * 60;

/** `daysAway`: whole days since the last finished lesson (0 = played today, null = never played). */
export function feelingFor(daysAway: number | null, minutes: number): Feeling {
  if (daysAway === null) return "waiting";
  if (daysAway <= 0) return "joy";
  const late = minutes >= LATE_FROM_MIN;
  if (daysAway === 1) return late ? "teary" : "waiting";
  if (daysAway === 2) return late ? "crying" : "teary";
  return daysAway === 3 ? "crying" : "window";
}

/** The picture beside the text, and the wide one an opened notification shows (Android). */
export const noteIcon = (feeling: Feeling) => `notify/pogo-${feeling}.png`;
export const noteScene = (feeling: Feeling) => `notify/scene-${feeling}.png`;
/** White shape on clear: Android's status bar. */
export const NOTE_BADGE = "notify/badge-96.png";
