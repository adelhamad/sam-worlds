// Film "numbers": a tired pencil draws a pawn again and again while code only
// changes a number; 3 turns into 9 and a stump into a tower; eight pawns pop
// up; the tower bumps into the nozzle; and the child guesses which one is h = 5.
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS2 } from "../../../../../strings/print/films2";
import { Icon } from "../../../../../ui/icons/Icon";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Pin, Tag } from "../kit/art";
import { piece } from "../kit/solids";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { CodeCard, Sheet, Stepper } from "./bits";
import { glide } from "./follow";
import { linePath, type CodeBit } from "./tools";

const T = FILMS2.numbers;
const CELL = 3.5;
const OPTIONS: ViewOptions = { frame: 32, focus: 26, orbit: false };
const GOAL = 9;
const ROOF = 40;
const CORAL = { color: PLASTIC.coral };

/** A round castle tower, `h` blocks tall up to its floor, with a wall of teeth on top. */
function tower(h: number, r = 2): Solid[] {
  const [out, top] = [r * CELL, h * CELL];
  const teeth = Array.from({ length: 6 }, (_, i): Solid => ({ kind: "arc", z: top - 0.3, tall: 3.4, inner: out - 1.6, outer: out + 1.4, from: i * 60, to: i * 60 + 36 }));
  return [{ kind: "spin", profile: [[out + 1.5, 0], [out + 1.5, 1.4], [out, 2.6], [out, Math.max(3, top - 4)], [out + 1.5, Math.max(4.6, top - 2)], [out + 1.5, top], [0, top]] }, ...teeth];
}
const FRAME: Solid[] = [
  { kind: "box", at: [-24, 6, 0], size: [5, 5, ROOF + 6] }, { kind: "box", at: [24, 6, 0], size: [5, 5, ROOF + 6] },
  { kind: "box", at: [0, 6, ROOF + 6], size: [53, 6, 5] },
];
const PAWN = piece("pawn", 17, 10.5);
const EIGHT = Array.from({ length: 8 }, (_, i): [number, number, number] => [-16.5 + (i % 4) * 11, i < 4 ? 7 : -7, 0]);
const TWO: Cast = {
  left: [[{ kind: "spin", profile: [[8, 0], [8, 8 * CELL]] }], { color: PLASTIC.violet, at: [-13, 0, 0] }],
  right: [[{ kind: "spin", profile: [[8, 0], [8, 5 * CELL]] }], { color: PLASTIC.mint, at: [13, 0, 0] }],
};

interface Art {
  h: number;
  /** Pawns on the plate. */
  many: number;
  /** The pencil on paper: 0 … 1 drawn, then 1 … 2 rubbed out; and which try it is. */
  ink: number;
  go: number;
  bump: boolean;
  guess: "" | "left" | "right";
}

