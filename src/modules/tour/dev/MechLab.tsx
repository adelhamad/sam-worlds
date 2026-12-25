// DEV-only bench for the mechanic courses (route /tour/lab/mech): one puzzle on a
// lesson-shaped stage, exactly as wide and high as in a lesson.
//   ?id=fossil-find  ?level=1  ?seed=1  ?d=0.5  ?view=play|teach|demo|all
// window.__mechLab = { question, draft, sent } for scripts/mech-shot.mjs.
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useSearchParams } from "react-router-dom";
import "../../../ui/tour/tour-base.css";
import "../lesson.css";
import { unlockAudio } from "../../../engine/feedback/audio";
import type { Question } from "../../../engine/generators/types";
import { generateMech } from "../../../engine/mech/planner";
import { mechanicOf } from "../../../engine/mech/registry";
import { MAX_LEVEL, MECH_IDS, type MechId } from "../../../engine/mech/types";
import { mulberry32 } from "../../../engine/rng";
import { selfSubmitting } from "../exercises/contract";
import { MechExercise, MechTeach } from "../mech/MechExercise";
import { MechMeet } from "../mech/MechMeet";

const css: Record<string, CSSProperties> = {
  page: { background: "var(--t-bg)", minHeight: "100dvh", display: "flex", flexDirection: "column", gap: 8 },
  bar: { display: "flex", flexWrap: "wrap", gap: 6, padding: 6, fontSize: 12 },
  chip: { minHeight: 32, minWidth: 32, padding: "2px 8px", fontSize: 12 },
  prompt: { margin: "0 16px", fontSize: 20, fontWeight: 900, textAlign: "center" },
  stage: { width: "100%", maxWidth: 640, margin: "0 auto", padding: "0 16px" },
  sheet: { background: "#3a2a10", borderTop: "3px solid var(--t-almost)", padding: 16 },
  status: { fontFamily: "ui-monospace, monospace", fontSize: 11, padding: "0 16px", wordBreak: "break-all" },
};

function Play({ question }: { question: Question }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__mechLab = { question, draft, sent };
  }, [question, draft, sent]);
  const value = sent ?? draft;
  return (
    <>
      <p style={css.prompt}>{question.prompt}</p>
      <main style={css.stage} className="tl-exercise">
        <MechExercise question={question} disabled={sent !== null} onDraft={setDraft} onSubmit={setSent} />
      </main>
      {!selfSubmitting(question) && (
        <div style={css.stage}><button className="tbtn tbtn-go tbtn-wide tl-check" disabled={draft === null || sent !== null} onClick={() => setSent(draft)}>check</button></div>
      )}
      <div style={css.status} data-testid="lab-status">
        answer {question.answer} · reported {value ?? "nothing"} · {value === question.answer ? "RIGHT" : "not (yet)"}
      </div>
    </>
  );
}

export default function MechLab() {
  const [query, setQuery] = useSearchParams();
  const id = (MECH_IDS.find((item) => item === query.get("id")) ?? MECH_IDS[0]) as MechId;
  const level = Math.min(MAX_LEVEL, Math.max(1, Number(query.get("level") ?? 1)));
  const seed = Number(query.get("seed") ?? 1);
  const difficulty = Number(query.get("d") ?? 0.5);
  const view = query.get("view") ?? "all";
  const question = useMemo(() => generateMech(
    { course: mechanicOf(id).id.startsWith("spy") ? "spy" : "fossil", tasks: [{ id, level }] }, mulberry32(seed), { difficulty, easier: false },
  ), [id, level, seed, difficulty]);
  const go = (patch: Record<string, string>) => setQuery({ ...Object.fromEntries(query), ...patch });
  const key = `${id}-${level}-${seed}-${difficulty}`;
  return (
    <div className="screen tour" style={css.page} onPointerDown={unlockAudio}>
      {view === "all" && (
        <div style={css.bar}>
          {MECH_IDS.map((item) => <button key={item} className={`tbtn ${item === id ? "tbtn-go" : ""}`} style={css.chip} onClick={() => go({ id: item })}>{item}</button>)}
          {[1, 2, 3, 4].map((n) => <button key={n} className={`tbtn ${n === level ? "tbtn-go" : ""}`} style={css.chip} onClick={() => go({ level: String(n) })}>L{n}</button>)}
          <button className="tbtn" style={css.chip} onClick={() => go({ seed: String(seed + 1) })}>seed {seed}</button>
        </div>
      )}
      {(view === "all" || view === "play") && <Play key={key} question={question} />}
      {(view === "all" || view === "teach") && <div style={css.sheet}><MechTeach key={key} question={question} /></div>}
      {(view === "all" || view === "demo") && <MechMeet key={key} demo={{ id, level }} title="A demo title here!" lines={["First rule line.", "Second rule line."]} onStart={() => {}} />}
    </div>
  );
}
