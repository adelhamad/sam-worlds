// DEV-only cinema for the Print Lab films (route /tour/lab/films): any film,
// from any beat, in the real ShowPlayer.
//   ?show=machine&beat=3   which film, from which beat (0-based index or beat id)
//   &again=1               as if seen before: NEXT is open at once
import { Link, useSearchParams } from "react-router-dom";
import "../../../ui/tour/tour-base.css";
import "../lesson.css";
import "../lesson/landscape.css";
import { PRINT_SHOWS } from "../../../content/print/shows";
import type { PrintIntroKey } from "../../../engine/print/types";
import { EARLY_STAGES } from "../print/shows/early";
import { LATE_STAGES } from "../print/shows/late";
import { ShowPlayer } from "../show/ShowPlayer";

const STAGES = { ...EARLY_STAGES, ...LATE_STAGES };
const KEYS = Object.keys(PRINT_SHOWS) as PrintIntroKey[];

function Programme() {
  return (
    <div style={{ padding: 16, display: "grid", gap: 6, overflow: "auto" }} data-testid="film-list">
      {KEYS.map((key) => (
        <div key={key} style={{ display: "flex", gap: 10, flexWrap: "wrap", opacity: STAGES[key] ? 1 : 0.4 }}>
          <Link to={`?show=${key}`} style={{ color: "var(--t-gold)", minWidth: 90 }}>{key}</Link>
          {PRINT_SHOWS[key].beats.map((beat) => <Link key={beat.id} to={`?show=${key}&beat=${beat.id}`} style={{ color: "var(--t-ink)" }}>{beat.id}</Link>)}
        </div>
      ))}
    </div>
  );
}

export default function FilmLab() {
  const [search, setSearch] = useSearchParams();
  const key = KEYS.find((id) => id === search.get("show"));
  if (!key) return <div className="screen tour" style={{ background: "var(--t-bg)", minHeight: "100dvh" }}><Programme /></div>;
  const { title, beats } = PRINT_SHOWS[key];
  const asked = search.get("beat") ?? "0";
  const named = beats.findIndex((beat) => beat.id === asked);
  const from = named >= 0 ? named : Math.min(beats.length - 1, Math.max(0, Number(asked) || 0));
  const Stage = STAGES[key];
  return (
    <div className="screen tour tour-lesson">
      <ShowPlayer
        key={`${key}.${from}`} title={title} beats={beats.slice(from)} again={search.get("again") === "1"} testId={`print-show-${key}`}
        stage={(props) => (Stage ? <Stage {...props} beat={props.beat + from} /> : null)}
        onEnd={() => setSearch({})}
      />
    </div>
  );
}
