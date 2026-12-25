// The dotted trail between the nodes. Walked dots are golden; when a lesson
// was finished since the last visit, the new stretch lights up dot by dot.
import { useEffect, useState, type CSSProperties } from "react";
import { trailPath, type TourPathModel } from "./layout";

/** Length of one dot + gap in the CSS dash pattern (path.css, .tp-trail-line). */
const DOT_STEP = 21.1;
/** The whole new stretch lights up in about this long. */
const FILL_MS = 1000;

interface Dot {
  x: number;
  y: number;
}

/** Index of the first node after the last one reached with `done` lessons finished. */
function reachedNodes(model: TourPathModel, done: number): number {
  const nodes = model.items.filter((item) => item.kind !== "banner");
  if (done >= model.lessonsTotal) return nodes.length;
  let lessons = -1;
  return nodes.findIndex((item) => {
    if (item.kind === "lesson") lessons += 1;
    return lessons === done;
  }) + 1;
}

function curve(d: string): SVGPathElement {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  return path;
}

/** The dots of the stretch walked since last time, exactly where the dash pattern puts them. */
function newDots(before: string, now: string): Dot[] {
  const path = curve(now);
  const end = path.getTotalLength();
  const dots: Dot[] = [];
  for (let at = Math.ceil(curve(before).getTotalLength() / DOT_STEP) * DOT_STEP; at <= end; at += DOT_STEP) {
    const { x, y } = path.getPointAtLength(at);
    dots.push({ x, y });
  }
  return dots;
}

interface TrailProps {
  model: TourPathModel;
  amp: number;
  /** Lessons done at the last visit, when some were finished since; else null. */
  from: number | null;
}

export function Trail({ model, amp, from }: TrailProps) {
  const [filled, setFilled] = useState(from === null);
  const points = model.items.filter((item) => item.kind !== "banner").map((item) => ({ x: item.x * amp, y: item.y }));
  const now = trailPath(points.slice(0, reachedNodes(model, model.lessonsDone)));
  const before = from === null ? now : trailPath(points.slice(0, reachedNodes(model, from)));

  const dots = filled ? [] : newDots(before, now);
  useEffect(() => {
    if (filled) return undefined;
    const timer = setTimeout(() => setFilled(true), FILL_MS + 700);
    return () => clearTimeout(timer);
  }, [filled]);

  const d = trailPath(points);
  return (
    <>
      <svg className="tp-trail-svg" width="1" height={model.height} aria-hidden="true">
        <path className="tp-trail-bed" d={d} />
        <path className="tp-trail-line" d={d} />
        <path className="tp-trail-rim" d={filled ? now : before} />
        <path className="tp-trail-line is-walked" d={filled ? now : before} />
      </svg>
      {dots.map((dot, i) => (
        <i
          key={i}
          className="tp-trail-dot"
          aria-hidden="true"
          style={{ left: `calc(50% + ${dot.x.toFixed(1)}px)`, top: dot.y, animationDelay: `${Math.round(150 + (i / dots.length) * FILL_MS)}ms` } as CSSProperties}
        />
      ))}
    </>
  );
}
