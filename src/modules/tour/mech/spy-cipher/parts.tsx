// The gadget's parts: the amber screen with its coded cells, the order chip, the
// key card, the number strip and the letter pad.
import type { CSSProperties, ReactNode } from "react";
import { ALPHABET, slotLengths, wordStarts, type KeyEntry, type SignId, type Slots, type SpyCipherPayload } from "../../../../engine/mech/spy-cipher/code";
import { SPYCIPHER } from "../../../../strings/mech/spy-cipher";
import { codeName } from "./names";
import { Sign } from "./Signs";
import { TurnArrow } from "./Wheel";

type Kind = SpyCipherPayload["kind"];

const nth = (i: number) => ({ "--i": i }) as CSSProperties;

/** A coded token: a drawn sign, or a number / letter stamped on a brass plate. */
export function Token({ kind, token }: { kind: Kind; token: string }) {
  return <span className={`spy-cipher-token is-${kind}`}>{kind === "signs" ? <Sign id={token as SignId} /> : token}</span>;
}

/** One split-flap window: a new letter flips in. */
export function Flap({ letter }: { letter: string | null }) {
  return <span className="spy-cipher-flap">{letter && <b key={letter}>{letter}</b>}</span>;
}

/** What the wheel has to do: "turn by 2", or the clue shown just as it looks on the wheel. */
export function OrderChip({ payload }: { payload: Pick<SpyCipherPayload, "turn" | "clue"> }) {
  const { clue, turn } = payload;
  if (clue) {
    return (
      <span className="spy-cipher-order" role="img" aria-label={SPYCIPHER.orderClue(clue.plain, clue.code)}>
        <span className="spy-cipher-token is-wheel">{clue.code}</span><span className="spy-cipher-order-real">{clue.plain}</span>
      </span>
    );
  }
  if (!turn) return null;
  return <span className="spy-cipher-order is-turn" role="img" aria-label={SPYCIPHER.orderTurn(turn)}><TurnArrow /><b>{turn}</b></span>;
}

interface ScreenProps {
  payload: SpyCipherPayload;
  slots: Slots;
  cursor: number;
  disabled: boolean;
  onClear: (index: number) => void;
}

/** Slots grouped by word; `tokens` sit on top of them unless the code runs backwards. */
function SlotWords({ payload, slots, cursor, disabled, onClear }: ScreenProps) {
  const lengths = slotLengths(payload);
  const starts = wordStarts(lengths);
  return lengths.map((length, w) => {
    const start = starts[w];
    return (
      <span className="spy-cipher-word" key={start}>
        {slots.slice(start, start + length).map((letter, i) => {
          const token = payload.words[w][payload.backwards ? length - 1 - i : i];
          const at = start + i;
          const code = payload.backwards ? "" : codeName(payload.kind, token);
          return (
            <button
              key={at} type="button" data-testid={`spy-cipher-slot-${at}`} disabled={disabled} onClick={() => onClear(at)}
              className={`spy-cipher-cell${at === cursor ? " is-next" : ""}`}
              aria-label={letter ? SPYCIPHER.filledSlot(at + 1, code, letter) : SPYCIPHER.emptySlot(at + 1, code)}
            >
              {!payload.backwards && <Token kind={payload.kind} token={token} />}
              <Flap letter={letter} />
            </button>
          );
        })}
      </span>
    );
  });
}

export function Screen(props: ScreenProps) {
  const { payload, slots } = props;
  const full = slots.every(Boolean);
  return (
    <div className={`spy-cipher-screen is-${payload.kind}${payload.backwards ? " is-backwards" : ""}${payload.words.length > 1 ? " is-two-words" : ""}`} role="group" aria-label={SPYCIPHER.message}>
      {payload.kind === "wheel" && <OrderChip payload={payload} />}
      {payload.backwards && <BackwardsRow tokens={payload.words[0]} />}
      <div className="spy-cipher-words"><SlotWords {...props} /></div>
      {full && <span className="spy-cipher-sweep" aria-hidden="true" />}
    </div>
  );
}

/** The coded signs with a long arrow that runs from the last one to the first. */
export function BackwardsRow({ tokens, children }: { tokens: readonly string[]; children?: (index: number) => ReactNode }) {
  return (
    <span className="spy-cipher-back">
      <span className="spy-cipher-back-row">{tokens.map((token, i) => <span key={i} className="spy-cipher-back-cell"><Token kind="signs" token={token} />{children?.(i)}</span>)}</span>
      <span className="spy-cipher-back-way" aria-hidden="true">
        <svg viewBox="0 0 24 16"><path d="M10 2L3 8L10 14M4 8H24" /></svg><i /><b>{SPYCIPHER.start}</b>
      </span>
    </span>
  );
}

export function KeyCard({ entries, lit }: { entries: readonly KeyEntry[]; lit?: string }) {
  return (
    <ul className="spy-cipher-card" aria-label={SPYCIPHER.keyCard} style={{ "--cols": Math.ceil(entries.length / 2) } as CSSProperties}>
      {entries.map(({ sign, letter }) => (
        <li key={sign} className={lit === letter ? "is-lit" : undefined} aria-label={SPYCIPHER.keyEntry(SPYCIPHER.signs[sign], letter)}>
          <Sign id={sign} /><b>{letter}</b>
        </li>
      ))}
    </ul>
  );
}

export function NumberStrip({ blanks = [] }: { blanks?: readonly string[] }) {
  return (
    <ol className="spy-cipher-strip" aria-label={SPYCIPHER.strip}>
      {[...ALPHABET].map((letter, i) => {
        const blank = blanks.includes(letter);
        const n = String(i + 1);
        return (
          <li key={letter} className={blank ? "is-blank" : undefined} aria-label={blank ? SPYCIPHER.blank(n) : SPYCIPHER.keyEntry(n, letter)}>
            <i>{n}</i><b>{blank ? "?" : letter}</b>
          </li>
        );
      })}
    </ol>
  );
}

interface PadProps {
  letters: readonly string[];
  disabled: boolean;
  onLetter: (letter: string) => void;
  onErase: () => void;
}

export function Pad({ letters, disabled, onLetter, onErase }: PadProps) {
  return (
    <div className="spy-cipher-pad" role="group" aria-label={SPYCIPHER.pad}>
      {letters.map((letter, i) => (
        <button key={letter} type="button" className="spy-cipher-key" style={nth(i)} aria-label={SPYCIPHER.type(letter)} data-testid={`spy-cipher-key-${letter}`} disabled={disabled} onClick={() => onLetter(letter)}>{letter}</button>
      ))}
      <button type="button" className="spy-cipher-key is-erase" style={nth(letters.length)} aria-label={SPYCIPHER.erase} data-testid="spy-cipher-erase" disabled={disabled} onClick={onErase}>
        <svg viewBox="0 0 32 24" aria-hidden="true"><path d="M11 3H27Q30 3 30 6V18Q30 21 27 21H11L2 12Z" /><path d="M15 8L23 16M23 8L15 16" /></svg>
      </button>
    </div>
  );
}
