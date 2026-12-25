// The codes themselves, shared by the generator, the audit and the widget.
import type { MechBase } from "../types";

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** The drawn agent signs of the picture code. */
export const SIGN_IDS = ["eye", "key", "hat", "lens", "moon", "star", "bolt", "drop", "gem", "flag", "wave", "print"] as const;
export type SignId = (typeof SIGN_IDS)[number];

export interface KeyEntry {
  sign: SignId;
  letter: string;
}

/** "`plain` is hiding as `code`": on the wheel, `plain` (inside) belongs under `code` (outside). */
export interface TurnClue {
  plain: string;
  code: string;
}

export interface SpyCipherPayload extends MechBase {
  tour: "spy-cipher";
  kind: "signs" | "numbers" | "wheel";
  /** The message, word by word, as it is shown: sign ids, numbers ("3") or letters. */
  words: string[][];
  /** The letter pad, in ABC order. */
  letters: string[];
  /** Picture code: the key card. */
  keyCard?: KeyEntry[];
  /** Picture code: the message is read from its last sign to its first. */
  backwards?: boolean;
  /** Number code: letters left blank on the strip (their neighbours are always there). */
  blanks?: string[];
  /** Code wheel: turn the inner ring by this many clicks … */
  turn?: number;
  /** … or work the turn out from this clue. */
  clue?: TurnClue;
}

const at = (index: number) => ALPHABET[((index % 26) + 26) % 26];

/** The letter `by` places further on in the alphabet (Z goes on to A). */
export const shiftLetter = (letter: string, by: number): string => at(ALPHABET.indexOf(letter) + by);

/** How far the inner ring has to turn. */
export function turnOf(payload: Pick<SpyCipherPayload, "turn" | "clue">): number {
  if (!payload.clue) return payload.turn ?? 0;
  return (ALPHABET.indexOf(payload.clue.code) - ALPHABET.indexOf(payload.clue.plain) + 26) % 26;
}

/** One coded token to its letter, using only what the payload shows ("" = cannot be read). */
export function readToken(payload: SpyCipherPayload, token: string): string {
  if (payload.kind === "signs") return payload.keyCard?.find((entry) => entry.sign === token)?.letter ?? "";
  if (payload.kind === "numbers") return ALPHABET[Number(token) - 1] ?? "";
  return shiftLetter(token, -turnOf(payload));
}

/** The whole message in plain words. */
export function decode(payload: SpyCipherPayload): string {
  const plain = payload.words.map((word) => word.map((token) => readToken(payload, token)));
  const ordered = payload.backwards ? plain.map((word) => [...word].reverse()).reverse() : plain;
  return ordered.map((word) => word.join("")).join(" ");
}

/** Lengths of the words the child writes, in writing order. */
export function slotLengths(payload: SpyCipherPayload): number[] {
  const lengths = payload.words.map((word) => word.length);
  return payload.backwards ? lengths.reverse() : lengths;
}

/** Index of each word's first letter in the whole message. */
export const wordStarts = (lengths: readonly number[]): number[] =>
  lengths.map((_, w) => lengths.slice(0, w).reduce((sum, length) => sum + length, 0));

export type Slots = readonly (string | null)[];

/** Serialise the written letters; null until every slot has one. */
export function cipherAnswer(lengths: readonly number[], slots: Slots): string | null {
  if (slots.some((letter) => !letter)) return null;
  const starts = wordStarts(lengths);
  return lengths.map((length, w) => slots.slice(starts[w], starts[w] + length).join("")).join(" ");
}

export interface Writing {
  slots: Slots;
  /** Where the next letter goes (-1 = everything is filled). */
  cursor: number;
}

export const startWriting = (count: number): Writing => ({ slots: Array<string | null>(count).fill(null), cursor: 0 });

function nextEmpty(slots: Slots, from: number): number {
  const later = slots.findIndex((letter, i) => i >= from && !letter);
  return later >= 0 ? later : slots.findIndex((letter) => !letter);
}

export function writeLetter({ slots, cursor }: Writing, letter: string): Writing {
  if (cursor < 0) return { slots, cursor };
  const next = slots.map((old, i) => (i === cursor ? letter : old));
  return { slots: next, cursor: nextEmpty(next, cursor + 1) };
}

/** Empty one slot and write there next. */
export function clearSlot({ slots }: Writing, index: number): Writing {
  return { slots: slots.map((old, i) => (i === index ? null : old)), cursor: index };
}

/** Backspace: the nearest letter before the cursor (or the last one there is). */
export function eraseLetter(writing: Writing): Writing {
  const { slots, cursor } = writing;
  const filled = slots.flatMap((letter, i) => (letter ? [i] : []));
  if (filled.length === 0) return writing;
  const before = filled.filter((i) => cursor < 0 || i < cursor);
  return clearSlot(writing, before.at(-1) ?? filled[filled.length - 1]);
}
