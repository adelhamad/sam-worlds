// Size of an element, and the letters of a program that types itself.
import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { Take } from "../kit/take";

export interface Size {
  w: number;
  h: number;
}

/** The element's size in px (0 × 0 until it is known). */
export function useSize<T extends HTMLElement>(): [RefObject<T>, Size] {
  const spot = useRef<T>(null);
  const [size, setSize] = useState<Size>({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const box = spot.current;
    if (!box) return undefined;
    const look = () => setSize({ w: box.clientWidth, h: box.clientHeight });
    look();
    const watch = new ResizeObserver(look);
    watch.observe(box);
    return () => watch.disconnect();
  }, []);
  return [spot, size];
}

/** A piece of a line of code: plain words, or a number that matters now. */
export type CodeBit = string | { n: string | number; on?: boolean };
export const bitText = (bit: CodeBit) => (typeof bit === "string" ? bit : String(bit.n));
/** How many letters a program has. */
export const codeLength = (lines: CodeBit[][]): number => lines.reduce((sum, line) => sum + line.reduce((n, bit) => n + bitText(bit).length, 0), 0);


/** Writes a program letter by letter; `put` gets how many are there. */
export function typeOut<A>(take: Take<A>, letters: number, put: (typed: number) => void, hear: () => void): Promise<void> {
  let last = 0;
  return take.tween(Math.max(300, letters * 48), (t) => {
    const now = Math.round(letters * t);
    if (now === last) return;
    if (now % 2 === 0 && !take.still) hear();
    last = now;
    put(now);
  }, (t) => t);
}

/** Where a mm mark of a lying ruler is, in px (`per` = pixels per mm). */
export const markX = (w: number, per: number, mm: number): number => Math.min(w * 0.12, per * 1.2) + mm * per;

/** An open line through these spots of the picture. */
export const linePath = (spots: Array<{ x: number; y: number }>): string => `M${spots.map(({ x, y }) => x.toFixed(1) + " " + y.toFixed(1)).join("L")}`;
