// "One Long Line": a pawn opened down to its first layer, and that layer drawn
// round after round — by the machine, then by his finger.
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS1 } from "../../../../../strings/print/films1";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Finger, Mark, Pin, Tag } from "../kit/art";
import { piece } from "../kit/solids";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import { steady, type Take } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { FanKey, RiceAndLine } from "./lineArt";
import "./line.css";

const T = FILMS1.line;
const VIEW: ViewOptions = { frame: 21, focus: 14, orbit: false };
const PAWN = piece("pawn", 33, 27);
const COLOUR = PLASTIC.violet;
const HOT = "#ff8a2b";

// One layer: four rounds of a fat line and a dot in the middle.
const OUT = 13.5;
const WIDE = 3;
const ROUNDS = 4;
const THICK = 1.7;

/** A piece of one round, its top edges taken off a little like a real squished line. */
function bend(round: number, from: number, to: number, z: number): Solid[] {
  const outer = OUT - round * WIDE - 0.12;
  const inner = outer - WIDE + 0.24;
  return [
    { kind: "arc", z, tall: THICK * 0.72, inner, outer, from, to },
    { kind: "arc", z: z + THICK * 0.72, tall: THICK * 0.28, inner: inner + 0.45, outer: outer - 0.45, from: from + 0.4, to: to - 0.4 },
  ];
}
const DOT = (z: number): Solid[] => [{ kind: "spin", profile: [[1.3, z], [1.3, z + THICK * 0.72], [0.85, z + THICK]] }];

/** The line drawn `turns` rounds far, starting at the front. */
function drawn(turns: number, z = 0): Solid[] {
  const out: Solid[] = [];
  for (let round = 0; round < Math.min(ROUNDS, Math.ceil(turns)); round++) {
    const part = Math.min(1, turns - round);
    if (part > 0.01) out.push(...bend(round, -90, -90 + 360 * part, z));
  }
  return turns >= ROUNDS ? [...out, ...DOT(z)] : out;
}
const WHOLE = drawn(ROUNDS);
const WHOLE_UP = drawn(ROUNDS, THICK);
const HOLE = { from: -62, to: -20 };
const HOLED: Solid[] = [...bend(0, -90, 270, 0), ...bend(1, HOLE.to, HOLE.from + 360, 0), ...bend(2, -90, 270, 0), ...bend(3, -90, 270, 0), ...DOT(0)];
const MARBLE: Solid[] = [{ kind: "ball", at: [0, 0, 0], r: 1.25 }];

/** The end of the line after so many rounds. */
function tip(turns: number, z = 0): [number, number, number] {
  const round = Math.min(ROUNDS - 1, Math.floor(turns));
  const a = ((-90 + 360 * (turns - round)) * Math.PI) / 180;
  const r = turns >= ROUNDS ? 0 : OUT - (round + 0.5) * WIDE;
  return [Math.cos(a) * r, Math.sin(a) * r, z + THICK];
}

interface Art {
  lens: boolean;
  turns: number;
  /** 1 = just laid down, 0 = cold. */
  hot: number;
  fan: boolean;
  /** Where the hint finger waits. */
  hint: boolean;
}

const layer = (color: string, more = {}) => ({ color, layer: 0, ...more });

async function drawItself({ v, tween, still }: Take<Art>, ms: number) {
  if (still) return;
  await tween(ms, (t) => {
    v.setModel("layer", drawn(Math.max(0.02, t * ROUNDS)), layer(COLOUR));
    void v.setNozzle(tip(t * ROUNDS), 0);
  }, steady);
  v.setModel("layer", WHOLE, layer(COLOUR));
}

