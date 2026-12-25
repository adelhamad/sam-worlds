// spy-cipher — decode a secret message letter by letter: picture code (1), number
// code (2), code wheel (3), wheel with a clue / two words / backwards (4).
import { pick, randInt, shuffle, type RNG } from "../../rng";
import type { BuildEnv, Mechanic, MechPuzzle } from "../types";
import { ALPHABET, SIGN_IDS, decode, readToken, shiftLetter, turnOf, type KeyEntry, type SpyCipherPayload } from "./code";
import { ALL_WORDS, BACKWARDS, PAIRS, WORDS3, WORDS4, WORDS5 } from "./words";

export type { SpyCipherPayload } from "./code";

/** Letters on the pad (the eighth key takes a letter back). */
export const PAD_SIZE = 7;
const COMMON = [..."AEIOUBCDGHLMNPRST"];

type Body = Omit<SpyCipherPayload, "tour" | "level">;
interface Draft { body: Body; plain: string; prompt: string; hint: string }

const lettersOf = (plain: string): string[] => [...new Set(plain.replace(/ /g, ""))];
const sorted = (letters: readonly string[]): string[] => [...letters].sort((a, b) => a.localeCompare(b, "en"));

/** The needed letters plus decoys: the `likely` ones first (a slip of one step), then common letters. */
function padLetters(rng: RNG, plain: string, likely: readonly string[], pool: readonly string[] = COMMON): string[] {
  const needed = lettersOf(plain);
  const decoys = [...new Set([...shuffle(rng, likely).slice(0, 2), ...shuffle(rng, pool)])].filter((letter) => !needed.includes(letter));
  return sorted([...needed, ...decoys.slice(0, PAD_SIZE - needed.length)]);
}

function signCode(rng: RNG, plain: string, keySize: number, backwards: boolean): Draft {
  const needed = lettersOf(plain);
  const extra = shuffle(rng, COMMON.filter((letter) => !needed.includes(letter))).slice(0, keySize - needed.length);
  const signs = shuffle(rng, SIGN_IDS);
  const keyCard: KeyEntry[] = sorted([...needed, ...extra]).map((letter, i) => ({ sign: signs[i], letter }));
  const tokens = [...plain].map((letter) => keyCard.find((entry) => entry.letter === letter)!.sign as string);
  return {
    plain,
    body: {
      kind: "signs", words: [backwards ? tokens.reverse() : tokens], keyCard,
      letters: padLetters(rng, plain, [], extra), ...(backwards ? { backwards } : {}),
    },
    prompt: backwards ? "This code runs backwards. Start at the end!" : "Read the picture code!",
    hint: backwards ? "The last sign is the first letter. Go right to left." : "Find each sign in the key. Write its letter.",
  };
}

const neighbours = (plain: string): string[] =>
  lettersOf(plain).flatMap((letter) => [shiftLetter(letter, 1), shiftLetter(letter, -1)]);

/** Blank strip windows: letters of the word, never two side by side, never A or Z. */
function blankLetters(rng: RNG, plain: string, count: number): string[] {
  const out: string[] = [];
  for (const letter of shuffle(rng, lettersOf(plain))) {
    const apart = out.every((other) => Math.abs(ALPHABET.indexOf(other) - ALPHABET.indexOf(letter)) > 1);
    if (out.length < count && apart && letter !== "A" && letter !== "Z") out.push(letter);
  }
  return sorted(out);
}

function numberCode(rng: RNG, plain: string, blanks: number): Draft {
  return {
    plain,
    body: {
      kind: "numbers", words: [[...plain].map((letter) => String(ALPHABET.indexOf(letter) + 1))],
      letters: padLetters(rng, plain, neighbours(plain)), blanks: blankLetters(rng, plain, blanks),
    },
    prompt: "Every number is a letter. Crack the code!",
    hint: "A is 1, B is 2. Count on from there.",
  };
}

function wheelCode(rng: RNG, plain: string, turn: number, clueFor?: string): Draft {
  const words = plain.split(" ").map((word) => [...word].map((letter) => shiftLetter(letter, turn)));
  const letters = padLetters(rng, plain, [...neighbours(plain), ...words.flat()]);
  if (!clueFor) {
    return {
      plain, body: { kind: "wheel", words, letters, turn },
      prompt: `Turn the wheel by ${turn}. Read the code!`, hint: "Find the letter outside. Read the letter inside.",
    };
  }
  const clue = { plain: clueFor, code: shiftLetter(clueFor, turn) };
  return {
    plain, body: { kind: "wheel", words, letters, clue },
    prompt: `${clue.plain} is hiding as ${clue.code}. ${words.length > 1 ? "Find two words!" : "Turn the wheel!"}`,
    hint: `Turn until ${clue.plain} is under ${clue.code}. Then read outside to inside.`,
  };
}

