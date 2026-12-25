// spy-cipher — decode the secret message with a key card, a number strip or the code wheel.
import { useState } from "react";
import { cipherAnswer, clearSlot, eraseLetter, slotLengths, startWriting, writeLetter, type SpyCipherPayload, type Writing } from "../../../../engine/mech/spy-cipher/code";
import { spySfx } from "../../../../engine/feedback/spySfx";
import { useDraft } from "../../exercises/shared";
import type { MechExerciseProps } from "../contract";
import { KeyCard, NumberStrip, Pad, Screen } from "./parts";
import { Wheel } from "./Wheel";
import "./spy-cipher.css";

export { SpyCipherDemo } from "./Demo";
export { SpyCipherTeach } from "./Teach";

export function SpyCipherExercise({ payload, disabled, onDraft }: MechExerciseProps<SpyCipherPayload>) {
  const lengths = slotLengths(payload);
  const [writing, setWriting] = useState<Writing>(() => startWriting(lengths.reduce((sum, n) => sum + n, 0)));
  const [turn, setTurn] = useState(0);
  useDraft(onDraft, cipherAnswer(lengths, writing.slots));

  const change = (next: Writing, sound: () => void) => {
    if (disabled || next === writing) return;
    sound();
    setWriting(next);
  };
  const write = (letter: string) => {
    if (writing.cursor >= 0) change(writeLetter(writing, letter), () => spySfx.key(writing.cursor));
  };
  const clear = (index: number) => change(clearSlot(writing, index), writing.slots[index] ? spySfx.undo : spySfx.click);

  return (
    <div className={`spy-cipher is-${payload.kind}`}>
      <div className="spy-cipher-case">
        <Screen payload={payload} slots={writing.slots} cursor={writing.cursor} disabled={disabled} onClear={clear} />
        {payload.keyCard && <KeyCard entries={payload.keyCard} />}
        {payload.kind === "numbers" && <NumberStrip blanks={payload.blanks} />}
        {payload.kind === "wheel" && <Wheel turn={turn} onTurn={setTurn} disabled={disabled} />}
        <Pad letters={payload.letters} disabled={disabled} onLetter={write} onErase={() => change(eraseLetter(writing), spySfx.undo)} />
      </div>
    </div>
  );
}
