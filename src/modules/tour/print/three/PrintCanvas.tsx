// The 3D view as a React element. It fills its parent (the parent gives the
// size). three.js is only fetched when the first one appears. If the device
// cannot draw 3D, a quiet drawing stands in and `onReady` still gets a view
// that answers every call at once, so no lesson can get stuck.
import { useEffect, useRef, useState } from "react";
import type { PrintViewHandle, ViewOptions } from "./api";
import { loadScene } from "./load";
import { guard, NO_VIEW } from "./noView";
import "./print3d.css";

interface Props {
  /** Read when the view is made. A change in any of them makes a new view (onReady is called again). */
  options: ViewOptions;
  onReady?: (view: PrintViewHandle) => void;
  className?: string;
  /** What is to be seen, for screen readers. */
  label: string;
  testId?: string;
}

type State = "loading" | "ready" | "none";

export function PrintCanvas({ options, onReady, className = "", label, testId }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const ready = useRef(onReady);
  const [state, setState] = useState<State>("loading");
  const key = JSON.stringify(options);

  useEffect(() => {
    ready.current = onReady;
  });

  useEffect(() => {
    let gone = false;
    let close = () => {};
    const start = async () => {
      const spot = host.current;
      if (!spot) return;
      try {
        const { PrintScene } = await loadScene();
        if (gone) return;
        const scene = await PrintScene.create(spot, JSON.parse(key) as ViewOptions, {
          onLost: (lost) => { if (!gone) setState(lost ? "loading" : "ready"); },
        });
        const view = guard(scene);
        close = () => { view.close(); scene.destroy(); };
        if (gone) {
          close();
          return;
        }
        ready.current?.(view.handle);
        setState("ready");
      } catch (error) {
        if (gone) return;
        console.warn("Print Lab: no 3D here", error);
        close();
        setState("none");
        ready.current?.(NO_VIEW);
      }
    };
    void start();
    return () => {
      gone = true;
      close();
      setState("loading");
    };
  }, [key]);

  return (
    <div ref={host} className={`pl-3d is-${state} ${className}`.trim()} role="img" aria-label={label} data-testid={testId}>
      {state !== "ready" && <StandIn />}
    </div>
  );
}

/** A printer in a few soft lines: shown while loading, and where 3D is not possible. */
function StandIn() {
  return (
    <svg className="pl-3d-standin" viewBox="0 0 120 120" aria-hidden="true">
      <rect x="24" y="18" width="72" height="84" rx="10" fill="none" stroke="currentColor" strokeWidth="5" />
      <path d="M24 40h72" stroke="currentColor" strokeWidth="4" />
      <path d="M50 34h20v14l-6 8h-8l-6-8z" fill="currentColor" />
      <rect x="36" y="84" width="48" height="6" rx="3" fill="currentColor" />
      <path d="M50 84v-10h20v10M53 74v-9h14v9" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}