function hardCode({ difficulty, easier, rng }: BuildEnv): Draft {
  if (easier) return wheelCode(rng, pick(rng, WORDS4), randInt(rng, 1, 3), "A");
  const kind = randInt(rng, 0, 2);
  if (kind === 0) return signCode(rng, pick(rng, BACKWARDS), 10, true);
  const clueFor = difficulty < 0.6 ? "A" : pick(rng, ["B", "C", "E", "M"]);
  return wheelCode(rng, pick(rng, kind === 1 ? PAIRS : WORDS5), randInt(rng, 2, 5), clueFor);
}

function draftFor(env: BuildEnv): Draft {
  const { level, difficulty, easier, rng } = env;
  const longer = !easier && rng() < 0.2 + difficulty * 0.7;
  if (level <= 1) return signCode(rng, pick(rng, longer ? WORDS4 : WORDS3), longer ? 10 : 8, false);
  if (level === 2) return numberCode(rng, pick(rng, WORDS4), longer ? 1 + Math.round(difficulty) : 0);
  if (level === 3) return wheelCode(rng, pick(rng, longer ? WORDS5 : WORDS4), randInt(rng, 1, 3));
  return hardCode(env);
}

function checkKind(payload: SpyCipherPayload): string[] {
  const out: string[] = [];
  const card = payload.keyCard ?? [];
  if (payload.kind === "signs") {
    if (card.length < 8 || card.length > 10) out.push(`key card has ${card.length} signs`);
    if (new Set(card.map((e) => e.sign)).size !== card.length || new Set(card.map((e) => e.letter)).size !== card.length) out.push("key card repeats itself");
    if (payload.letters.some((letter) => !card.some((entry) => entry.letter === letter))) out.push("pad letter missing from the key card");
  }
  for (const blank of payload.blanks ?? []) {
    if ([1, -1].some((by) => payload.blanks?.includes(shiftLetter(blank, by)))) out.push(`no neighbour to count from for ${blank}`);
  }
  if (payload.kind === "wheel" && (turnOf(payload) < 1 || turnOf(payload) > 5)) out.push(`turn is ${turnOf(payload)}`);
  return out;
}

/** With any other turn of the wheel (or read the other way) the message must not be a word. */
function secondReading(payload: SpyCipherPayload, answer: string): boolean {
  if (payload.kind === "signs") return ALL_WORDS.has([...answer].reverse().join("")) && Boolean(payload.backwards);
  if (payload.kind === "numbers") return false;
  return [...ALPHABET].some((_, turn) => turn !== turnOf(payload) && ALL_WORDS.has(decode({ ...payload, clue: undefined, turn })));
}

function check({ payload, answer }: MechPuzzle<SpyCipherPayload>, level: number): string[] {
  const out = checkKind(payload);
  const plain = decode(payload);
  const count = payload.words.flat().length;
  if (plain !== answer) out.push(`decodes to "${plain}", not "${answer}"`);
  if (!ALL_WORDS.has(plain)) out.push(`"${plain}" is not on the word list`);
  if (secondReading(payload, plain)) out.push(`"${plain}" has a second reading`);
  if (payload.words.flat().some((token) => !payload.letters.includes(readToken(payload, token)))) out.push("a needed letter is not on the pad");
  if (payload.letters.length !== PAD_SIZE || new Set(payload.letters).size !== PAD_SIZE) out.push(`pad has ${payload.letters.length} letters`);
  if (payload.letters.every((letter) => plain.includes(letter))) out.push("no decoy on the pad");
  const [min, max] = [[3, 4], [4, 4], [4, 5], [4, 8]][level - 1];
  if (count < min || count > max) out.push(`${count} letters at level ${level}`);
  if (payload.words.some((word) => word.length > 5)) out.push("a word is too long for the screen");
  return out;
}

export const spyCipher: Mechanic<SpyCipherPayload> = {
  id: "spy-cipher",
  selfSubmit: false,
  build: (env) => {
    const { body, plain, prompt, hint } = draftFor(env);
    return { prompt, hint, payload: { tour: "spy-cipher", level: env.level, ...body }, answer: plain, key: plain };
  },
  check,
};
