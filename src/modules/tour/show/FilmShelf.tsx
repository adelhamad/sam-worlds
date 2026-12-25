// "Pogo's films": every show of the course as a little cinema poster, in path
// order. Watched and unfinished films play on a tap; a film whose lesson is
// still ahead stays locked.
import { lessonPlayable, type Course } from "../../../content/courses";
import type { StageDef } from "../../../content/types";
import { unlockAudio } from "../../../engine/feedback/audio";
import { tourSfx } from "../../../engine/feedback/tourSfx";
import { useGame } from "../../../state/store";
import { SHOW } from "../../../strings/show";
import { TOUR } from "../../../strings/tour";
import { Glyph, Icon } from "../../../ui/icons/Icon";
import { useToast } from "../path/hooks";
import { hueStyle } from "../path/hue";
import { showStages } from "./showList";
import "../path/passport.css";
import "./films.css";

type FilmState = keyof typeof SHOW.state;

function PosterMark({ state }: { state: FilmState }) {
  if (state === "seen") return <span className="fs-mark is-seen"><Icon name="check" size={18} mono /></span>;
  if (state === "locked") return <span className="fs-mark"><Icon name="lock" size={18} /></span>;
  return null;
}

export function FilmShelf({ course, onPlay, onClose }: { course: Course; onPlay: (stage: StageDef) => void; onClose: () => void }) {
  const shows = useGame((s) => s.shows);
  const progress = useGame((s) => s.progress);
  const [toast, say] = useToast();
  const films = showStages(course);
  const seen = films.filter((stage) => shows[stage.id] === "seen").length;
  const stateOf = (stage: StageDef): FilmState => {
    const mark = shows[stage.id];
    if (mark) return mark; // he was there already, whatever is locked since
    return lessonPlayable(course, stage.id, progress) ? "new" : "locked";
  };
  return (
    <div className="tp-scrim tp-scrim-centre" onClick={onClose}>
      <div className="pp-book fs-book" role="dialog" aria-modal="true" aria-label={SHOW.shelfTitle} onClick={(event) => event.stopPropagation()} data-testid="film-shelf">
        <header className="pp-cover">
          <button type="button" className="tp-close" aria-label={TOUR.path.close} onClick={onClose}><Icon name="close" size={18} mono /></button>
          <span className="pp-cover-kicker">{course.title}</span>
          <h2 className="pp-title">{SHOW.shelfTitle}</h2>
          <p className="pp-count">{SHOW.shelfCount(seen, films.length)}</p>
          <p className="pp-how">{seen === films.length ? SHOW.shelfFull : SHOW.shelfHow}</p>
        </header>
        <div className="pp-pages fs-wall">
          {films.map((stage) => {
            const state = stateOf(stage);
            const unit = course.units.find((item) => item.lessons.some((lesson) => lesson.id === stage.id));
            return (
              <button
                key={stage.id} type="button" className={`fs-poster is-${state}`} style={hueStyle(unit?.hue ?? course.hue)} aria-label={`${stage.name}. ${SHOW.state[state]}`}
                data-testid={`film-${stage.id}`} data-state={state}
                onClick={() => {
                  if (state !== "locked") {
                    onPlay(stage);
                    return;
                  }
                  unlockAudio();
                  tourSfx.hop();
                  say(SHOW.lockedFilm);
                }}
              >
                <span className="fs-screen" aria-hidden="true">
                  <span className="fs-art">{unit && <Glyph value={unit.icon} size={46} />}</span>
                  {state !== "locked" && <span className="fs-play"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 4.500v15l12-7.500Z" fill="currentColor" stroke="currentColor" strokeWidth="2.500" strokeLinejoin="round" /></svg></span>}
                  <PosterMark state={state} />
                </span>
                <span className="fs-name" aria-hidden="true">{stage.name}</span>
                <span className="fs-state" aria-hidden="true">{SHOW.state[state]}</span>
              </button>
            );
          })}
        </div>
        {toast && <div key={toast.id} className="tp-toast fs-toast" role="status">{toast.text}</div>}
      </div>
    </div>
  );
}
