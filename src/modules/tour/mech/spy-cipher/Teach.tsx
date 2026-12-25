// The "Almost — look at this." view: sign -> letter links light up one by one.
import { decode, readToken, wordStarts, type SpyCipherPayload } from "../../../../engine/mech/spy-cipher/code";
import type { CSSProperties } from "react";
import type { MechTeachProps } from "../contract";
import { OrderChip, Token } from "./parts";
import "./spy-cipher.css";

export function SpyCipherTeach({ payload }: MechTeachProps<SpyCipherPayload>) {
  const count = payload.words.flat().length;
  const starts = wordStarts(payload.words.map((word) => word.length));
  return (
    <div className="spy-cipher-teach">
      {payload.kind === "wheel" && <OrderChip payload={payload} />}
      <div className="spy-cipher-links">
        {payload.words.map((word, w) => {
          const start = starts[w];
          return (
            <span className="spy-cipher-word" key={w}>
              {word.map((token, i) => {
                const order = payload.backwards ? count - 1 - start - i : start + i;
                return (
                  <span key={i} className="spy-cipher-link" style={{ "--i": order } as CSSProperties}>
                    <Token kind={payload.kind} token={token} />
                    <svg viewBox="0 0 16 20" aria-hidden="true"><path d="M8 1V15M2.5 10L8 16L13.5 10" /></svg>
                    <span className="spy-cipher-flap"><b>{readToken(payload, token)}</b></span>
                  </span>
                );
              })}
            </span>
          );
        })}
      </div>
      {payload.backwards && (
        <span className="spy-cipher-reads" style={{ "--i": count } as CSSProperties}>
          <svg viewBox="0 0 34 16" aria-hidden="true"><path d="M10 2L3 8L10 14M4 8H32" /></svg>
          <strong>{decode(payload)}</strong>
        </span>
      )}
    </div>
  );
}
