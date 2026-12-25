// spy-suspect — the hide-and-seek board. The child folds down everyone a clue
// rules out; CHECK lights up when exactly one friend is left standing. The
// widget never says whether that one is the hiding friend.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { spySfx } from "../../../../engine/feedback/spySfx";
import { suspectAnswer, type SpySuspectPayload } from "../../../../engine/mech/spy-suspect";
import { fits, type Clue } from "../../../../engine/mech/spy-suspect/clues";
import type { Suspect } from "../../../../engine/mech/spy-suspect/looks";
import { SPYSUSPECT } from "../../../../strings/mech/spy-suspect";
import { useDraft, useTimers } from "../../exercises/shared";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";
import { Card, ClueStrip, Notes } from "./Board";
import "./spy-suspect.css";

const toggled = (down: number[], i: number) => (down.includes(i) ? down.filter((n) => n !== i) : [...down, i]);

export function SpySuspectExercise({ payload, disabled, onDraft }: MechExerciseProps<SpySuspectPayload>) {
  const { suspects, cols, clues } = payload;
  const [down, setDown] = useState<number[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const later = useTimers();
  const standing = suspects.map((_, i) => i).filter((i) => !down.includes(i));
  const rows = Math.ceil(suspects.length / cols);
  useDraft(onDraft, suspectAnswer(standing));

  const flip = (i: number) => {
    if (disabled) return;
    const next = toggled(down, i);
    spySfx.flip();
    if (suspects.length - next.length === 1) later(spySfx.shutter, 320);
    setDown(next);
  };

  return (
    <div className="spy-suspect" style={{ "--cols": cols, "--rows": rows } as CSSProperties}>
      <Notes clues={clues} cols={cols} rows={rows} active={active} onRead={setActive} />
      <div className="spy-suspect-board" role="group" aria-label={SPYSUSPECT.board}>
        {suspects.map((who, i) => (
          <Card key={i} who={who} nth={i} down={down.includes(i)} last={standing.length === 1 && standing[0] === i}
            disabled={disabled} onFlip={() => flip(i)} />
        ))}
        <span className="spy-suspect-left" aria-live="polite">{SPYSUSPECT.left(standing.length)}</span>
      </div>
    </div>
  );
}

/** Who is folded down once the first `step` clues are read. */
function ruledOut(board: { suspects: Suspect[]; cols: number }, clues: Clue[], step: number): number[] {
  return board.suspects.map((_, i) => i).filter((i) => clues.slice(0, step).some((clue) => !fits(board, i, clue)));
}

const READ_MS = 1300;
const FOLD_MS = 1100;
const HOLD_MS = 3200;

export function SpySuspectTeach({ payload }: MechTeachProps<SpySuspectPayload>) {
  const { suspects, cols, clues } = payload;
  // Two beats per clue (read it, fold), then the friend waves; then again.
  const [beat, setBeat] = useState(0);
  const last = clues.length * 2;
  useEffect(() => {
    const hold = beat % 2 === 0 ? READ_MS : FOLD_MS;
    const timer = window.setTimeout(() => setBeat((n) => (n >= last ? 0 : n + 1)), beat === last ? HOLD_MS : hold);
    return () => window.clearTimeout(timer);
  }, [beat, last]);
  const found = beat === last;
  const down = ruledOut(payload, clues, Math.floor((beat + 1) / 2));
  const rows = Math.ceil(suspects.length / cols);
  return (
    <div className="spy-suspect-teach" style={{ "--cols": cols, "--rows": rows } as CSSProperties}>
      <ClueStrip key={found ? "found" : Math.floor(beat / 2)} clue={clues[Math.min(clues.length - 1, Math.floor(beat / 2))]} cols={cols} rows={rows} found={found} />
      <div className="spy-suspect-board">
        {suspects.map((who, i) => (
          <Card key={i} who={who} nth={i} down={down.includes(i)} last={false} wave={found && !down.includes(i)} />
        ))}
      </div>
    </div>
  );
}

const DEMO_FRIENDS: Suspect[] = [
  { alien: false, skin: 3, style: 2, hair: "black", coat: "yellow", hat: null, extras: ["glasses"] },
  { alien: true, skin: 0, style: 0, hair: "orange", coat: "blue", hat: "top", extras: [] },
  { alien: false, skin: 0, style: 1, hair: "yellow", coat: "red", hat: null, extras: ["scarf"] },
];
const DEMO_CLUE: Clue = { k: "has", a: "hat" };
/** What is folded at each step of the loop, and for how long. */
const DEMO_STEPS: { down: number[]; ms: number }[] = [
  { down: [], ms: 1700 }, { down: [0], ms: 900 }, { down: [0, 2], ms: 2800 },
];
const IDLE_MS = 4500;

export function SpySuspectDemo({ onPlay }: MechDemoProps) {
  const [step, setStep] = useState(0);
  // The child's own cards; null while the demo plays by itself.
  const [mine, setMine] = useState<number[] | null>(null);
  const idle = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (mine) return;
    const timer = window.setTimeout(() => setStep((n) => (n + 1) % DEMO_STEPS.length), DEMO_STEPS[step].ms);
    return () => window.clearTimeout(timer);
  }, [step, mine]);
  useEffect(() => () => window.clearTimeout(idle.current), []);

  const down = mine ?? DEMO_STEPS[step].down;
  const flip = useCallback((i: number) => {
    spySfx.flip();
    onPlay();
    setMine(toggled(down, i));
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => { setMine(null); setStep(0); }, IDLE_MS);
  }, [down, onPlay]);
  const alone = down.length === DEMO_FRIENDS.length - 1;
  return (
    <div className="spy-suspect-demo" style={{ "--cols": 3, "--rows": 1 } as CSSProperties}>
      <ClueStrip clue={DEMO_CLUE} cols={3} rows={1} found={false} />
      <div className="spy-suspect-board">
        {DEMO_FRIENDS.map((who, i) => (
          <Card key={i} who={who} nth={i} down={down.includes(i)} last={alone && !down.includes(i)} wave={alone && i === 1 && !down.includes(1)} onFlip={() => flip(i)} />
        ))}
      </div>
    </div>
  );
}
