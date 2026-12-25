// Crack the safe: codes without repeated digits, clues about them, and which
// codes fit a set of clues. Used by the builder, the audit and the widget.

/** hit = right digit, right place · near = right digit, other place · none = not in the code. */
export type SafeMark = "hit" | "near" | "none";

export interface SafeTry {
  digits: number[];
  marks: SafeMark[];
}

export type SafeFact =
  | { kind: "even" | "odd"; pos: number }
  | { kind: "sum"; total: number }
  /** The digit at `a` is bigger than the one at `b`. */
  | { kind: "bigger"; a: number; b: number };

export interface SafeClues {
  dials: number;
  /** The digits on every dial, rising. */
  digits: number[];
  tries: SafeTry[];
  facts: SafeFact[];
}

/** The one answer format: "3-1-4". */
export const safeAnswer = (code: number[]): string => code.join("-");

export const hasRepeat = (code: number[]): boolean => new Set(code).size < code.length;

export function marksFor(digits: number[], code: number[]): SafeMark[] {
  return digits.map((digit, i) => {
    if (code[i] === digit) return "hit";
    return code.includes(digit) ? "near" : "none";
  });
}

export function allCodes(digits: number[], dials: number): number[][] {
  if (dials === 0) return [[]];
  return allCodes(digits, dials - 1).flatMap((head) => digits.filter((digit) => !head.includes(digit)).map((digit) => [...head, digit]));
}

export const fitsTry = (code: number[], item: SafeTry): boolean => marksFor(item.digits, code).every((mark, i) => mark === item.marks[i]);

export function fitsFact(code: number[], fact: SafeFact): boolean {
  switch (fact.kind) {
    case "even": return code[fact.pos] % 2 === 0;
    case "odd": return code[fact.pos] % 2 === 1;
    case "sum": return code.reduce((sum, digit) => sum + digit, 0) === fact.total;
    case "bigger": return code[fact.a] > code[fact.b];
  }
}

/** Every code that agrees with all the clues (`codes`: the list to look through, when it is known). */
export function solutions({ dials, digits, tries, facts }: SafeClues, codes = allCodes(digits, dials)): number[][] {
  return codes.filter((code) => tries.every((item) => fitsTry(code, item)) && facts.every((fact) => fitsFact(code, fact)));
}

const without = <T,>(list: T[], index: number) => list.filter((_, i) => i !== index);

/** The same clues with one left out, for every clue (tries first). */
export function oneLess(clues: SafeClues): SafeClues[] {
  return [
    ...clues.tries.map((_, i) => ({ ...clues, tries: without(clues.tries, i) })),
    ...clues.facts.map((_, i) => ({ ...clues, facts: without(clues.facts, i) })),
  ];
}
