// The stage of a Code Lab show: a small grid and a program. Pogo runs it, a
// ghost reads it, or the child steers, points, repairs, counts. The beats are
// DATA (content/code/intros.ts); the rhythm belongs to ShowPlayer.
import { useState } from "react";
import { paced } from "../../../content/showBeats";
import { CODE_INTROS, type CodeIntro, type CodeScene } from "../../../content/code/intros";
import type { CodeBlock, CodeIntroKey, Dir } from "../../../engine/code/types";
import { ShowPlayer } from "../show/ShowPlayer";
import type { OpeningProps, ShowStageProps } from "../show/types";
import { BlockPalette } from "./BlockPalette";
import { CodeGridView } from "./CodeGridView";
import { RepeatIcon } from "./CodeGlyphs";
import { DIRS, isLoop, runSteps, stepDelay, withArrow } from "./codeRun";
import { codeSound } from "./codeSound";
import { Moth } from "./Moth";
import { ProgramTrack } from "./ProgramTrack";
import { useSteer } from "./useSteer";
import { activeRef, poseOf, starsLeft, useLoopRun, useRun, type PogoPose, type RunState } from "./useRun";
import "../../../ui/tour/tour-base.css";
import "./codeMeet.css";

/** Repeat counts to choose from: too few, too few, just right. */
const COUNTS = [1, 2, 3];

interface LookProps {
  scene: CodeScene;
  still: boolean;
  onDid: () => void;
}

const rest = (at: number): PogoPose => ({ at, dir: null, hop: 0, bonk: false, mood: "idle" });
const wonBy = (run: RunState) => run.status === "done" && (run.steps.at(-1)?.won ?? false);
/** The ending of a run at once (reduced motion). */
const settled = (run: RunState, still: boolean): RunState => (still && run.steps.length ? { ...run, k: run.steps.length, status: "done" } : run);

const LEAD_MS = 900;

/** The program as it runs in this beat (the bug still in it). */
function shownProgram({ program, bug }: CodeScene): CodeBlock[] {
  return bug ? withArrow(program, bug.key, bug.dir) : program;
}

function filmMs(scene: CodeScene): number {
  if (scene.look !== "run" && scene.look !== "ghost") return 0;
  const steps = runSteps(scene.grid, shownProgram(scene));
  return steps.reduce((sum, _step, k) => sum + stepDelay(k, steps.length), LEAD_MS + 700);
}

/** Pogo (or his ghost) plays the program, over and over. */
function Film({ scene, still }: LookProps) {
  const { grid, look, bug } = scene;
  const program = shownProgram(scene);
  const [first, setFirst] = useState(true);
  const lastStep = runSteps(grid, program).length - 1;
  const loop = useLoopRun(grid, program, {
    on: look !== "still" && program.length > 0, lead: LEAD_MS, pause: still ? 60000 : 1900,
    onStep: (step, k) => {
      if (still || !first) return; // sounds only the first time round
      if (step.to === null) codeSound.bonk();
      else if (step.won) codeSound.win();
      else codeSound.step(k);
      if (k === lastStep) setFirst(false);
    },
  });
  const run = settled(loop, still);
  const pose = poseOf(run, grid.start);
  const ghost = look === "ghost";
  return (
    <div className={`cd ${program.length > 5 ? "is-long" : ""}`}>
      <CodeGridView
        grid={grid} pogo={ghost ? rest(grid.start) : pose} ghost={ghost && run.k > 0 ? { ...pose, mood: "idle" } : null}
        pin={ghost && run.status === "done" ? pose.at : null} stars={starsLeft(grid, run)} won={wonBy(run)} className="cd-grid"
      />
      {program.length > 0 && (
        <div className={`cd-code ${scene.moth ? "has-moth" : ""}`}>
          <ProgramTrack program={program} mode="read" active={activeRef(run)} marks={scene.mark && bug ? { [bug.key]: "edit" } : undefined} className="cd-track" />
          {scene.moth && <Moth />}
        </div>
      )}
    </div>
  );
}

/** His arrows move Pogo at once; reaching the flag is his little program. */
function Steer({ scene, onDid, onProgram }: LookProps & { onProgram: (program: Dir[]) => void }) {
  const toy = useSteer(scene.grid, (program) => {
    onProgram(program);
    onDid();
  });
  return (
    <div className="cd is-steer">
      <CodeGridView grid={scene.grid} pogo={toy.pose} stars={toy.stars} won={toy.won} className="cd-grid" />
      <div className="cd-code">
        <ProgramTrack program={toy.program} mode="mini" className="cd-track" />
        <BlockPalette loops={[]} onArrow={toy.tap} onLoop={() => undefined} disabled={toy.won} />
      </div>
    </div>
  );
}

