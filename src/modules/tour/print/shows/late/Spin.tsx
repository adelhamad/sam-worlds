// Film "spin": chess pieces whirl like tops; a pencil draws half a pawn beside
// a middle line; the child swipes and the line sweeps round into a pawn; vase,
// cup and wheel do the same; then the child pulls the line and the whole piece
// gets fatter all around.
import { useRef, type PointerEvent } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { profilePiece } from "../../../../../engine/print/pieces";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS2 } from "../../../../../strings/print/films2";
import { Icon } from "../../../../../ui/icons/Icon";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type Look, type ViewOptions } from "../../three/api";
import { Pin, Tag } from "../kit/art";
import { piece } from "../kit/solids";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import { steady, type Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { Sheet, Swipe } from "./bits";
import { follow } from "./follow";
import { halfLine, sweep } from "./sweep";
import { linePath } from "./tools";

const T = FILMS2.spin;
const OPTIONS: ViewOptions = { frame: 33, focus: 20, orbit: false };
const TALL = 46;
const PAWN = piece("pawn", TALL, 30);
const LINE = halfLine(PAWN, TALL);
const VIOLET = { color: PLASTIC.violet };
const GOLD = { color: PLASTIC.gold };
/** The half outline first stands broadside to the camera, on the right. */
const START = 30;

const TOPS = ["bishop", "queen", "pawn"] as const;
const TOP_COLOURS = [PLASTIC.coral, PLASTIC.violet, PLASTIC.mint];
const ringSpot = (i: number, turn: number): [number, number, number] => {
  const a = turn + (i * Math.PI * 2) / 3;
  return [Math.cos(a) * 13, Math.sin(a) * 13, 0];
};
const TOPS_IN: Cast = Object.fromEntries(TOPS.map((name, i) => [name, [piece(name, name === "pawn" ? 30 : 42, 15), { color: TOP_COLOURS[i], at: ringSpot(i, 0) }]]));

const curve = (points: Array<[number, number]>): Solid[] => [{ kind: "spin", profile: points }];
const VASE = curve([[5, 0], [7.5, 4], [9, 10], [8, 16], [4.4, 22], [3.8, 25], [5.4, 29]]);
const CUP = curve([[5.6, 0], [6.6, 6], [7.6, 14], [8, 18]]);
const WHEEL = curve([[7.4, 0], [9.6, 1.6], [9.6, 5.6], [7.4, 7.2]]);
const inside = (solids: Solid[], tall: number, thick: number) => {
  const line = halfLine(solids, tall, 60);
  return (z: number) => (z < 2 ? 0 : Math.max(0, line[Math.min(60, Math.round((z / tall) * 60))][0] - thick));
};
const SPUN = [
  { id: "vase", solids: VASE, tall: 29, at: [-18, 6, 0], color: PLASTIC.sky, inner: inside(VASE, 29, 1.6) },
  { id: "cup", solids: CUP, tall: 18, at: [3, -13, 0], color: PLASTIC.coral, inner: inside(CUP, 18, 1.4) },
  { id: "wheel", solids: WHEEL, tall: 7.2, at: [16, 9, 0], color: PLASTIC.gold, inner: (z: number) => (z < 2.4 || z > 5 ? 5 : 0) },
] as const;

const CELL = 10;
const MOST = 2.9;
const ROWS = [1.9, 0.9, 0.7, 1.3];

interface Art {
  /** The pencil: 0 … 1 of the line is there. */
  drawn: number;
  /** How far round the line has come, degrees. */
  round: number;
  /** Turn of the three tops. */
  whirl: number;
  rows: number[];
  names: number;
  look: Look;
}

const FILM: FilmPlan<Art> = {
  art: { drawn: 0, round: 3, whirl: 0, rows: ROWS, names: 0, look: "hero" },
  scenes: {
    secret: async ({ v, cast, loop, tween, show, still }) => {
      cast(TOPS_IN);
      void v.lookAt("hero", 500);
      if (still) return;
      await loop(async () => {
        tourSfx.whoosh();
        await tween(4200, (t) => {
          const turn = t * Math.PI * 2;
          TOPS.forEach((name, i) => void v.moveModel(name, ringSpot(i, turn), 0));
          show({ whirl: turn });
        }, steady);
      });
    },
    half: async ({ v, cast, tween, wait, show }) => {
      cast({});
      show({ look: "front" });
      await v.lookAt("front", 600);
      await wait(300);
      await tween(2300, (t) => show({ drawn: t }));
      tourSfx.stamp();
      v.setModel("half", sweep(PAWN, TALL, -1.5, 1.5, 0.8), GOLD);
    },
    go: async (take) => {
      take.cast({});
      void take.v.lookAt("hero", 600);
      await follow(take, (art) => Math.round(art.round / 5) * 5, (round, before) => {
        take.v.setModel("wall", sweep(PAWN, TALL, START - Math.max(3, round), START), VIOLET);
        take.v.setModel("line", sweep(PAWN, TALL, START - Math.max(3, round) - 1.5, START - Math.max(3, round) + 1.5, 0.8), GOLD);
        if (before !== undefined) flatSound.bead(Math.round(round / 30));
      });
    },
    vase: async ({ v, cast, tween, wait, show, still }) => {
      cast({});
      void v.lookAt("hero", 500);
      for (const [i, { id, solids, tall, at, color, inner }] of SPUN.entries()) {
        const place: [number, number, number] = [...at];
        let last = -1;
        await tween(still ? 0 : 1300, (t) => {
          const round = Math.round((3 + 357 * t) / 9) * 9;
          if (round === last) return;
          last = round;
          v.setModel(id, sweep(solids, tall, START - Math.max(3, round), START, 1, inner), { color, at: place });
        });
        tourSfx.star(i + 1);
        v.hop(id);
        show({ names: i + 1 });
        await wait(350);
      }
    },
    bump: async (take) => {
      take.cast({});
      take.show({ look: "front" });
      void take.v.lookAt("front", 500);
      await follow(take, (art) => art.rows, (rows) => take.v.setModel("rows", profilePiece(rows, CELL), VIOLET));
    },
  },
  after: {
    go: async ({ v, wait, tween, art, show }) => {
      const from = art().round;
      await tween(420, (t) => {
        const round = Math.round(from + (360 - from) * t);
        v.setModel("wall", sweep(PAWN, TALL, START - round, START), VIOLET);
      });
      v.removeModel("line");
      v.setModel("wall", PAWN, VIOLET);
      show({ round: 360 });
      tourSfx.star(3);
      await wait(60);
      v.hop("wall");
      v.celebrate();
    },
  },
};

/** The line the pencil draws, and the dashed middle it will turn about. */
function Pencil({ box, drawn }: { box: StageBox; drawn: number }) {
  const at = (x: number, z: number) => box.at([x, 0, z], "front");
  const upTo = Math.max(1, Math.round(drawn * (LINE.length - 1)));
  const spots = [at(0, 0), ...LINE.slice(0, upTo + 1).map(([r, z]) => at(r, z))];
  const tip = spots[spots.length - 1];
  const [low, high] = [at(0, -2), at(0, TALL + 5)];
  return (
    <>
      <Sheet size={box}>
        <path className="pl-lt-axis" d={`M${low.x} ${low.y}V${high.y}`} />
        <path className="pl-lt-ink" d={linePath(spots)} />
      </Sheet>
      <Pin at={{ ...high, y: Math.max(34, high.y) }} hold="foot"><Tag>{T.axis}</Tag></Pin>
      {drawn > 0 && drawn < 1 && <span className="pl-lt-pencil" style={{ left: tip.x, top: tip.y }}><Icon name="pencil" size="100%" /></span>}
      {drawn >= 1 && <Pin at={at(17, 24)}><Tag tone="gold">{T.half}</Tag></Pin>}
    </>
  );
}

/** Every swipe pushes the line on; it keeps what it has. */
function SwipeRound({ film, box }: { film: Film<Art>; box: StageBox }) {
  const last = useRef<number | null>(null);
  const { round } = film.art;
  const move = (e: PointerEvent) => {
    if (last.current === null) return;
    const push = Math.abs(e.clientX - last.current);
    last.current = e.clientX;
    const next = Math.min(345, film.now().round + (push / box.w) * 330);
    film.show({ round: next });
    if (next >= 345) film.onDid();
  };
  const up = () => { last.current = null; };
  return (
    <>
      <button
        type="button" className="pl-lt-all" aria-label={T.swipe} data-testid="film-swipe"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = e.clientX; }} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          film.show({ round: Math.min(345, round + 60) });
          if (round + 60 >= 345) film.onDid();
        }}
      />
      {round < 200 && <span className="pl-lt-low"><Swipe /></span>}
    </>
  );
}

