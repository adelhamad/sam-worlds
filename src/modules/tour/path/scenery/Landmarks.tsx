// One drawing per unit, standing in the open space the winding trail leaves.
import { memo, type CSSProperties } from "react";
import type { LessonItem, TourPathModel } from "../layout";
import { sceneOf } from "./scenes";
import { useSceneFrame } from "./useParallax";
import { LANDMARK_H, LANDMARK_W, type Landmark } from "./types";

/** Pogo waits beside the current lesson; keep a landmark this far (px) from him. */
const POGO_ROOM = 150;

interface Spot {
  key: string;
  x: number;
  y: number;
  size: number;
  art: Landmark;
  locked: boolean;
}

/** The bend of the unit with the most room, away from Pogo. */
function bend(lessons: LessonItem[], currentY: number | null): LessonItem | undefined {
  return [...lessons]
    .sort((a, b) => Math.abs(b.x) - Math.abs(a.x))
    .find((item) => currentY === null || Math.abs(item.y - currentY) >= POGO_ROOM);
}

function spots(model: TourPathModel, amp: number, width: number, art: Landmark[]): Spot[] {
  const lessons = model.items.filter((item): item is LessonItem => item.kind === "lesson");
  const currentY = lessons.find((item) => item.state === "current")?.y ?? null;
  const half = Math.min(width / 2, 300);
  const found: Spot[] = [];
  model.items.forEach((item) => {
    if (item.kind !== "banner") return;
    const own = lessons.filter((lesson) => lesson.unitIndex === item.unitIndex);
    const at = bend(own, currentY);
    if (!at) return;
    const side = at.x < 0 ? 1 : -1;
    // From the screen edge to the near rim of the node.
    const inner = Math.abs(at.x) * amp - 46;
    const room = half + inner;
    const size = Math.min(210, room - 12);
    const base = { y: at.y, locked: item.locked };
    found.push({ ...base, key: `${item.unit.id}-in`, x: side * (half - room / 2), size, art: art[item.unitIndex % art.length] });
    // Wide screens also have room outside the trail.
    if (width >= 760) {
      found.push({
        ...base, key: `${item.unit.id}-out`, y: at.y + 70, x: -side * Math.min(width / 2 - 110, 320), size: 180,
        art: art[(item.unitIndex + 2) % art.length],
      });
    }
  });
  return found;
}

interface LandmarksProps {
  courseId: string;
  model: TourPathModel;
  amp: number;
}

export const Landmarks = memo(function Landmarks({ courseId, model, amp }: LandmarksProps) {
  const { width } = useSceneFrame();
  return (
    <div className="tsc-marks" aria-hidden="true">
      {spots(model, amp, width, sceneOf(courseId).landmarks).map((spot) => {
        const unit = spot.size / LANDMARK_W;
        const style = {
          left: `calc(50% + ${Math.round(spot.x)}px)`, top: Math.round(spot.y),
          width: spot.size, height: unit * LANDMARK_H, "--u": unit,
        } as CSSProperties;
        return (
          <div key={spot.key} className={`tsc-mark ${spot.locked ? "is-ahead" : ""}`} style={style}>
            <svg className="tsc-art" viewBox={`0 0 ${LANDMARK_W} ${LANDMARK_H}`}>{spot.art.art}</svg>
            {spot.art.movers}
          </div>
        );
      })}
    </div>
  );
});

/** The little drawing perched on a unit banner. */
export function BannerOrnament({ courseId, unitIndex }: { courseId: string; unitIndex: number }) {
  const { ornaments } = sceneOf(courseId);
  return (
    <svg className="tp-banner-ornament" viewBox="0 0 48 48" aria-hidden="true">{ornaments[unitIndex % ornaments.length]}</svg>
  );
}
