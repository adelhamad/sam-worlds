// Parent Section — the lesson shows ("films"): how many he watched or left per
// course, playing a course's shows again, and the switch that brings a plain
// Skip button back. Rendered by TourControls.
import { useState } from "react";
import { COURSES, type Course } from "../../content/courses";
import { showStages } from "../../modules/tour/show/showList";
import { SHOW_TICKET_DUST, type ShowMark } from "../../state/shows";
import { useGame } from "../../state/store";

function count(course: Course, shows: Record<string, ShowMark>, mark: ShowMark): number {
  return course.world.stages.filter((stage) => shows[stage.id] === mark).length;
}

function CourseShows({ course }: { course: Course }) {
  const shows = useGame((s) => s.shows);
  const resetCourseShows = useGame((s) => s.resetCourseShows);
  const [confirming, setConfirming] = useState(false);
  const total = showStages(course).length;
  const seen = count(course, shows, "seen");
  const skipped = count(course, shows, "skipped");
  if (total === 0) return null;
  return (
    <div className="parent-row" data-testid={`parent-shows-${course.id}`}>
      <span className="parent-world-name">{course.title}: {seen}/{total} watched{skipped > 0 && `, ${skipped} skipped`}</span>
      {confirming ? (
        <>
          <button className="btn btn-secondary" onClick={() => setConfirming(false)}>Cancel</button>
          <button className="btn btn-danger" onClick={() => { resetCourseShows(course.id); setConfirming(false); }}>Yes, play them all again</button>
        </>
      ) : (
        <button className="btn btn-secondary" disabled={seen + skipped === 0} onClick={() => setConfirming(true)}>Play all shows again…</button>
      )}
    </div>
  );
}

export function ParentShows() {
  const maySkip = useGame((s) => s.showsMaySkip);
  const setMaySkip = useGame((s) => s.setShowsMaySkip);
  return (
    <>
      <h3>Lesson shows</h3>
      <p className="dim">
        A lesson that teaches something new opens with a short show. The first time, Next opens only after each line
        is told, and leaving takes a three-second press. He finds every show again in the lesson’s top bar, on the
        lesson card and under the film button of the course. Watching one to the end pays +{SHOW_TICKET_DUST} Star Dust, once.
      </p>
      <div className="parent-row">
        <span className="parent-world-name">He may skip shows</span>
        <button className="btn btn-secondary" role="switch" aria-checked={maySkip} onClick={() => setMaySkip(!maySkip)} data-testid="parent-shows-skip">
          {maySkip ? "On — a Skip button is always there" : "Off — skipping takes a long press"}
        </button>
      </div>
      {COURSES.map((course) => <CourseShows key={course.id} course={course} />)}
      <p className="dim">
        Playing them again makes that course’s shows count as new: each opens its lesson once more and pays its Star
        Dust again. Lesson progress is not touched.
      </p>
    </>
  );
}
