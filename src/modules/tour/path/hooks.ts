import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { COURSES, type Course } from "../../../content/courses";
import { useGame } from "../../../state/store";
import { pathAmplitude } from "./layout";

/** Courses Sam can open right now: their world is switched on and not hidden. */
export function useOpenCourses(): Course[] {
  const ids = useGame((s) =>
    COURSES.filter((course) => s.enabledWorlds[course.worldId] && !s.hiddenWorlds[course.worldId])
      .map((course) => course.id)
      .join(","));
  return useMemo(() => COURSES.filter((course) => ids.split(",").includes(course.id)), [ids]);
}

/** Sideways swing of the trail, kept in step with the viewport width. */
export function usePathAmp(): number {
  const [amp, setAmp] = useState(() => pathAmplitude(window.innerWidth));
  useEffect(() => {
    const onResize = () => setAmp(pathAmplitude(window.innerWidth));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return amp;
}

/** Lessons done when each course's path was last on screen (cosmetic only, never saved). */
const lastDone = new Map<string, number>();

/** How many lessons were done at the last visit, if some were finished since; null otherwise. */
export function useFinishedSince(courseId: string, done: number): number | null {
  const [from] = useState(() => {
    const before = lastDone.get(courseId);
    return before !== undefined && before < done && !prefersReducedMotion() ? before : null;
  });
  useEffect(() => { lastDone.set(courseId, done); }, [courseId, done]);
  return from;
}

export interface Toast {
  id: number;
  text: string;
}

/** One short line that fades away by itself (Pogo's little nudges). */
export function useToast(ms = 2000): [Toast | null, (text: string) => void] {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const count = useRef(0);

  const show = useCallback((text: string) => {
    window.clearTimeout(timer.current);
    count.current += 1;
    setToast({ id: count.current, text });
    timer.current = window.setTimeout(() => setToast(null), ms);
  }, [ms]);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  return [toast, show];
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
