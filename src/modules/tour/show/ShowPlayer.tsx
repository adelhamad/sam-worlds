// The little theatre every lesson show plays in: a curtain that parts, Pogo
// telling the story, the stage acting it out, and a NEXT button that fills up
// while the line is told. The rhythm lives in useShowRun; what happens on the
// stage belongs to the show (`stage`). See types.ts for the contract.
import { useEffect } from "react";
import { tourSfx } from "../../../engine/feedback/tourSfx";
import { useGame } from "../../../state/store";
import { SHOW } from "../../../strings/show";
import { Icon } from "../../../ui/icons/Icon";
import { Pogo, type PogoMood } from "../../../ui/tour/Pogo";
import { useCompact } from "../lesson/useCompact";
import { Curtain } from "./Curtain";
import { HoldSkip } from "./HoldSkip";
import { ShowTold } from "./showContext";
import type { ShowBeat, ShowPlayerProps } from "./types";
import { useShowRun, type ShowRun } from "./useShowRun";
import { useStill } from "./useStill";
import "../../../ui/tour/tour-base.css";
import "./show.css";

/** The film strip: one frame per picture. */
function Frames({ beat, total }: { beat: number; total: number }) {
  return (
    <div className="sh-frames" role="img" aria-label={SHOW.dots(beat + 1, total)}>
      {Array.from({ length: total }, (_, i) => (
        <i key={i} className={`${i === beat ? "is-on" : ""} ${i < beat ? "is-seen" : ""}`} />
      ))}
    </div>
  );
}

/** The line writes itself, word by word; unwritten words already hold their place. */
function Line({ text, words }: { text: string; words: number }) {
  return (
    <span className="pogo-bubble-text sh-line">
      <span className="sh-sr" aria-live="polite">{text}</span>
      <span aria-hidden="true">
        {text.split(/\s+/).map((word, i) => (
          <span key={i} className={`sh-word ${i < words ? "is-told" : ""}`}>{word} </span>
        ))}
      </span>
    </span>
  );
}

function pogoMood(run: ShowRun, beat: ShowBeat): PogoMood {
  if (run.phase === "leaving") return "wave";
  if (run.aside) return "beckon";
  if (run.did) return "happy";
  if (run.nudges > 0) return "beckon";
  if (!run.told) return beat.mood ?? "talk";
  return beat.ask ? "idle" : beat.mood ?? "idle";
}

function Narrator({ run, beat }: { run: ShowRun; beat: ShowBeat }) {
  const compact = useCompact();
  const leaving = run.phase === "leaving";
  const text = leaving ? SHOW.kept : beat.say;
  return (
    <div className="pogo-say pogo-say-right sh-say">
      <Pogo mood={pogoMood(run, beat)} size={compact ? 92 : 132} replayKey={`${run.beat}.${run.did}.${run.aside?.id ?? run.nudges}`} />
      <div key={leaving ? "bye" : run.beat} className="pogo-bubble">
        <Line text={text} words={leaving ? 99 : run.words} />
        {!leaving && (
          <button type="button" className="sh-hear" aria-label={SHOW.sayAgain} onClick={run.sayAgain} data-testid="show-say">
            <Icon name="sound" size={22} mono />
          </button>
        )}
      </div>
    </div>
  );
}

/** What the child has to do now: the pill lights up once the line is said. */
function AskPill({ run, beat }: { run: ShowRun; beat: ShowBeat }) {
  if (!beat.ask) return null;
  const state = run.did ? "is-done" : "is-live";
  return (
    <p key={`${run.beat}.${run.nudges}`} className={`sh-ask ${state} ${run.nudges > 0 && !run.did ? "is-nudged" : ""}`} data-testid="show-ask" data-did={run.did ? "1" : "0"}>
      <span className="sh-ask-dot" aria-hidden="true">{run.did && <Icon name="check" size={16} mono />}</span>
      {beat.ask}
    </p>
  );
}

function NextButton({ run, endLabel }: { run: ShowRun; endLabel: string }) {
  return (
    <button
      type="button" className={`tbtn tbtn-wide sh-next ${run.open ? "tbtn-go is-open" : "is-filling"}`}
      aria-disabled={!run.open} onClick={run.next} data-testid="show-next" data-open={run.open ? "1" : "0"}
    >
      {!run.open && run.phase === "play" && (
        <span key={run.fillKey} className={`sh-fill ${run.told ? "is-full" : ""}`} style={{ "--sh-ms": `${run.fillMs}ms` } as React.CSSProperties} aria-hidden="true" />
      )}
      <span className="sh-next-label">{run.last ? endLabel : SHOW.next}</span>
    </button>
  );
}

export function ShowPlayer({ title, beats, stage, again, endLabel = SHOW.letsPlay, onEnd, testId }: ShowPlayerProps) {
  const still = useStill();
  const maySkip = useGame((s) => s.showsMaySkip);
  const run = useShowRun({ beats, again, still, onEnd });
  const beat = beats[run.beat];
  const playing = run.phase === "play";
  useEffect(() => {
    if (playing) tourSfx.crown();
  }, [playing]);

  return (
    <section className={`sh is-${run.phase}`} aria-label={title} data-testid="show" data-show={testId} data-beat={beat.id} data-again={again ? "1" : "0"}>
      <div className="sh-top">
        <Frames beat={run.phase === "title" ? -1 : run.beat} total={beats.length} />
        {again || maySkip
          ? <button type="button" className="sh-skip" onClick={run.skip} data-testid="show-skip">{SHOW.skip}</button>
          : <HoldSkip onHeld={run.leave} disabled={run.phase === "leaving"} />}
      </div>
      <Narrator run={run} beat={beat} />
      <div className={`sh-theatre ${run.aside ? "is-nag" : ""}`}>
        <div className="sh-stage">
          <span className="sh-beam" aria-hidden="true" />
          <div className="sh-stage-in">
            {run.phase !== "title" && (
              <ShowTold.Provider value={run.told}>
                {stage({ beat: run.beat, beatId: beat.id, onDid: run.onDid, did: beat.ask ? run.did : true, still })}
              </ShowTold.Provider>
            )}
          </div>
          {run.did && <span key={run.beat} className="sh-hooray" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}</span>}
          {run.aside && <span key={run.aside.id} className="sh-aside" role="status" data-testid="show-aside">{run.aside.text}</span>}
          <Curtain title={title} open={playing} onTap={run.raiseCurtain} />
        </div>
      </div>
      <div className="sh-askrow">{playing && <AskPill run={run} beat={beat} />}</div>
      <div className="sh-foot">
        <button type="button" className="tbtn tbtn-ghost sh-back" aria-label={SHOW.back} disabled={run.beat === 0 || !playing} onClick={run.back} data-testid="show-back">
          <Icon name="back" size={22} mono />
        </button>
        <NextButton run={run} endLabel={endLabel} />
      </div>
    </section>
  );
}
