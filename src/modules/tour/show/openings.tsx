// Plays the show of any lesson, in any course, and remembers it: the film
// ticket (a little Star Dust) comes at the end of the first full showing.
// Which lesson has which show: showList.ts.
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { Course } from "../../../content/courses";
import type { StageDef } from "../../../content/types";
import { useGame } from "../../../state/store";
import { PogoWardrobe } from "../../../ui/tour/Pogo";
import { CheckersMeet } from "../checkers/CheckersMeet";
import { ChessMeet } from "../chess/ChessMeet";
import { CodeMeet } from "../code/CodeMeet";
import { KitMeet } from "../kit/KitMeet";
import { LangMeet } from "../lang/LangMeet";
import { MeetIntro } from "../lesson/MeetIntro";
import { TickMeet } from "../tick/TickMeet";
import { FilmTicket } from "./FilmTicket";
import { openingOf, type Opening } from "./showList";
import type { OpeningProps, ShowEnd } from "./types";
import "../../../ui/tour/tour-base.css";
import "./show.css";

// It pulls in the 3D engine: only fetched when a Print Lab show opens.
const PrintShow = lazy(() => import("../print/shows/PrintShow").then((module) => ({ default: module.PrintShow })));

function OpeningShow({ opening, title, ...props }: OpeningProps & { opening: Opening; title: string }) {
  switch (opening.kind) {
    case "countries": return <MeetIntro codes={opening.codes} {...props} />;
    case "kit": return <KitMeet slides={opening.slides} title={title} {...props} />;
    case "lang": return <LangMeet params={opening.params} title={title} {...props} />;
    case "code": return <CodeMeet intro={opening.intro} {...props} />;
    case "tick": return <TickMeet intro={opening.intro} {...props} />;
    case "checkers": return <CheckersMeet intro={opening.intro} {...props} />;
    case "chess": return <ChessMeet intro={opening.intro} {...props} />;
    case "print": return <Suspense fallback={<div className="sh" />}><PrintShow intro={opening.intro} {...props} /></Suspense>;
  }
}

export interface StageShowProps {
  stage: StageDef;
  course: Course;
  /** Label of the last button (default "Let's play!"). */
  endLabel?: string;
  onEnd: (how: ShowEnd) => void;
}

/** The show of `stage`. Marks it, pays the ticket once, then calls `onEnd`. */
export function StageShow({ stage, course, endLabel, onEnd }: StageShowProps) {
  // Fixed for this showing: the mark changes the moment the film ends.
  const [again] = useState(() => useGame.getState().shows[stage.id] === "seen");
  const [paid, setPaid] = useState(0);
  const opening = openingOf(stage);
  if (!opening) return null;
  const end = (how: ShowEnd) => {
    const dust = useGame.getState().markShow(stage.id, how);
    if (dust > 0) setPaid(dust);
    else onEnd(how);
  };
  return (
    <PogoWardrobe course={course.id}>
      {paid > 0
        ? <FilmTicket title={stage.name} dust={paid} onDone={() => onEnd("seen")} />
        : <OpeningShow opening={opening} title={stage.name} again={again} endLabel={endLabel} onEnd={end} />}
    </PogoWardrobe>
  );
}

/** The same show over whatever is on screen; what lies below stays as it was. */
export function ShowOverlay(props: StageShowProps) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement;
    box.current?.focus({ preventScroll: true });
    return () => { if (before instanceof HTMLElement) before.focus({ preventScroll: true }); };
  }, []);
  return (
    <div className="sh-over" role="dialog" aria-modal="true" aria-label={props.stage.name} tabIndex={-1} ref={box} data-testid="show-overlay">
      <StageShow {...props} />
    </div>
  );
}
