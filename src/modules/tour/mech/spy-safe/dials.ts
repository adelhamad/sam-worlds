// The positions of a row of dials, counted in clicks from the first digit.
import { spySfx } from "../../../../engine/feedback/spySfx";

export const digitAt = (digits: number[], turns: number): number => digits[((turns % digits.length) + digits.length) % digits.length];

export const codeAt = (digits: number[], turns: number[]): number[] => turns.map((clicks) => digitAt(digits, clicks));

/** One dial turned by `by` clicks, with its sound. */
export function turned(turns: number[], dial: number, by: number): number[] {
  return turns.map((clicks, i) => (i === dial ? clicks + by : clicks));
}

export const clickSound = (): void => spySfx.click();
