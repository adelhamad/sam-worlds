// "Learn with Pogo" — the course shelf, the heart of the home. One grid while
// there are few courses; small subject shelves once there are many.
import { useNavigate } from "react-router-dom";
import type { Course, CourseSubject } from "../../content/courseTypes";
import { sfx, unlockAudio } from "../../engine/feedback/audio";
import { HOME } from "../../strings/home";
import { Icon } from "../icons/Icon";
import { inkOn } from "./hooks";
import { TILT, useLive } from "./live";
import { courseStatus, type CourseStatus } from "./nextAction";
import { CourseScene } from "./scenes/CourseScene";

const T = HOME.home;
const SUBJECTS: CourseSubject[] = ["explore", "think", "create"];
/** Above this many courses the shelf splits by subject. */
const GROUP_ABOVE = 6;
/** The newest courses get the big cards at the top of the shelf while they are new. */
const FEATURED = ["fossil", "spy"];

type Chip = { kind: "new" | "chest" | "next" | "done"; text: string } | null;

function chipOf(course: Course, status: CourseStatus): Chip {
  if (status.chestUnit) return { kind: "chest", text: T.chestReady };
  if (status.allDone) return { kind: "done", text: T.allDone };
  if (status.done > 0 && status.nextUnit) return { kind: "next", text: T.nextUnit(status.nextUnit.name) };
  if (course.isNew) return { kind: "new", text: T.newTag };
  return null;
}

interface CourseCardProps {
  course: Course;
  status: CourseStatus;
  /** Place in its row group: cards arrive one after the other. */
  index: number;
  /** One of the big cards at the top of the shelf. */
  featured?: boolean;
  onOpen: (course: Course) => void;
}

/** The bar fills with a star riding on its tip. */
function CourseMeter({ status }: { status: CourseStatus }) {
  const part = status.total ? status.done / status.total : 0;
  return (
    <span className="ccard-progress" aria-label={T.lessonsLabel(status.done, status.total)}>
      <span className="ccard-meter" aria-hidden="true">
        <span className="ccard-fill"><span style={{ transform: `scaleX(${part})` }} /></span>
        {status.done > 0 && (
          <span className="ccard-tip" style={{ transform: `translateX(${part * 100}%)` }}>
            <Icon name={status.allDone ? "trophy" : "star"} size={22} />
          </span>
        )}
      </span>
      <span className="ccard-count" aria-hidden="true">{T.lessons(status.done, status.total)}</span>
    </span>
  );
}

function CourseCard({ course, status, index, featured = false, onOpen }: CourseCardProps) {
  const live = useLive<HTMLButtonElement>();
  const chip = chipOf(course, status);
  const style = { "--hue": course.hue, "--ink": inkOn(course.hue), "--i": index } as React.CSSProperties;
  const corner = chip && (chip.kind === "new" || chip.kind === "chest");
  return (
    <button
      ref={live}
      type="button"
      className={["ccard", "home-rise", featured ? "is-featured" : "", chip ? "has-" + chip.kind : ""].join(" ")}
      style={style}
      data-anim=""
      data-testid={`course-${course.id}`}
      onClick={() => onOpen(course)}
      {...TILT}
    >
      {corner && (
        <span className={`ccard-tag is-${chip.kind}`}>
          <span className="ccard-tag-text">{chip.kind === "chest" && <><Icon name="chest" size="1.2em" />{" "}</>}{chip.text}</span>
        </span>
      )}
      <span className="ccard-face">
        <span className="ccard-scene"><CourseScene course={course} /></span>
        <span className="ccard-body">
          <span className="ccard-title">{course.title}</span>
          {featured && status.done === 0 && <span className="ccard-line">{course.tagline}</span>}
          {chip && !corner && (
            <span className={`ccard-status is-${chip.kind}`}>{chip.kind === "done" && <><Icon name="check" size="1.1em" />{" "}</>}{chip.text}</span>
          )}
          <CourseMeter status={status} />
        </span>
      </span>
    </button>
  );
}

export interface CourseShelfProps {
  courses: Course[];
  progress: Record<string, { completed: boolean }>;
  tourChests: string[];
}

export function CourseShelf({ courses, progress, tourChests }: CourseShelfProps) {
  const navigate = useNavigate();
  if (courses.length === 0) return null;
  const open = (course: Course) => {
    unlockAudio();
    sfx.tap();
    navigate(course.path);
  };
  const featured = courses.filter((course) => course.isNew && FEATURED.includes(course.id));
  // Languages always sit on a shelf of their own; the rest split by subject once there are many.
  const languages = courses.filter((course) => course.subject === "languages" && !featured.includes(course));
  const rest = courses.filter((course) => course.subject !== "languages" && !featured.includes(course));
  const bySubject = (subject: CourseSubject) => ({ subject, list: rest.filter((course) => course.subject === subject) });
  const shelves: Array<{ subject: CourseSubject | null; list: Course[] }> = [
    ...(rest.length > GROUP_ABOVE ? SUBJECTS.map(bySubject) : [{ subject: null, list: rest }]),
    bySubject("languages"),
  ];
  shelves[shelves.length - 1].list = languages;
  const card = (course: Course, index: number, big = false) => (
    <CourseCard key={course.id} course={course} status={courseStatus(course, progress, tourChests)} index={index % 4} featured={big} onOpen={open} />
  );

  return (
    <section className="home-shelf" aria-labelledby="home-shelf-title">
      <header className="home-sec-head home-rise" style={{ "--i": 3 } as React.CSSProperties}>
        <h2 id="home-shelf-title" className="home-h2"><Icon name="rocket" size="1.1em" /> {T.courses}</h2>
        <p className="home-sec-sub">{T.shelfSub}</p>
      </header>
      {featured.length > 0 && <div className="home-featured">{featured.map((course, index) => card(course, index, true))}</div>}
      {shelves.filter((shelf) => shelf.list.length).map(({ subject, list }) => (
        <div key={subject ?? "all"} className="home-shelf-group">
          {subject && (
            <h3 className="home-shelf-sub" data-testid={`shelf-${subject}`}>
              {subject === "languages" && <><Icon name="chat" size="1.1em" />{" "}</>}{T.subjects[subject]}
            </h3>
          )}
          <div className="home-courses">
            {list.map((course, index) => card(course, index))}
          </div>
        </div>
      ))}
    </section>
  );
}
