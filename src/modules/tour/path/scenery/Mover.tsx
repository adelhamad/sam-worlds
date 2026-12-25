import type { CSSProperties, ReactNode } from "react";

/** The slow motions the scenery knows (keyframes in scenery.css; transform/opacity only). */
type Move = "spin" | "unspin" | "sway" | "flag" | "blink" | "bob" | "sweep" | "puff" | "print" | "ride" | "reel" | "none";

interface MoverProps {
  /** Box in the art units of whatever it stands on. */
  x: number;
  y: number;
  w: number;
  h: number;
  move: Move;
  /** Seconds for one round, and how far into it to start. */
  secs?: number;
  skip?: number;
  /** transform-origin */
  pivot?: string;
  children: ReactNode;
}

/** A small drawing with a life of its own, on its own layer. It rests while it is off screen. */
export function Mover({ x, y, w, h, move, secs = 6, skip = 0, pivot, children }: MoverProps) {
  const style = {
    "--x": x, "--y": y, "--w": w, "--h": h,
    animationDuration: `${secs}s`, animationDelay: `${-skip}s`, transformOrigin: pivot,
  } as CSSProperties;
  return (
    <span className={`tsc-mover tsc-${move}`} style={style} data-live="">
      <svg viewBox={`0 0 ${w} ${h}`}>{children}</svg>
    </span>
  );
}

interface DrifterProps {
  /** Distance from the top of the screen (CSS length). */
  top: string;
  w: number;
  h: number;
  /** Seconds to cross the screen, and how far into it to start. */
  secs: number;
  skip?: number;
  /** Fly right to left. */
  back?: boolean;
  /** Where it waits when motion is off, in vw. */
  rest: number;
  move?: Move;
  children: ReactNode;
}

/** Something that crosses the sky, slowly, for ever. */
export function Drifter({ top, w, h, secs, skip = 0, back = false, rest, move = "bob", children }: DrifterProps) {
  const style = {
    top, "--w": w, "--h": h, "--rest": `${rest}vw`,
    animationDuration: `${secs}s`, animationDelay: `${-skip}s`,
  } as CSSProperties;
  return (
    <span className={`tsc-drift ${back ? "is-back" : ""}`} style={style}>
      <span className={`tsc-${move}`}><svg viewBox={`0 0 ${w} ${h}`}>{children}</svg></span>
    </span>
  );
}
