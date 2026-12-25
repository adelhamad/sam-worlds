// The lesson's opening: a small dinosaur shadow strolls over the mud in a
// pattern, waits, and the child may tap where it steps next.
import { useEffect, useState, type CSSProperties } from "react";
import { fossilSfx } from "../../../../engine/feedback/fossilSfx";
import { FOSSILTRACKS } from "../../../../strings/mech/fossil-tracks";
import { tourSound } from "../../exercises/shared";
import type { MechDemoProps } from "../contract";
import { groovesOf, trailPrints } from "./prints";
import { TracksBoard } from "./TracksBoard";

const SIZE = 5;
const STROLLS = [
  [20, 21, 16, 17, 12, 13, 8, 9, 4],
  [0, 5, 6, 11, 12, 17, 18, 23, 24],
  [24, 19, 18, 13, 12, 7, 6, 1, 0],
];
/** After this many prints the pattern is clear: wait for the child. */
const CLEAR = 5;
const STEP_MS = 700;
const WAIT_MS = 2600;
const HOLD_MS = 2000;

function DinoShadow({ sq, left }: { sq: number; left: boolean }) {
  const place = { "--x": sq % SIZE, "--y": Math.floor(sq / SIZE) } as CSSProperties;
  return (
    <div className="ft-dino" style={place}>
      <svg key={sq} viewBox="0 0 100 100" aria-hidden="true">
        <g transform={left ? "translate(100 0) scale(-1 1)" : undefined}>
          <path d="M4 58 C16 66 24 58 33 50 C42 42 52 44 57 38 C62 30 58 12 72 8 C86 4 97 13 95 23 C94 31 84 32 78 32 C77 42 79 52 76 62 C75 69 74 74 74 84 C74 90 62 90 62 84 L61 74 C55 76 49 76 44 74 L43 84 C43 90 31 90 31 84 L31 72 C18 74 6 70 4 58 Z" />
          <circle cx="80" cy="17" r="5" className="ft-dino-eye" /><circle cx="81.5" cy="17" r="2.4" />
          <path d="M80 26 C84 28 88 27 91 24" className="ft-dino-smile" />
        </g>
      </svg>
    </div>
  );
}

export function FossilTracksDemo({ onPlay }: MechDemoProps) {
  const [walk, setWalk] = useState({ round: 0, at: 0 });
  const [played, setPlayed] = useState(0);
  const path = STROLLS[walk.round % STROLLS.length];
  const { at } = walk;
  const last = path.length - 1;
  const next = at < last ? path[at + 1] : null;
  const waiting = next !== null && at >= CLEAR - 1;

  useEffect(() => {
    const pause = waiting ? WAIT_MS : STEP_MS;
    const wait = at === last ? HOLD_MS : pause;
    const id = window.setTimeout(() => setWalk((now) => (at === last ? { round: now.round + 1, at: 0 } : { ...now, at: at + 1 })), wait);
    return () => window.clearTimeout(id);
  }, [at, last, waiting, walk.round]);

  const tap = (sq: number) => {
    if (sq !== next) {
      tourSound.nudge();
      return;
    }
    fossilSfx.stomp(at);
    setWalk({ ...walk, at: at + 1 });
    setPlayed((n) => n + 1);
    onPlay();
  };

  const trail = path.slice(0, at + 1);
  // the very first print already looks where the walk goes
  const prints = trailPrints({ foot: "three", trail: path }, SIZE).slice(0, at + 1);
  return (
    <div className="fossil-tracks-demo">
      <TracksBoard size={SIZE} prints={prints.map((print) => ({ ...print, id: `${walk.round}-${print.id}` }))} grooves={groovesOf(trail)} onSquare={tap} shake={played} className="is-demo">
        {waiting && <span key={next} className="ft-glow" style={{ "--x": next % SIZE, "--y": Math.floor(next / SIZE) } as CSSProperties} />}
        <DinoShadow key={walk.round} sq={path[at]} left={path[last] % SIZE < path[0] % SIZE} />
      </TracksBoard>
      <p className={`fossil-tracks-try ${waiting && played === 0 ? "" : "is-quiet"}`}>{FOSSILTRACKS.tryIt}</p>
    </div>
  );
}