const mix = (a: string, b: string, t: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("")}`;

const FILM: FilmPlan<Art> = {
  art: { lens: false, turns: 0, hot: 0, fan: false, hint: true },
  scenes: {
    ant: async (take) => {
      const { v, cast, wait, tween, show, loop, still } = take;
      cast({ pawn: [PAWN, { color: COLOUR, layer: 1.1 }] });
      void v.lookAt("hero", 0);
      await wait(700);
      // Layer after layer comes off, until only the first one is left.
      tourSfx.whoosh();
      await tween(1500, (t) => v.setCut(33 - (33 - THICK) * t));
      void v.lookAt("top", 1000);
      await wait(700);
      show({ lens: true });
      v.setCut(null);
      cast({ layer: [WHOLE, layer(COLOUR)] });
      await wait(900);
      await loop(async () => {
        if (still) return;
        flatSound.motor(4);
        await drawItself(take, 4200);
        await v.setNozzle(null);
        await wait(1500);
      });
    },
    thin: ({ v, cast }) => {
      cast({ layer: [WHOLE, layer(COLOUR)] });
      void v.lookAt("top", 0);
    },
    draw: async ({ v, cast }) => {
      cast({ ghost: [WHOLE, { ghost: true, color: COLOUR }] });
      await v.lookAt("top", 500);
      await v.setNozzle(tip(0), 300);
    },
    gap: async ({ v, cast, loop, wait, tween }) => {
      cast({ layer: [HOLED, layer(COLOUR)] });
      await v.lookAt("hero", 900);
      const r = OUT - WIDE * 1.5;
      const middle = (HOLE.from + HOLE.to) / 2;
      await loop(async () => {
        v.setModel("marble", MARBLE, { color: PLASTIC.gold, layer: 0, at: [0, 0, 20] });
        // A marble rolls round on the line … and drops into the hole.
        await tween(1500, (t) => {
          const a = ((middle - 250 * (1 - t)) * Math.PI) / 180;
          const drop = Math.max(0, 1 - t * 4) * 9;
          void v.moveModel("marble", [Math.cos(a) * r, Math.sin(a) * r, THICK + 1.25 + drop], 0);
        });
        tourSfx.bonk();
        const a = (middle * Math.PI) / 180;
        await v.moveModel("marble", [Math.cos(a) * r, Math.sin(a) * r, 0.9], 160);
        await wait(2300);
      });
    },
    cool: async ({ v, cast, tween, show, still }) => {
      cast({ under: [WHOLE, layer(COLOUR)] });
      show({ hot: 1 });
      await v.lookAt("hero", still ? 0 : 500);
      flatSound.motor(1.6);
      if (!still) await tween(1700, (t) => {
        v.setModel("layer", drawn(Math.max(0.02, t * ROUNDS), THICK), layer(HOT));
        void v.setNozzle(tip(t * ROUNDS, THICK), 0);
      }, steady);
      v.setModel("layer", WHOLE_UP, layer(HOT));
      void v.setNozzle(null);
    },
  },
  after: {
    draw: async ({ v, wait }) => {
      v.removeModel("ghost");
      v.setModel("layer", WHOLE, layer(COLOUR));
      void v.setNozzle(null);
      v.celebrate();
      await wait(250);
      await v.lookAt("hero", 700);
      v.hop("layer");
    },
    cool: async ({ v, tween, show, wait }) => {
      show({ fan: true });
      tourSfx.whoosh();
      let shown = -1;
      await tween(1300, (t) => {
        const step = Math.round(t * 8);
        if (step === shown) return;
        shown = step;
        v.setModel("layer", WHOLE_UP, layer(mix(HOT, COLOUR, step / 8)));
        show({ hot: 1 - step / 8 });
      });
      tourSfx.place();
      v.hop("under");
      v.hop("layer");
      await wait(300);
      show({ fan: false });
    },
  },
};

/** His finger goes round, the nozzle follows it along the line. */
function Tracer({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { view, onDid, did } = film;
  const goal = useRef(0);
  const at = useRef(0);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const middle = box.at([0, 0, 0], "top");

  const chase = () => {
    raf.current = 0;
    if (!view || at.current >= ROUNDS) return;
    const step = Math.min(0.035, goal.current - at.current);
    if (step <= 0.0005) return;
    at.current += step;
    // The last little bit comes by itself.
    if (at.current > ROUNDS - 0.12) at.current = ROUNDS;
    view.setModel("layer", drawn(at.current), layer(COLOUR));
    void view.setNozzle(tip(at.current), 0);
    flatSound.bead(at.current * 4);
    if (at.current >= ROUNDS) {
      onDid();
      return;
    }
    raf.current = requestAnimationFrame(chase);
  };
  const lead = (turns: number) => {
    goal.current = Math.min(ROUNDS, Math.max(goal.current, turns));
    if (film.now().hint) film.show({ hint: false });
    if (!raf.current) raf.current = requestAnimationFrame(chase);
  };
  const follow = (e: PointerEvent<HTMLButtonElement>) => {
    if (did || (e.type === "pointermove" && !e.currentTarget.hasPointerCapture(e.pointerId))) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const [dx, dy] = [e.clientX - rect.left - middle.x, middle.y - (e.clientY - rect.top)];
    if (Math.hypot(dx, dy) < 8) return;
    // How far ahead of the nozzle is the finger, round the middle? (0 … 1 turn)
    const angle = (Math.atan2(dy, dx) / (Math.PI * 2) + 0.25 + 1) % 1;
    const ahead = (angle - (goal.current % 1) + 1) % 1;
    if (ahead < 0.45) lead(goal.current + ahead);
  };
  const key = (e: KeyboardEvent) => { if (e.key.startsWith("Arrow") || e.key === " ") lead(goal.current + 0.12); };
  return (
    <button
      type="button" className="pl-line-pad" aria-label={T.pad} data-testid="film-trace"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); follow(e); }} onPointerMove={follow} onKeyDown={key}
    />
  );
}

export function LineStage(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, art, did } = film;
  const centre = ((HOLE.from + HOLE.to) / 2 / 180) * Math.PI;
  return (
    <StageCanvas film={film} options={VIEW} label={T.label} dim={beatId === "thin" ? "dark" : "none"} className="pl-line">
      {(box) => {
        const hole = box.at([Math.cos(centre) * (OUT - WIDE * 1.5), Math.sin(centre) * (OUT - WIDE * 1.5), 1], "hero");
        const round = box.at([0, 0, 0], "top");
        return (
          <>
            {beatId === "ant" && art.lens && <span className="pl-line-glass" style={{ left: round.x, top: round.y, width: round.k * 35 }} />}
            {beatId === "thin" && <RiceAndLine />}
            {beatId === "draw" && <Tracer key="tracer" film={film} box={box} />}
            {beatId === "draw" && art.hint && !did && (
              <span className="pl-line-hint" style={{ left: round.x, top: round.y, "--r": `${round.k * 12}px` } as React.CSSProperties}><Finger /></span>
            )}
            {beatId === "gap" && (
              <>
                <span className="pl-line-beam" style={{ left: hole.x, top: hole.y, width: hole.k * 7 }} />
                <Pin at={hole} hold="foot" dy={-hole.k * 9}><Mark kind="no" /></Pin>
              </>
            )}
            {beatId === "cool" && (
              <>
                <FanKey on={art.fan} done={did} onTap={film.onDid} label={T.fan} />
                <span className="pl-line-heat"><Tag tone={art.hot > 0.5 ? "hot" : "cold"}>{art.hot > 0.5 ? T.hot : T.cold}</Tag></span>
              </>
            )}
          </>
        );
      }}
    </StageCanvas>
  );
}
