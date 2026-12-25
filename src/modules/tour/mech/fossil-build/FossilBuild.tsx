// fossil-build — the puzzle, the solved view on the "Almost" sheet and the opening demo.
import { useCallback, useEffect, useRef, useState } from "react";
import { fossilSfx } from "../../../../engine/feedback/fossilSfx";
import { serialiseBuild, type FossilBuildPayload } from "../../../../engine/mech/fossil-build";
import { DinoArt } from "../../../../ui/dino/DinoArt";
import { SPECIES } from "../../../../ui/dino/species";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";
import { Board, type BoardProps } from "./Board";
import { useBuild, type BuildSetup } from "./useBuild";

/** Time to change your mind after the last bone is down. */
const SETTLE = 900;
const STAND = 1150;

/** Runs `done` once the finished skeleton has stood up; picking a bone up again in time stops it. */
function useStandUp(ready: boolean, done: () => void) {
  const [standing, setStanding] = useState(false);
  const latest = useRef(done);
  useEffect(() => { latest.current = done; });
  useEffect(() => {
    if (!ready || standing) return undefined;
    const timer = window.setTimeout(() => setStanding(true), SETTLE);
    return () => window.clearTimeout(timer);
  }, [ready, standing]);
  useEffect(() => {
    if (!standing) return undefined;
    const steps: [number, () => void][] = [[260, () => fossilSfx.stomp(0)], [560, () => fossilSfx.stomp(1)], [680, () => fossilSfx.roar()], [STAND, () => latest.current()]];
    const timers = steps.map(([ms, run]) => window.setTimeout(run, ms));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [standing]);
  return { standing, sitDown: useCallback(() => setStanding(false), []) };
}

export function FossilBuildExercise({ payload, disabled, onSubmit }: MechExerciseProps<FossilBuildPayload>) {
  const { spots, tray, level } = payload;
  const [locked, setLocked] = useState(false);
  const build = useBuild(payload, disabled || locked);
  const { standing } = useStandUp(build.full && build.idle && !disabled, () => {
    onSubmit(serialiseBuild(spots, (spot) => tray[build.placed[spot]?.index ?? -1]));
  });
  if (standing && !locked) setLocked(true);
  return <Board setup={payload} build={build} plain={level > 1} phase={standing ? "standing" : "build"} disabled={disabled} />;
}

export function FossilBuildTeach({ payload }: MechTeachProps<FossilBuildPayload>) {
  const { name, say } = SPECIES[payload.species];
  return (
    <div className="fossil-build-teach">
      <div className="fossil-build-fade">
        <DinoArt species={payload.species} look="bones" />
        <DinoArt species={payload.species} look="alive" lively />
      </div>
      <p><b>{name}</b> <span>{say}</span></p>
    </div>
  );
}

const DEMO: BuildSetup[] = [
  { species: "trex", spots: ["skull", "ribs", "leg", "tail"], tray: [{ species: "trex", bone: "leg" }, { species: "trex", bone: "skull" }, { species: "trex", bone: "tail" }, { species: "trex", bone: "ribs" }] },
  { species: "stegosaurus", spots: ["skull", "ribs", "leg", "tail", "crest"], tray: [{ species: "stegosaurus", bone: "tail" }, { species: "stegosaurus", bone: "crest" }, { species: "stegosaurus", bone: "leg" }, { species: "stegosaurus", bone: "skull" }, { species: "stegosaurus", bone: "ribs" }] },
];

/** Bones fly into place by themselves until the child takes over; then it waits for them. */
export function FossilBuildDemo({ level, onPlay }: MechDemoProps) {
  const setup = DEMO[level > 1 ? 1 : 0];
  const [phase, setPhase] = useState<BoardProps["phase"]>("build");
  const [mine, setMine] = useState(false);
  const takeOver = () => { if (!mine) { setMine(true); onPlay(); } };
  const build = useBuild(setup, phase !== "build", takeOver);
  const { full, idle, placed, put, reset } = build;
  const right = setup.spots.every((spot) => setup.tray[placed[spot]?.index ?? -1]?.bone === spot);
  const { standing, sitDown } = useStandUp(full && idle && phase === "build", () => setPhase(right ? "alive" : "standing"));

  useEffect(() => {
    if (mine || standing || phase !== "build") return undefined;
    const next = setup.spots.find((spot) => !placed[spot]);
    if (!next) return undefined;
    const timer = window.setTimeout(() => put(setup.tray.findIndex((loose) => loose.bone === next), next, null), 950);
    return () => window.clearTimeout(timer);
  }, [mine, standing, phase, placed, put, setup]);

  useEffect(() => {
    if (phase === "build") return undefined;
    const timer = window.setTimeout(() => { reset(); sitDown(); setMine(false); setPhase("build"); }, phase === "alive" ? 2600 : 500);
    return () => window.clearTimeout(timer);
  }, [phase, reset, sitDown]);

  const shown = phase === "build" && standing ? "standing" : phase;
  return <div className="fossil-build-demo"><Board setup={setup} build={build} plain={level > 1} phase={shown} disabled={false} /></div>;
}
