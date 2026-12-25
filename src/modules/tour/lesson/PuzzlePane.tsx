// The stage one puzzle stands on. Mounted fresh for every question: the new
// puzzle springs up into place while the one before it — the very same DOM the
// child built, not a rebuilt copy — sinks back and away behind it. The leaving
// one is inert decoration, so the new puzzle takes touches from its first frame.
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { reducedMotion } from "./fxMotion";

/** Matches `lfx-leave-*` in lesson-fx.css. */
const LEAVE_MS = 300;
/** Hooks that scripts and other widgets look up: the leaving puzzle gives them up
    (not `id`: gradients inside a drawing still point at theirs). */
const HOOKS = ["data-testid", "data-sq", "data-go", "data-text"];

export type PaneState = "open" | "solved" | "missed";

function sendAway(pane: HTMLElement, host: Element, box: DOMRect, solved: boolean): void {
  const frame = host.getBoundingClientRect();
  const ghost = document.createElement("div");
  ghost.className = `lfx-ghost ${solved ? "is-solved" : ""}`;
  Object.assign(ghost.style, {
    left: `${box.left - frame.left}px`, top: `${box.top - frame.top}px`, width: `${box.width}px`, height: `${box.height}px`,
  });
  pane.classList.remove("tl-exercise", "is-dimmed", "is-solved");
  pane.classList.add("lfx-ghost-pane");
  for (const hook of HOOKS) {
    pane.querySelectorAll(`[${hook}]`).forEach((el) => el.removeAttribute(hook));
  }
  ghost.append(pane);
  host.append(ghost);
  setTimeout(() => ghost.remove(), LEAVE_MS);
}

export function PuzzlePane({ state, children }: { state: PaneState; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  }, [state]);

  useLayoutEffect(() => {
    const pane = ref.current;
    return () => {
      const host = pane?.closest(".tour-lesson")?.querySelector(":scope > .lfx-ghosts");
      if (!pane || !host || reducedMotion()) return;
      const box = pane.getBoundingClientRect();
      const solved = stateRef.current === "solved";
      // React takes the node out right after this; only then is it ours to move
      // (and StrictMode's trial run, which keeps it in place, moves nothing).
      queueMicrotask(() => {
        if (!pane.isConnected && host.isConnected) sendAway(pane, host, box, solved);
      });
    };
  }, []);

  return (
    <main ref={ref} className={`tl-exercise ${state === "missed" ? "is-dimmed" : ""} ${state === "solved" ? "is-solved" : ""}`}>
      {children}
    </main>
  );
}
