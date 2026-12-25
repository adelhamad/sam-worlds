// The opening demo: one old try, two dials; plays by itself, and the child can turn.
import type { CSSProperties } from "react";
import type { MechDemoProps } from "../contract";
import { Dial } from "./Dial";
import { Note } from "./Note";
import { Safe } from "./Safe";
import { useSafeDemo } from "./useSafeDemo";
import "./spy-safe.css";
import "./spy-safe-door.css";

export function SpySafeDemo({ onPlay }: MechDemoProps) {
  const { clues, turns, open, say, lit, pressed, turn } = useSafeDemo(onPlay);
  return (
    <div className="spy-safe-ex spy-safe-demo" style={{ "--n": 2 } as CSSProperties}>
      <p key={say} className="spy-safe-say">{say}</p>
      <Note clues={clues} lit={lit} />
      <Safe open={open}>
        {turns.map((clicks, i) => <Dial key={i} index={i} digits={clues.digits} turns={clicks} disabled={open} pressed={pressed === i} onTurn={turn} />)}
      </Safe>
    </div>
  );
}
