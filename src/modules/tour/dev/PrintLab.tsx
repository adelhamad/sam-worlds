// DEV-only bench for Print Lab (route /tour/lab/print): one puzzle in the real
// lesson shell — Pogo's prompt, the widget, CHECK — then the verdict, and the
// teach card after a miss.
//   ?task=path&seed=3&d=0.5[&unit=0]   which puzzle
//   ?teach=1                           open on the "Almost — look at this." card
//   ?bare=1                            hide the bench bar (for screenshots)
import { useMemo, useState, type CSSProperties } from "react";
import { useSearchParams } from "react-router-dom";
import "../../../ui/tour/tour-base.css";
import "../lesson.css";
import "../lesson/landscape.css";
import { planPrintLesson } from "../../../engine/print/planner";
import { PRINT_TASK_IDS, TASK_HOME } from "../../../engine/print/puzzles";
import type { PrintTask } from "../../../engine/print/types";
import { TourTeach } from "../exercises/TourExercise";
import { QuestionView } from "../lesson/QuestionView";
import { TOUR } from "../../../strings/tour";

const css: Record<string, CSSProperties> = {
  bar: { position: "absolute", top: 0, left: 0, right: 0, zIndex: 60, display: "flex", gap: 6, alignItems: "center", padding: "4px 8px", fontSize: 13, height: 40, boxSizing: "border-box" },
  chip: { minHeight: 30, minWidth: 34, padding: "2px 10px", fontSize: 13 },
  field: { background: "var(--t-surface)", color: "var(--t-ink)", border: "2px solid var(--t-line-deep)", borderRadius: 10, height: 30, fontSize: 13, fontWeight: 700 },
  note: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 11, flex: 1 },
};

function Bench({ task, seed, d, unit, teach, bare }: { task: PrintTask; seed: number; d: number; unit: number; teach: boolean; bare: boolean }) {
  const question = useMemo(
    () => planPrintLesson({ tasks: [task], unit, replace: { task } }, 1, seed, { difficulty: d, easier: false })[0],
    [task, unit, seed, d],
  );
  const [submitted, setSubmitted] = useState<string | null>(teach ? "bench-miss" : null);
  const right = submitted === question.answer;
  const missed = submitted !== null && !right;
  const verdict = `${right ? "RIGHT" : "MISS"}: ${submitted}`;
  const note = submitted === null ? `answer: ${question.answer} · ${question.dedupeKey}` : verdict;
  return (
    <>
      {!bare && (
        <div style={{ ...css.bar, top: 38, height: 18 }} data-testid="lab-status" data-verdict={submitted === null ? "" : String(right)}>
          <span style={css.note}>{note}</span>
        </div>
      )}
      <QuestionView
        question={question} locked={submitted !== null} reaction={null} reactionKey={undefined} aside={null} retry={false}
        state={(right && "solved") || (missed && "missed") || "open"} onSubmit={setSubmitted}
      />
      {submitted !== null && (
        <section className={`tl-sheet tl-sheet-${right ? "correct" : "almost"}`} data-testid="lab-sheet">
          <div className="tl-sheet-inner">
            <div className="tl-sheet-head"><h2 className="tl-sheet-title">{right ? "Right!" : TOUR.lesson.almost}</h2></div>
            {missed && <div className="tl-sheet-body"><div className="tl-teach"><TourTeach question={question} submitted={submitted} /></div></div>}
            <div className="tl-sheet-actions">
              <button type="button" className={`tbtn tbtn-wide tl-main-btn ${right ? "tbtn-yes" : "tbtn-almost"}`} data-testid="lab-again" onClick={() => setSubmitted(null)}>Again</button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export default function PrintLab() {
  const [search, setSearch] = useSearchParams();
  const task = PRINT_TASK_IDS.find((id) => id === search.get("task")) ?? "path";
  const seed = Number(search.get("seed") ?? 1);
  const d = Number(search.get("d") ?? 0.5);
  const unit = Number(search.get("unit") ?? TASK_HOME[task]);
  const teach = search.get("teach") === "1";
  const bare = search.get("bare") === "1";
  const set = (changes: Record<string, string>) => {
    const next = new URLSearchParams(search);
    Object.entries(changes).forEach(([key, value]) => next.set(key, value));
    setSearch(next, { replace: true });
  };
  return (
    <div className="screen tour tour-lesson" style={bare ? undefined : { paddingTop: 56 }}>
      {!bare && (
        <div style={css.bar}>
          <select style={css.field} value={task} data-testid="lab-task" onChange={(event) => set({ task: event.target.value })}>
            {PRINT_TASK_IDS.map((id) => <option key={id}>{id}</option>)}
          </select>
          <button type="button" className="tbtn tbtn-ghost" style={css.chip} data-testid="lab-prev" onClick={() => set({ seed: String(seed - 1) })}>{"<"}</button>
          <span>{seed}</span>
          <button type="button" className="tbtn tbtn-ghost" style={css.chip} data-testid="lab-next" onClick={() => set({ seed: String(seed + 1) })}>{">"}</button>
          <input type="range" min={0} max={1} step={0.1} value={d} aria-label="difficulty" style={{ width: 80 }} onChange={(event) => set({ d: event.target.value })} />
          <span>{d}</span>
          <button type="button" className="tbtn tbtn-ghost" style={css.chip} onClick={() => set({ teach: teach ? "0" : "1" })}>teach</button>
        </div>
      )}
      <Bench key={`${task}/${seed}/${d}/${unit}/${teach}`} {...{ task, seed, d, unit, teach, bare }} />
    </div>
  );
}