/** Read the arrows, tap the square; Pogo runs it to check. */
function Guess({ scene, onDid }: LookProps) {
  const { grid, program } = scene;
  const { run, play, stop } = useRun();
  const [pin, setPin] = useState<number | null>(null);
  const tap = (sq: number) => {
    if (run.status === "running") return;
    stop();
    setPin(sq);
    codeSound.add();
    play(grid, program, {
      lead: 700,
      onStep: (step, k) => (step.to === null ? codeSound.bonk() : codeSound.step(k)),
      onEnd: (steps) => { if (steps.at(-1)?.to === sq) onDid(); },
    });
  };
  const pose = poseOf(run, grid.start);
  const right = run.status === "done" && pose.at === pin;
  return (
    <div className="cd">
      <CodeGridView grid={grid} pogo={{ ...pose, mood: right ? "happy" : "idle" }} pin={pin} onSquare={tap} disabled={right || run.status === "running"} className="cd-grid" />
      <ProgramTrack program={program} mode="read" active={activeRef(run)} className="cd-track" />
    </div>
  );
}

/** Turn the odd arrow, a quarter at a time; when it is right, Pogo sets off. */
function Fix({ scene, onDid }: LookProps) {
  const { grid, program, bug } = scene;
  const { run, play } = useRun();
  const [dir, setDir] = useState<Dir | undefined>(bug?.dir);
  const [turns, setTurns] = useState(0);
  if (!bug || !dir) return null;
  const right = program[Number(bug.key)];
  const turn = (key: string) => {
    if (run.status !== "idle" || dir === right) return;
    if (key !== bug.key) {
      codeSound.nudge(); // this one is fine
      return;
    }
    const next = DIRS[(DIRS.indexOf(dir) + 1) % DIRS.length];
    codeSound.add();
    setDir(next);
    setTurns(turns + 1);
    if (next !== right) return;
    play(grid, program, { lead: 700, onStep: (step, k) => (step.won ? codeSound.win() : codeSound.step(k)), onEnd: onDid });
  };
  return (
    <div className="cd is-fix">
      <CodeGridView grid={grid} pogo={poseOf(run, grid.start)} won={wonBy(run)} className="cd-grid" />
      <ProgramTrack
        program={withArrow(program, bug.key, dir)} mode="edit" active={activeRef(run)} marks={{ [bug.key]: dir === right ? "fixed" : "edit" }}
        shuffle={turns > 0 ? { key: bug.key, n: turns } : null} onArrow={turn} className="cd-track"
      />
    </div>
  );
}

/** Pick how many times the loop goes round; Pogo tries it at once. */
function Count({ scene, onDid }: LookProps) {
  const { grid, program } = scene;
  const { run, play } = useRun();
  const [times, setTimes] = useState<number | null>(null);
  const shown = (n: number): CodeBlock[] => program.map((block) => (isLoop(block) ? { ...block, times: n } : block));
  const pick = (n: number) => {
    if (run.status === "running") return;
    setTimes(n);
    codeSound.run();
    play(grid, shown(n), {
      lead: 500,
      onStep: (step, k) => (step.won ? codeSound.win() : codeSound.step(k)),
      onEnd: (steps) => { if (steps.at(-1)?.won) onDid(); },
    });
  };
  const won = wonBy(run);
  return (
    <div className="cd is-count">
      <CodeGridView grid={grid} pogo={poseOf(run, grid.start)} won={won} className="cd-grid" />
      <div className="cd-code">
        <ProgramTrack program={shown(times ?? 1)} mode="read" active={activeRef(run)} className="cd-track" />
        <div className="cd-counts">
          {COUNTS.map((n) => (
            <button key={n} type="button" className={`cp-loop-key ${times === n ? "is-picked" : ""}`} disabled={won || run.status === "running"} onClick={() => pick(n)} data-testid={`meet-times-${n}`}>
              <RepeatIcon />
              <span>×{n}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function CodeStage({ intro, beat, still, onDid, mine, onProgram }: { intro: CodeIntro; mine: Dir[]; onProgram: (program: Dir[]) => void } & ShowStageProps) {
  const scene = intro.beats[beat];
  const look = { scene, still, onDid };
  switch (scene.look) {
    case "steer": return <Steer key={beat} {...look} onProgram={onProgram} />;
    case "guess": return <Guess key={beat} {...look} />;
    case "fix": return <Fix key={beat} {...look} />;
    case "count": return <Count key={beat} {...look} />;
    case "mine": return <Film key={beat} {...look} scene={{ ...scene, look: "run", program: mine.length ? mine : scene.program }} />;
    default: return <Film key={beat} {...look} />;
  }
}

export function CodeMeet({ intro, ...show }: OpeningProps & { intro: CodeIntroKey }) {
  const data = CODE_INTROS[intro] ?? CODE_INTROS.sequence;
  const [beats] = useState(() => paced(data.beats, filmMs));
  const [mine, setMine] = useState<Dir[]>([]);
  return (
    <ShowPlayer
      {...show} title={data.title} beats={beats} testId="code-meet"
      stage={(stage) => <CodeStage intro={data} mine={mine} onProgram={setMine} {...stage} />}
    />
  );
}
