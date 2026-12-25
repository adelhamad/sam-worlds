// Where the spark between two matched cards runs (drawn by Sparks.tsx).
import { useCallback, useState, type RefObject } from "react";

export interface Spark {
  n: number;
  path: string;
  ends: [number, number][];
}

function boxOf(root: HTMLElement, key: string): DOMRect | undefined {
  return root.querySelector(`[data-link="${CSS.escape(key)}"]`)?.getBoundingClientRect();
}

/** Where the thread leaves card `a` towards card `b`: just inside the facing edge. */
function edge(a: DOMRect, b: DOMRect, frame: DOMRect): [number, number] {
  const midX = a.left + a.width / 2;
  const midY = a.top + a.height / 2;
  const beside = a.right <= b.left + 1 || b.right <= a.left + 1;
  const sideBySide = beside && Math.abs(b.left - a.left) >= Math.abs(b.top - a.top) * 0.4;
  const x = sideBySide ? midX + Math.sign(b.left - a.left) * (a.width / 2 - 16) : midX;
  const y = sideBySide ? midY : midY + Math.sign(b.top - a.top) * (a.height / 2 - 12);
  return [x - frame.left, y - frame.top];
}

function zigzag([x1, y1]: [number, number], [x2, y2]: [number, number]): string {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / length;
  const ny = (x2 - x1) / length;
  const steps = Math.max(3, Math.min(7, Math.round(length / 24)));
  const points = Array.from({ length: steps - 1 }, (_, i) => {
    const t = (i + 1) / steps;
    const off = (i % 2 === 0 ? 1 : -1) * Math.min(9, length * 0.12);
    return `L${(x1 + (x2 - x1) * t + nx * off).toFixed(1)} ${(y1 + (y2 - y1) * t + ny * off).toFixed(1)}`;
  });
  return `M${x1} ${y1}${points.join("")}L${x2} ${y2}`;
}

export function useSparks(root: RefObject<HTMLElement>) {
  const [sparks, setSparks] = useState<Spark[]>([]);
  /** Draw a spark between the cards marked `data-link="a"` and `data-link="b"`. */
  const strike = useCallback((a: string, b: string) => {
    const board = root.current;
    const from = board && boxOf(board, a);
    const to = board && boxOf(board, b);
    if (!board || !from || !to) return;
    const frame = board.getBoundingClientRect();
    const ends: [number, number][] = [edge(from, to, frame), edge(to, from, frame)];
    setSparks((now) => [...now.slice(-2), { n: (now[now.length - 1]?.n ?? 0) + 1, path: zigzag(ends[0], ends[1]), ends }]);
  }, [root]);
  return { sparks, strike };
}
