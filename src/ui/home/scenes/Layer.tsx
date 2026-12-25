// Building blocks of the little course scenes. A scene is a 160×100 stage that
// sits on the bottom edge of its card window; every moving thing is its own
// small layer, so motion is a cheap compositor transform and never a repaint.
import type { ReactNode } from "react";

export const LINE = "#16123a";

type Box = readonly [x: number, y: number, w: number, h: number];

function place([x, y, w, h]: Box) {
  return { left: `${x / 1.6}%`, top: `${y}%`, width: `${w / 1.6}%`, height: `${h}%` };
}

/** A moving part drawn in stage coordinates; `box` is the part of the stage it covers. */
export function Layer({ box, cls = "", children }: { box: Box; cls?: string; children: ReactNode }) {
  return (
    <span className={`hs-layer ${cls}`} style={place(box)}>
      <svg viewBox={box.join(" ")} className="hs-svg" focusable="false">{children}</svg>
    </span>
  );
}

/** A moving part made of ready-drawn art (emblem, chess piece…) that fills the box. */
export function Prop({ box, cls = "", children }: { box: Box; cls?: string; children: ReactNode }) {
  return <span className={`hs-layer ${cls}`} style={place(box)}>{children}</span>;
}

/** The still part: drawn once over the whole stage; may run past its sides. */
export function Still({ children, cls = "" }: { children: ReactNode; cls?: string }) {
  return <svg viewBox="0 0 160 100" className={`hs-still ${cls}`} focusable="false">{children}</svg>;
}
