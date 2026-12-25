// A tapped palette block flies to its place in the program and snaps on:
// `launch(button)` remembers where the tap happened, and the block that was
// not on the track before is tossed there from it.
import { useLayoutEffect, useRef, type RefObject } from "react";
import { reducedMotion } from "../exercises/shared";
import { tossFrames } from "../kit/motion";

const BLOCKS = '[data-testid="code-track"] .cp-block, [data-testid="code-track"] .cp-loop';

const blocksIn = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(BLOCKS)];

export function useBlockFly(root: RefObject<HTMLElement>): (from: HTMLElement) => void {
  const shot = useRef<{ box: DOMRect; had: Set<string | undefined> } | null>(null);
  useLayoutEffect(() => {
    const last = shot.current;
    shot.current = null;
    if (!last || !root.current || reducedMotion()) return;
    const block = blocksIn(root.current).find((el) => !last.had.has(el.dataset.testid));
    const parent = block?.offsetParent;
    if (!block || !parent) return;
    // Measured through the parent: the block itself is already mid-snap.
    const home = parent.getBoundingClientRect();
    const dx = last.box.left + last.box.width / 2 - (home.left + parent.clientLeft + block.offsetLeft + block.offsetWidth / 2);
    const dy = last.box.top + last.box.height / 2 - (home.top + parent.clientTop + block.offsetTop + block.offsetHeight / 2);
    block.animate(tossFrames(dx, dy), { duration: 340 });
  });
  return (from) => {
    if (!root.current) return;
    shot.current = { box: from.getBoundingClientRect(), had: new Set(blocksIn(root.current).map((el) => el.dataset.testid)) };
  };
}