const FILM: FilmPlan<Art> = {
  art: { h: 3, many: 0, ink: 0, go: 0, bump: false, guess: "" },
  scenes: {
    why: async ({ v, cast, loop, tween, wait, show, still }) => {
      cast({ tower: [tower(3), CORAL] });
      void v.lookAt("front", 400);
      if (still) {
        show({ ink: 1, h: 6 });
        v.setModel("tower", tower(6), CORAL);
        return;
      }
      await loop(async (n) => {
        const to = [6, 4, 7][n % 3];
        const from = n === 0 ? 3 : [6, 4, 7][(n - 1) % 3];
        show({ go: n % 3 });
        await tween(1300, (t) => show({ ink: t }));
        flatSound.knob();
        show({ h: to });
        await tween(260, (t) => v.setModel("tower", tower(from + (to - from) * t), CORAL));
        await wait(350);
        await tween(650, (t) => show({ ink: 1 + t }));
      });
    },
    one: async (take) => {
      take.cast({ tower: [tower(3), CORAL] });
      void take.v.lookAt("hero", 500);
      await glide(take, (art) => art.h, (h) => take.v.setModel("tower", tower(h), CORAL));
    },
    army: async ({ v, cast, wait, show, loop, still }) => {
      cast({});
      void v.lookAt("hero", 400);
      await wait(1000);
      for (const [i, at] of EIGHT.entries()) {
        v.setModel(`p${i}`, PAWN, { color: i % 2 ? PLASTIC.gold : PLASTIC.violet, at });
        v.hop(`p${i}`);
        tourSfx.step(i);
        show({ many: i + 1 });
        await wait(300);
      }
      if (still) return;
      await loop(async () => {
        await wait(700);
        for (let i = 0; i < 8; i++) {
          v.hop(`p${i}`);
          await wait(90);
        }
      });
    },
    oops: async ({ v, cast, loop, wait, tween, show, still }) => {
      await loop(async () => {
        cast({ frame: [FRAME, { color: PLASTIC.night, layer: 0 }], tower: [tower(6), CORAL] });
        show({ h: 6, bump: false });
        void v.lookAt("front", 500);
        void v.setNozzle([0, 0, ROOF], 0);
        await wait(1100);
        for (const h of [7, 8, 9, 10, 11]) {
          show({ h });
          tourSfx.tick(h % 2 === 0);
          await tween(260, (t) => v.setModel("tower", tower(Math.min(10.5, h - 1 + t)), CORAL));
          await wait(230);
        }
        tourSfx.bonk();
        show({ bump: true });
        void v.setNozzle([0, 0, ROOF + 3], 90);
        if (!still) v.shake("tower");
        v.shake("frame");
        await wait(200);
        void v.setNozzle([0, 0, ROOF], 300);
        await wait(2600);
      });
    },
    test: ({ v, cast, show }) => {
      cast(TWO);
      show({ h: 5 });
      void v.lookAt("front", 500);
    },
  },
  after: {
    one: async ({ v, wait }) => {
      v.setModel("tower", tower(GOAL), CORAL);
      await wait(120);
      v.hop("tower");
      v.celebrate();
      tourSfx.star(3);
    },
    test: async ({ v, wait, loop, still }) => {
      tourSfx.stamp();
      await wait(500);
      if (still) return;
      await loop(async () => {
        v.hop("right");
        await wait(1300);
      });
    },
  },
};

/** Right half of a castle tower on paper; its height is what changes. */
const draft = (tall: number): Array<[number, number]> => [[11, 0], [11, 3], [8, 6], [8, tall - 9], [11, tall - 6], [11, tall], [6, tall], [6, tall - 4], [2.5, tall - 4], [2.5, tall], [0, tall]];

/** The spot a part of the way along a line. */
function along(line: Array<{ x: number; y: number }>, part: number): { x: number; y: number } {
  const long = line.slice(1).map((p, i) => Math.hypot(p.x - line[i].x, p.y - line[i].y));
  let left = part * long.reduce((a, b) => a + b, 0);
  for (const [i, step] of long.entries()) {
    if (left <= step) return { x: line[i].x + ((line[i + 1].x - line[i].x) * left) / step, y: line[i].y + ((line[i + 1].y - line[i].y) * left) / step };
    left -= step;
  }
  return line[line.length - 1];
}

/** A sheet of paper: the pencil draws a pawn, then has to rub it out again. */
function Paper({ ink, go }: { ink: number; go: number }) {
  const half = draft([40, 28, 47][go]);
  const spot = (side: number) => ([r, z]: [number, number]) => ({ x: 35 + side * r, y: 54 - z });
  const line = [...half.map(spot(-1)), ...[...half].reverse().map(spot(1))];
  const at = ink <= 1 ? along([...line, line[0]], ink) : { x: 14 + ((ink * 9) % 1) * 42, y: 14 + (ink - 1) * 36 };
  return (
    <span className="pl-lt-paper">
      <svg viewBox="0 0 70 60" aria-hidden="true">
        <path d="M3 15h64M3 27h64M3 39h64M3 51h64" stroke="#cfdcf5" strokeWidth="1" />
        <path className="is-ink" d={`${linePath(line)}Z`} pathLength="1" style={{ strokeDashoffset: ink <= 1 ? 1 - ink : 0, opacity: ink <= 1 ? 1 : 2 - ink }} />
        {ink > 1 && <rect x={at.x - 6} y={at.y - 4} width="13" height="8" rx="2" fill="#ff8fb1" stroke="#cf5a80" strokeWidth="1.4" transform={`rotate(-18 ${at.x} ${at.y})`} />}
      </svg>
      {ink <= 1 && <span className="pl-lt-pencil" style={{ left: `${(at.x / 70) * 100}%`, top: `${(at.y / 60) * 100}%` }}><Icon name="pencil" size="100%" /></span>}
    </span>
  );
}

