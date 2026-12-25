// The kitchen joke of the film "exact": Pogo does what he is told — the whole
// jar lands on the loaf.
import { FILMS2 } from "../../../../../strings/print/films2";
import { Pogo } from "../../../../../ui/tour/Pogo";
import { Bubble } from "./bits";

const INK = { stroke: "#3a1c10", strokeWidth: 3.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export function Kitchen({ step }: { step: "ready" | "said" | "done" }) {
  const done = step === "done";
  return (
    <span className="pl-lt-kitchen">
      <span className="pl-lt-chat is-top">{step !== "ready" && <Bubble mine>{FILMS2.exact.said}</Bubble>}{done && <Bubble>{FILMS2.exact.did}</Bubble>}</span>
      <span className="pl-lt-cook"><Pogo mood={done ? "proud" : "beckon"} size={170} className="pl-lt-mini" replayKey={step} /></span>
      <svg className="pl-lt-table" viewBox="0 0 320 170" aria-hidden="true">
        <path d="M0 108h320v62H0z" fill="#a9653a" /><path d="M0 108h320v12H0z" fill="#d18a55" /><path d="M30 136h70M150 148h90M250 134h50" stroke="#8a4d29" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="200" cy="116" rx="84" ry="10" fill="#fff8ea" stroke="#d9cdb8" strokeWidth="3" />
        <g className={`pl-lt-loaf ${done ? "is-squashed" : ""}`}>
          <path d="M136 112c-10-4-10-22 0-26-4-22 22-32 64-32s68 10 64 32c10 4 10 22 0 26z" fill="#e0a052" {...INK} />
          <path d="M168 62l-8 18M198 58l-6 20M228 60l-4 18" stroke="#b9713a" strokeWidth="5" strokeLinecap="round" /><path d="M150 78c4-8 14-12 26-13" stroke="#ffe0ae" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
        <g className={`pl-lt-jar ${done ? "is-on-bread" : ""}`}>
          <path d="M28 58h56c6 4 8 10 8 18v28c0 6-4 9-9 9H29c-5 0-9-3-9-9V76c0-8 2-14 8-18z" fill="#dff0ff" {...INK} />
          <path d="M24 74h64v28c0 5-3 8-7 8H31c-4 0-7-3-7-8z" fill="#ff5d73" /><path d="M32 80v18" stroke="#ffb3bf" strokeWidth="5" strokeLinecap="round" />
          <rect x="42" y="80" width="32" height="20" rx="5" fill="#fff8ea" /><path d="M58 95c-8-5-8-11-3-11 2 0 3 1 3 2 0-1 1-2 3-2 5 0 5 6-3 11z" fill="#ff5d73" />
          <rect x="24" y="44" width="64" height="15" rx="5" fill="#ffc34d" {...INK} />
        </g>
        {done && <g className="pl-lt-thud" stroke="#ffd166" strokeWidth="5" strokeLinecap="round"><path d="M126 52l-16-10M274 52l16-10M118 72l-20-2M282 72l20-2" /></g>}
      </svg>
    </span>
  );
}
