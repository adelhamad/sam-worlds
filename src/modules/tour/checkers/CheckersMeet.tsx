// The opening demo of a checkers lesson ("Meet the Checkers"), shown before the
// first question: teach by showing. Pogo introduces the idea, a small board
// plays it on a loop (and lets the child try), and a big button skips ahead.
import { useState, type CSSProperties } from "react";
import { CHECKERS_INTROS } from "../../../content/checkers/intros";
import type { CheckersIntroKey } from "../../../engine/checkers/types";
import { CHECKERS } from "../../../strings/checkers";
import { CheckersBoard } from "../../../ui/checkers/CheckersBoard";
import { PogoSay } from "../../../ui/tour/Pogo";
import { useCompact } from "../lesson/useCompact";
import { hasRivals } from "./missionLook";
import { useCheckersDemo } from "./useCheckersDemo";
import "../../../ui/tour/tour-base.css";
import "./checkers.css";

const M = CHECKERS.meet;

export interface CheckersMeetProps {
  /** What to demonstrate (CheckersParams.intro). */
  intro: CheckersIntroKey;
  /** Called when the child taps the start button. */
  onStart: () => void;
}

function DemoBoard({ intro, onPlay }: { intro: CheckersIntroKey; onPlay: () => void }) {
  const demo = useCheckersDemo(CHECKERS_INTROS[intro]);
  const tap = (sq: number) => {
    if (demo.dots.includes(sq)) onPlay();
    demo.tap(sq);
  };
  const drop = (from: number, to: number) => {
    onPlay();
    demo.drop(from, to);
  };
  return (
    <>
      <CheckersBoard
        board={demo.board} pieceKeys={demo.keys} dots={demo.dots} tints={demo.tints} bursts={demo.bursts}
        selected={demo.selected} onSquare={tap} draggable={demo.movable} onGrab={demo.grab} onDrop={drop}
        tray={hasRivals(CHECKERS_INTROS[intro].board)} className="ckr-meet-board"
      />
      <p className={`ckr-try ${demo.played ? "is-done" : ""}`}>
        <span className="ckr-try-dot" aria-hidden="true" />
        {M.tryIt}
      </p>
    </>
  );
}

export function CheckersMeet({ intro, onStart }: CheckersMeetProps) {
  const data = CHECKERS_INTROS[intro];
  const compact = useCompact();
  const [cheers, setCheers] = useState(0);
  return (
    <div className="tl-meet ckr-meet" data-testid="checkers-meet" data-intro={intro}>
      <PogoSay mood={cheers > 0 ? "happy" : "wave"} replayKey={cheers} size={compact ? 84 : 116} text={data.title} />
      <div className="ckr-stage">
        <DemoBoard intro={intro} onPlay={() => setCheers((n) => n + 1)} />
      </div>
      <ul className="ckr-lines">
        {data.lines.map((line, i) => (
          <li key={line} style={{ "--i": i } as CSSProperties}>{line}</li>
        ))}
      </ul>
      <button type="button" className="tbtn tbtn-go tbtn-wide ckr-start" onClick={onStart} data-testid="checkers-meet-start">
        {M.letsGo}
      </button>
    </div>
  );
}