function program({ beatId, art }: Film<Art>): CodeBit[][] {
  if (beatId === "army") return [["for (i = [1 : ", { n: 8, on: true }, "])"], ["  pawn(i);"]];
  if (beatId === "test") return [["cylinder(h = ", { n: art.h, on: true }, ");"]];
  return [["tower(h = ", { n: art.h, on: true }, ");"]];
}

/** Steps on the wall, one for every block. */
function Steps({ box }: { box: StageBox }) {
  return (
    <Sheet size={box} className="is-under">
      {Array.from({ length: 9 }, (_, n) => {
        const [a, b] = [box.at([-25, 0, n * CELL], "front"), box.at([25, 0, n * CELL], "front")];
        return (
          <g key={n} className={`pl-lt-rung ${n === 5 ? "is-five" : ""}`} style={{ animationDelay: `${n * 0.05}s` }}>
            <path d={`M${a.x} ${a.y}H${b.x}`} /><text x={a.x - 6} y={a.y} dy="0.35em" textAnchor="end">{n}</text>
          </g>
        );
      })}
    </Sheet>
  );
}

function Guess({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, did } = film;
  const at = (x: number, z: number) => box.at([x, 0, z], "front");
  const middle = at(0, 0).x;
  const pick = (guess: "left" | "right") => {
    film.show({ guess });
    film.onDid();
  };
  if (!did) {
    return (
      <>
        {(["left", "right"] as const).map((side) => (
          <button
            key={side} type="button" className="pl-lt-half" style={side === "left" ? { left: 0, width: middle } : { left: middle, right: 0 }}
            aria-label={T.pick} onClick={() => pick(side)} data-testid={`film-guess-${side}`}
          />
        ))}
        {[-13, 13].map((x) => <Pin key={x} at={at(x, -4)} hold="head"><span className="pl-lt-pick">{T.pick}</span></Pin>)}
      </>
    );
  }
  return (
    <>
      <Steps box={box} />
      <Pin at={at(-13, 8 * CELL + 3)} hold="foot"><Tag tone={art.guess === "left" ? "amber" : "plain"}>{T.is(8)}</Tag></Pin>
      <Pin at={at(13, 5 * CELL + 3)} hold="foot"><Tag tone="yes">{T.is(5)}</Tag></Pin>
    </>
  );
}

function Drawn({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, beatId } = film;
  if (beatId === "why") {
    return (
      <span className="pl-lt-split">
        <span className="pl-lt-split-a"><Tag>{T.hand}</Tag><Paper ink={art.ink} go={art.go} /></span>
        <span className="pl-lt-split-b"><Tag tone="gold">{T.code}</Tag><CodeCard lines={program(film)} /></span>
      </span>
    );
  }
  return (
    <>
      <span className="pl-lt-program"><CodeCard lines={program(film)} /></span>
      {beatId === "army" && art.many > 0 && <span className="pl-lt-low"><span key={art.many} className="pl-lt-big">{T.times(art.many)}</span></span>}
      {beatId === "oops" && art.bump && <Pin at={box.at([0, 0, 20], "front")}><Tag tone="amber">{T.tall}</Tag></Pin>}
      {beatId === "test" && <Guess film={film} box={box} />}
    </>
  );
}

function Knob({ film }: { film: Film<Art> }) {
  const { art, did, beatId } = film;
  if (beatId !== "one") return null;
  return (
    <Stepper
      name="h" value={did ? GOAL : art.h} min={1} max={GOAL} call={did ? null : "up"}
      onStep={(h) => {
        film.show({ h });
        flatSound.knob();
        if (h === GOAL) film.onDid();
      }}
    />
  );
}

export function Numbers(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  return (
    <StageCanvas film={film} options={OPTIONS} label={T.view} hasDock dock={<Knob film={film} />} className={film.beatId === "why" ? "is-split" : "is-coded"}>
      {(box) => <Drawn film={film} box={box} />}
    </StageCanvas>
  );
}
