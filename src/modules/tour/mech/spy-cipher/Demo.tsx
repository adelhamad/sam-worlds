// The lesson's opening: a three-letter word decodes itself on a loop. Levels 1-2:
// key entries light up and their letters flip in (tap them to write). Levels 3-4:
// the wheel clicks round and the message changes with it (turn it by hand).
import { useEffect, useRef, useState } from "react";
import { shiftLetter, type KeyEntry, type SignId, type Slots } from "../../../../engine/mech/spy-cipher/code";
import { spySfx } from "../../../../engine/feedback/spySfx";
import { SPYCIPHER } from "../../../../strings/mech/spy-cipher";
import { reducedMotion } from "../../exercises/shared";
import type { MechDemoProps } from "../contract";
import { codeName } from "./names";
import { Flap, OrderChip, Token } from "./parts";
import { Wheel } from "./Wheel";
import "./spy-cipher.css";

const WORD = [..."CAT"];
const SIGN_KEY: KeyEntry[] = [
  { sign: "moon", letter: "A" }, { sign: "eye", letter: "C" }, { sign: "gem", letter: "D" }, { sign: "bolt", letter: "O" }, { sign: "hat", letter: "T" },
];
const NUMBER_KEY = ["A", "B", "C", "S", "T"];
/** How long the demo waits after the child touched it. */
const REST = 5000;

/** Call `step` every `ms`, but not for a while after `touch()`. */
function useLoop(step: () => void, ms: number): () => void {
  const latest = useRef(step);
  const touched = useRef(-REST);
  useEffect(() => { latest.current = step; });
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (performance.now() - touched.current > REST) latest.current();
    }, ms);
    return () => window.clearInterval(timer);
  }, [ms]);
  return () => { touched.current = performance.now(); };
}

function Message({ kind, tokens, slots }: { kind: "signs" | "numbers" | "wheel"; tokens: readonly string[]; slots: Slots }) {
  const done = slots.join("") === WORD.join("");
  return (
    <div className={`spy-cipher-screen is-${kind}${done ? " is-decoded" : ""}`} data-testid="spy-cipher-demo-message">
      <span className="spy-cipher-word">
        {tokens.map((token, i) => <span key={i} className="spy-cipher-cell"><Token kind={kind} token={token} /><Flap letter={slots[i]} /></span>)}
      </span>
      {done && <span className="spy-cipher-sweep" aria-hidden="true" />}
    </div>
  );
}

function CardDemo({ level, onPlay }: MechDemoProps) {
  const kind = level === 1 ? "signs" : "numbers";
  const entries = level === 1
    ? SIGN_KEY.map(({ sign, letter }) => ({ token: sign as string, letter }))
    : NUMBER_KEY.map((letter) => ({ token: String(letter.charCodeAt(0) - 64), letter }));
  const tokenOf = (letter: string) => entries.find((entry) => entry.letter === letter)!.token;
  const [slots, setSlots] = useState<Slots>([]);
  const [pause, setPause] = useState(0);
  const padded = WORD.map((_, i) => slots[i] ?? null);
  const next = WORD[slots.length];
  const touch = useLoop(() => {
    if (slots.some((letter, i) => letter !== WORD[i])) setSlots([]);
    else if (next) setSlots([...slots, next]);
    else if (pause < 2) setPause(pause + 1);
    else { setPause(0); setSlots([]); }
  }, 1000);
  const tap = (letter: string) => {
    touch();
    spySfx.key(slots.length % WORD.length);
    onPlay();
    setPause(0);
    setSlots(slots.length >= WORD.length ? [letter] : [...slots, letter]);
  };
  return (
    <div className={`spy-cipher is-demo is-${kind}`}>
      <div className="spy-cipher-case">
        <Message kind={kind} tokens={WORD.map(tokenOf)} slots={padded} />
        <div className="spy-cipher-demo-keys">
          {entries.map(({ token, letter }) => (
            <button key={letter} type="button" className={`spy-cipher-demo-key${letter === (slots.at(-1) ?? "") && pause === 0 ? " is-lit" : ""}`} aria-label={SPYCIPHER.keyEntry(codeName(kind, token), letter)} data-testid={`spy-cipher-demo-${letter}`} onClick={() => tap(letter)}>
              {kind === "signs" ? <Token kind="signs" token={token as SignId} /> : <i>{token}</i>}<b>{letter}</b>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function WheelDemo({ level, onPlay }: MechDemoProps) {
  const goal = level === 3 ? 2 : 3;
  const [turn, setTurn] = useState(() => (reducedMotion() ? goal : 0));
  const [hold, setHold] = useState(0);
  const tokens = WORD.map((letter) => shiftLetter(letter, goal));
  const slots = tokens.map((token) => shiftLetter(token, -turn));
  const touch = useLoop(() => {
    if (turn !== goal) setTurn(turn + Math.sign(goal - turn));
    else if (hold < 4) setHold(hold + 1);
    else { setHold(0); setTurn(0); }
  }, 850);
  const byHand = (next: number) => { touch(); setHold(0); setTurn(next); onPlay(); };
  const at = turn === goal ? Math.min(hold, 3) - 1 : -1;
  const lit = at >= 0 ? { code: tokens[at], plain: WORD[at] } : undefined;
  return (
    <div className="spy-cipher is-demo is-wheel">
      <div className="spy-cipher-case">
        <Wheel turn={turn} onTurn={byHand} lit={lit} />
        <div className="spy-cipher-demo-side">
          <OrderChip payload={level === 3 ? { turn: goal } : { clue: { plain: "A", code: shiftLetter("A", goal) } }} />
          <Message kind="wheel" tokens={tokens} slots={slots} />
        </div>
      </div>
    </div>
  );
}

export function SpyCipherDemo(props: MechDemoProps) {
  return props.level <= 2 ? <CardDemo {...props} /> : <WheelDemo {...props} />;
}