/** A grip on every row of the outline. */
function Grips({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { rows } = film.art;
  const from = useRef<{ x: number; row: number; r: number } | null>(null);
  const at = (x: number, z: number) => box.at([x, 0, z], "front");
  const line = rows.flatMap((r, i) => [at(r * CELL, i * CELL), at(r * CELL, (i + 1) * CELL)]);
  const set = (row: number, r: number) => {
    const next = Math.min(MOST, Math.max(0.5, Math.round(r * 10) / 10));
    if (next === film.now().rows[row]) return;
    film.show({ rows: film.now().rows.map((old, i) => (i === row ? next : old)) });
    flatSound.bead(Math.round(next * 5));
    if (next - ROWS[row] >= 0.6) film.onDid();
  };
  const move = (e: PointerEvent) => {
    if (from.current) set(from.current.row, from.current.r + (e.clientX - from.current.x) / (at(0, 0).k * CELL));
  };
  const up = () => { from.current = null; };
  const foot = at(0, 0);
  return (
    <>
      <Sheet size={box}><path className="pl-lt-ink" d={linePath([foot, ...line, at(0, CELL * rows.length)])} /></Sheet>
      {rows.map((r, i) => {
        const spot = at(r * CELL, (i + 0.5) * CELL);
        return (
          <button
            key={i} type="button" className="pl-lt-grip" style={{ left: spot.x, top: spot.y }} aria-label={T.row(i + 1)} data-testid={`film-grip-${i}`}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, row: i, r }; }} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            onKeyDown={(e) => { const way = { ArrowRight: 0.3, ArrowLeft: -0.3 }[e.key]; if (way) set(i, r + way); }}
          >
            <span><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M13 4L4 12l9 8M27 4l9 8-9 8M5 12h30" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
          </button>
        );
      })}
    </>
  );
}

