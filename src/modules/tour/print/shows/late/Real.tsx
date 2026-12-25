// Film "real": print day. A checklist like a pilot's, three ticks, START, the
// first layer, a calm hour — and the knight joins the chess set.
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { FILMS2 } from "../../../../../strings/print/films2";
import type { IconName } from "../../../../../content/iconNames";
import { Icon } from "../../../../../ui/icons/Icon";
import type { PieceName, Solid } from "../../../../../engine/print/types";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type MachinePart, type ViewOptions } from "../../three/api";
import { Clock, Pin, Tag } from "../kit/art";
import { piece } from "../kit/solids";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import { steady, type Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";

const T = FILMS2.real;
const PRINTER: ViewOptions = { frame: 52, set: "printer", orbit: false };
const BOARD_VIEW: ViewOptions = { frame: 37, focus: 14, orbit: false };
const TALL = 35;
const KNIGHT = piece("knight", TALL, 23);
const GOLD = { color: PLASTIC.gold };

const CELL = 12;
const board = (dark: boolean): Solid[] => Array.from({ length: 16 }, (_, i) => [i % 4, Math.floor(i / 4)])
  .filter(([x, y]) => ((x + y) % 2 === 0) === dark)
  .map(([x, y]): Solid => ({ kind: "box", at: [(x - 1.5) * CELL, (y - 1.5) * CELL, 0], size: [CELL, CELL, 1.6] }));
const SET: Array<{ name: PieceName; at: [number, number]; tall: number }> = [
  { name: "rook", at: [0, 3], tall: 20 }, { name: "bishop", at: [1, 3], tall: 25 }, { name: "queen", at: [2, 3], tall: 29 }, { name: "king", at: [3, 3], tall: 31 },
  { name: "pawn", at: [0, 1], tall: 16 },
];
const spot = ([x, y]: [number, number], z = 1.6): [number, number, number] => [(x - 1.5) * CELL, (y - 1.5) * CELL, z];
const FAMILY: Cast = {
  light: [board(false), { color: PLASTIC.white, layer: 0 }], dark: [board(true), { color: PLASTIC.night, layer: 0 }],
  ...Object.fromEntries(SET.map(({ name, at, tall }) => [name, [piece(name, tall, 9.4), { color: PLASTIC.violet, at: spot(at) }]])),
};
const HERO = piece("knight", 24, 10.4);
const HOME: [number, number] = [2, 1];

type Row = keyof typeof T.rows;
const ROWS: Array<{ id: Row; icon: IconName; part: MachinePart | null }> = [
  { id: "plate", icon: "layers", part: "bed" }, { id: "plastic", icon: "spool", part: "spool" }, { id: "adult", icon: "father", part: null },
];

interface Art {
  rows: number;
  ticks: Row[];
  sticks: boolean;
  /** The calm hour: 0 … 1. */
  hour: number;
  cool: boolean;
  home: boolean;
}

const FILM: FilmPlan<Art> = {
  art: { rows: 3, ticks: [], sticks: false, hour: 0, cool: false, home: false },
  scenes: {
    day: async ({ v, cast, wait, show }) => {
      cast({});
      show({ rows: 0 });
      void v.lookAt("hero", 0);
      await wait(900);
      for (const rows of [1, 2, 3]) {
        show({ rows });
        tourSfx.flip();
        await wait(620);
      }
    },
    check: ({ v, cast }) => {
      cast({});
      void v.lookAt("hero", 0);
    },
    watch: ({ v, cast }) => {
      cast({});
      v.setHeat(0);
      v.glow("screen");
      void v.lookAt("hero", 400);
    },
    wait: async ({ v, cast, tween, show, loop }) => {
      cast({ knight: [KNIGHT, GOLD] });
      v.setHeat(1);
      void v.lookAt("hero", 900);
      await loop(async () => {
        v.setCut(1.2);
        const time = tween(9000, (t) => show({ hour: t }), steady);
        await Promise.all([time, v.printTo(TALL, 9000)]);
        tourSfx.chime();
        await tween(1600, () => undefined);
      });
    },
    hand: async ({ v, cast, wait, show, loop, still }) => {
      cast(FAMILY);
      void v.lookAt("hero", 500);
      await wait(500);
      show({ cool: true });
      tourSfx.chime();
      await wait(1000);
      show({ cool: false });
      v.setModel("knight", HERO, { ...GOLD, at: spot(HOME, 80) });
      await v.moveModel("knight", spot(HOME), 900);
      tourSfx.place();
      await wait(120);
      tourSfx.lessonDone();
      show({ home: true });
      v.celebrate();
      if (still) return;
      await loop(async (n) => {
        v.hop("knight");
        if (n % 2 === 1) for (const { name } of SET) v.hop(name);
        await wait(1400);
      });
    },
  },
  after: {
    watch: async ({ v, wait, show }) => {
      v.glow(null);
      v.setHeat(1);
      v.setCut(0);
      v.setModel("knight", KNIGHT, GOLD);
      flatSound.motor(1.6);
      void v.lookAt("close", 700);
      await v.printTo(1.2, 1150);
      show({ sticks: true });
      tourSfx.star(3);
      await wait(200);
      v.celebrate();
    },
  },
};

const Tick = () => <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 17l7 7L27 8" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

function Checklist({ film }: { film: Film<Art> }) {
  const { art, beatId, did } = film;
  const live = beatId === "check";
  const tick = ({ id, part }: (typeof ROWS)[number]) => {
    const { ticks } = film.now();
    if (ticks.includes(id)) return;
    film.show({ ticks: [...ticks, id] });
    tourSfx.stamp();
    film.view?.glow(part);
    if (ticks.length === 2) film.onDid();
  };
  return (
    <span className={`pl-lt-list ${live ? "is-live" : ""}`}>
      <span className="pl-lt-list-clip" /><b>{T.list}</b>
      {ROWS.map((row, i) => {
        const on = did && live ? true : art.ticks.includes(row.id);
        return (
          <button key={row.id} type="button" disabled={!live} className={`${art.rows > i ? "is-here" : ""} ${on ? "is-on" : ""}`} aria-pressed={on} onClick={() => tick(row)} data-testid={`film-tick-${row.id}`}>
            <i>{on && <Tick />}</i><Icon name={row.icon} size="1.7em" /><span>{T.rows[row.id]}</span>
          </button>
        );
      })}
    </span>
  );
}

/** Morning to evening past the window while the clock goes round once. */
function Hour({ part }: { part: number }) {
  const a = Math.PI * (1 - part);
  return (
    <span className="pl-lt-hour">
      <svg viewBox="0 0 120 80" aria-hidden="true">
        <defs><clipPath id="pl-lt-sky"><rect x="5" y="5" width="110" height="70" rx="8" /></clipPath></defs>
        <rect x="5" y="5" width="110" height="70" rx="8" fill="#6ea8ff" /><rect x="5" y="5" width="110" height="70" rx="8" fill="#ff9f43" opacity={Math.abs(part - 0.5) * 1.3} />
        <g clipPath="url(#pl-lt-sky)">
          <circle cx={60 + Math.cos(a) * 46} cy={70 - Math.sin(a) * 50} r="10" fill="#ffe08a" stroke="#fff3c4" strokeWidth="3" /><path d="M0 80V66q30-16 58-5t62-3v22z" fill="#36a868" />
        </g>
        <path d="M60 5v70M5 40h110" stroke="#fff8ea" strokeWidth="4" /><rect x="5" y="5" width="110" height="70" rx="8" fill="none" stroke="#fff8ea" strokeWidth="7" />
      </svg>
      <span><Clock part={part} /><Tag tone="gold">{T.hour}</Tag></span>
    </span>
  );
}

function Drawn({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, beatId } = film;
  if (beatId === "check" && art.ticks.includes("adult")) return <span className="pl-lt-adult"><Icon name="father" size="100%" /></span>;
  if (beatId === "watch") return art.sticks ? <span className="pl-lt-low"><Tag tone="yes">{T.sticks}</Tag></span> : null;
  if (beatId === "wait") return <Hour part={art.hour} />;
  if (beatId !== "hand") return null;
  return (
    <>
      {art.cool && <span className="pl-lt-high"><Tag tone="cold">{T.cool}</Tag></span>}
      {art.home && <Pin at={box.at(spot(HOME, 34))} hold="foot" className="pl-lt-bob"><span className="pl-lt-made">{T.made}</span></Pin>}
    </>
  );
}

function Controls({ film }: { film: Film<Art> }) {
  const { beatId, did } = film;
  if (beatId === "day" || beatId === "check") return <Checklist film={film} />;
  if (beatId !== "watch" || did) return null;
  return (
    <button type="button" className="pl-key pl-lt-start" onClick={() => { flatSound.clunk(); film.onDid(); }} data-testid="film-start">
      <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 5l18 11L9 27z" fill="currentColor" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" /></svg>{T.start}
    </button>
  );
}

export function Real(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const list = film.beatId === "day" || film.beatId === "check";
  return (
    <StageCanvas film={film} options={film.beatId === "hand" ? BOARD_VIEW : PRINTER} label={T.view} hasDock dock={<Controls film={film} />} className={list ? "is-list" : ""}>
      {(box) => <Drawn film={film} box={box} />}
    </StageCanvas>
  );
}
