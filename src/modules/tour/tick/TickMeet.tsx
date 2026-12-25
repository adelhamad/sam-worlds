// The stage of a Tick Tock show: a big clock that plays a short loop, then lets
// the child turn the hands to a time. The beats are DATA
// (content/tick/intros.ts); the rhythm belongs to ShowPlayer.
import { useEffect, useState } from "react";
import { paced } from "../../../content/showBeats";
import { TICK_INTROS, type TickIntro, type TickScene } from "../../../content/tick/intros";
import { hasWords, timeKey, timeWords } from "../../../engine/tick/clock";
import type { TickIntroKey } from "../../../engine/tick/types";
import { tourSfx } from "../../../engine/feedback/tourSfx";
import "../../../ui/tour/tour-base.css";
import { mod } from "../../../ui/clock/clockGeo";
import { ShowPlayer } from "../show/ShowPlayer";
import type { OpeningProps, ShowStageProps } from "../show/types";
import { Cuckoo } from "./Cuckoo";
import { HandClock } from "./HandClock";
import { HandLegend } from "./HandLegend";
import { timeOf } from "./tickClock";
import { overlayFor } from "./tickOverlay";
import "./tick.css";
import "./tickFx.css";
import "./tickMeet.css";

/** The hands must rest on the time, not fly past it. */
const REST_MS = 650;
/** "One whole round": nearly there counts, and the hand glides home. */
const ROUND_FROM = 55;

function Caption({ intro, total }: { intro: TickIntro; total: number }) {
  const time = timeOf(total);
  if (intro.caption === "legend") return null;
  const words = intro.caption === "words";
  return (
    <output className={`tk-meet-caption ${words && hasWords(time) ? "is-named" : ""}`} data-testid="tick-meet-caption">
      {words ? timeWords(time) : timeKey(time)}
    </output>
  );
}

/** Once round the loop (its last rest does not count). */
function filmMs({ frames, goal }: TickScene): number {
  return goal === undefined ? frames.slice(0, -1).reduce((sum, frame) => sum + frame.ms, 700) : 0;
}

/** The clock plays its frames, over and over. */
function Film({ intro, scene, still }: { intro: TickIntro; scene: TickScene; still: boolean }) {
  const { frames } = scene;
  const [i, setI] = useState(still ? frames.length - 1 : 0);
  const frame = frames[i];
  useEffect(() => {
    if (still || frames.length < 2) return undefined;
    const id = window.setTimeout(() => setI((n) => (n + 1) % frames.length), frame.ms);
    return () => window.clearTimeout(id);
  }, [frame, frames.length, still]);
  return (
    <div className={`tk-show ${intro.caption === "legend" ? "has-legend" : ""}`}>
      <HandClock
        total={frame.at} onTotal={() => undefined} step={intro.step} buttons={false} disabled overlay={overlayFor(intro.show, frame.at)}
        pulse={frame.pulse ?? null} spin={intro.show.spin} glide={i === 0 ? 0 : Math.min(frames[i - 1].ms, 420)} testId="tick-meet-clock"
      />
      {intro.caption === "legend" && <HandLegend active={frame.pulse ?? null} className="is-meet" />}
      <Caption intro={intro} total={frame.at} />
    </div>
  );
}

/** His turn: the overlays and the words under the clock follow his hand. */
function Turn({ intro, scene, onDid }: { intro: TickIntro; scene: TickScene; onDid: () => void }) {
  const start = scene.frames[0].at;
  const [total, setTotal] = useState(start);
  const [there, setThere] = useState(false);
  const { goal } = scene;
  const hand = intro.step === 60 ? "hour" : "minute";
  const round = goal === "round" && total - start >= ROUND_FROM;
  const on = goal === "round" ? round : mod(total, 720) === mod(goal ?? -1, 720);
  useEffect(() => {
    if (!on || there) return undefined;
    const id = window.setTimeout(() => {
      setThere(true);
      if (goal === "round") setTotal(start + 60);
      tourSfx.chime();
      onDid();
    }, goal === "round" ? 0 : REST_MS);
    return () => window.clearTimeout(id);
  }, [on, there, goal, start, onDid, total]);
  return (
    <div className="tk-show is-turn">
      <HandClock
        total={total} onTotal={(next) => setTotal(goal === "round" ? Math.max(start, next) : next)} step={intro.step} buttons={false} disabled={there}
        overlay={overlayFor(intro.show, total)} pulse={!there && total === start ? hand : null} spin={intro.show.spin} testId="tick-meet-clock"
      />
      {there && <Cuckoo />}
      <Caption intro={intro} total={total} />
    </div>
  );
}

function TickStage({ intro, beat, still, onDid }: { intro: TickIntro } & ShowStageProps) {
  const scene = intro.beats[beat];
  if (scene.goal !== undefined) return <Turn key={beat} intro={intro} scene={scene} onDid={onDid} />;
  return <Film key={beat} intro={intro} scene={scene} still={still} />;
}

export function TickMeet({ intro, ...show }: OpeningProps & { intro: TickIntroKey }) {
  const data = TICK_INTROS[intro] ?? TICK_INTROS.hands;
  const [beats] = useState(() => paced(data.beats, filmMs));
  return <ShowPlayer {...show} title={data.title} beats={beats} testId="tick-meet" stage={(stage) => <TickStage intro={data} {...stage} />} />;
}