/** Rings that race round the tops. */
function Whirls({ box, turn }: { box: StageBox; turn: number }) {
  return (
    <Sheet size={box}>
      {TOPS.map((name, i) => {
        const [x, y] = ringSpot(i, turn);
        return [5, 17].map((z) => {
          const { x: cx, y: cy, k } = box.at([x, y, z]);
          return <ellipse key={`${name}${z}`} className="pl-lt-whirl" cx={cx} cy={cy} rx={k * 10} ry={k * 4.3} pathLength="100" />;
        });
      })}
    </Sheet>
  );
}

function Drawn({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, beatId, did } = film;
  if (beatId === "secret") return <Whirls box={box} turn={art.whirl} />;
  if (beatId === "half") return <Pencil box={box} drawn={art.drawn} />;
  if (beatId === "go") return did ? null : <SwipeRound film={film} box={box} />;
  if (beatId === "vase") {
    return SPUN.slice(0, art.names).map(({ id, tall, at }) => <Pin key={id} at={box.at([at[0], at[1], tall + 3])} hold="foot"><Tag tone="gold">{T[id]}</Tag></Pin>);
  }
  return <Grips film={film} box={box} />;
}

export function SpinFilm(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  return <StageCanvas film={film} options={OPTIONS} label={T.view}>{(box) => <Drawn film={film} box={box} />}</StageCanvas>;
}
