// Film "journey": a knight is an idea in a cloud; four doors lead to it; its
// skin of triangles folds into a file; the child drags the file to the printer
// and it prints; and version 1, 2, 3 show that making means trying again.
import { useMemo, useRef, useState, type PointerEvent } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { pieceSolids } from "../../../../../engine/print/pieces";
import type { PieceSpec } from "../../../../../engine/print/types";
import { FILMS2 } from "../../../../../strings/print/films2";
import type { IconName } from "../../../../../content/iconNames";
import { ChessPiece } from "../../../../../ui/chess/ChessPiece";
import { Icon } from "../../../../../ui/icons/Icon";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Arrow, Mark, Pin, Tag } from "../kit/art";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { Sheet } from "./bits";
import { coarse, patches } from "./skin";

const T = FILMS2.journey;
const PLATE: ViewOptions = { frame: 34, focus: 24, orbit: false };
const PRINTER: ViewOptions = { frame: 60, set: "printer", orbit: false };
const TALL = 42;
const SPEC: PieceSpec = { piece: "knight", tall: TALL, wide: 27, neck: "thick", base: "flat" };
const KNIGHT = pieceSolids(SPEC);
const SKIN = coarse(KNIGHT, TALL);
const SMALL: PieceSpec = { ...SPEC, tall: 29, wide: 16 };
const TRIES = [
  { id: "one", solids: pieceSolids(SMALL, { flaw: "thin-neck" }), color: PLASTIC.coral },
  { id: "two", solids: pieceSolids(SMALL, { flaw: "too-tall" }), color: PLASTIC.sky },
  { id: "three", solids: pieceSolids(SMALL), color: PLASTIC.gold },
];
const tryAt = (i: number): [number, number, number] => [-21 + i * 21, 0, 0];

type Way = keyof typeof T.ways;
const WAYS: Array<{ id: Way; icon: IconName }> = [{ id: "blocks", icon: "cube" }, { id: "line", icon: "pencil" }, { id: "code", icon: "laptop" }, { id: "ai", icon: "robot" }];

interface Art {
  lit: boolean;
  open: Way[];
  /** 0 = plastic, 1 = triangles, 2 = folded into the file. */
  file: number;
  tries: number;
  sliced: boolean;
}

const FILM: FilmPlan<Art> = {
  art: { lit: false, open: [], file: 0, tries: 0, sliced: false },
  scenes: {
    idea: async ({ v, cast, wait, show, loop, still }) => {
      cast({});
      void v.lookAt("front", 400);
      await wait(1100);
      v.setModel("dream", KNIGHT, { ghost: true, color: PLASTIC.sky, at: [0, 0, 8] });
      show({ lit: true });
      tourSfx.star(2);
      if (still) return;
      await loop(async () => {
        await v.moveModel("dream", [0, 0, 11], 1100);
        await v.moveModel("dream", [0, 0, 8], 1100);
      });
    },
    design: ({ cast }) => cast({}),
    file: async ({ v, cast, wait, show }) => {
      cast({ knight: [KNIGHT, { color: PLASTIC.violet }] });
      void v.lookAt("hero", 500);
      await wait(1300);
      show({ file: 1 });
      tourSfx.run();
      await wait(2000);
      show({ file: 2 });
      tourSfx.whoosh();
      await wait(650);
      tourSfx.stamp();
    },
    slice: ({ v, cast }) => {
      cast({});
      v.setHeat(0);
      void v.lookAt("hero", 0);
    },
    again: async ({ v, cast, wait, show, loop, still }) => {
      // The good one comes first in the cast: the sparks fly from there.
      cast(Object.fromEntries(TRIES.map(({ id, solids, color }, i): [string, Cast[string]] => [id, [solids, { color, at: [tryAt(i)[0], 0, 70] }]]).reverse()));
      void v.lookAt("front", 400);
      await wait(400);
      for (const [i, { id }] of TRIES.entries()) {
        const [x, y, z] = tryAt(i);
        await v.moveModel(id, [x, y, z], 430);
        tourSfx.place();
        if (i < 2) v.shake(id);
        await wait(300);
        show({ tries: i + 1 });
        if (i < 2) tourSfx.nudge();
        await wait(520);
      }
      tourSfx.crown();
      v.celebrate();
      if (still) return;
      await loop(async () => {
        v.hop("three");
        await wait(1400);
      });
    },
  },
  after: {
    slice: async ({ v, show, wait }) => {
      flatSound.clunk();
      show({ sliced: true });
      v.glow("screen");
      v.setHeat(1);
      v.setCut(0);
      v.setModel("knight", KNIGHT, { color: PLASTIC.violet });
      await wait(250);
      v.glow(null);
      flatSound.motor(1.4);
      await v.printTo(TALL, 1700);
      v.setCut(null);
      void v.setNozzle(null, 400);
      v.celebrate();
    },
  },
};

function Idea({ box, lit }: { box: StageBox; lit: boolean }) {
  const { x, y, k } = box.at([0, 0, 31], "front");
  const r = k * 27;
  return (
    <>
      <Sheet size={box} className="is-under">
        <g className="pl-lt-cloud"><circle cx={x} cy={y} r={r} /><circle cx={x - r * 0.72} cy={y + r * 0.92} r={r * 0.13} /><circle cx={x - r * 0.86} cy={y + r * 1.2} r={r * 0.08} /></g>
      </Sheet>
      <span className="pl-lt-thinker" style={{ left: Math.max(48, x - r * 0.95) }}><Icon name="boy" size="100%" /></span>
      {lit && <Pin at={{ x: x + r * 0.78, y: y - r * 0.78, k }}><span className="pl-lt-bulb"><Icon name="bulb" size="100%" /></span></Pin>}
    </>
  );
}

function Doors({ film }: { film: Film<Art> }) {
  const { open } = film.art;
  return (
    <span className="pl-lt-doors">
      {WAYS.map(({ id, icon }) => {
        const wide = open.includes(id);
        return (
          <button
            key={id} type="button" className={`pl-lt-door ${wide ? "is-open" : ""}`} aria-pressed={wide} data-testid={`film-door-${id}`}
            onClick={() => {
              if (wide) return;
              tourSfx.chest();
              film.show({ open: [...film.now().open, id] });
              film.onDid();
            }}
          >
            <span className="pl-lt-door-in"><ChessPiece type="N" fit /></span>
            <span className="pl-lt-door-leaf"><Icon name={icon} size={84} /><b>{T.ways[id]}</b><i /></span>
          </button>
        );
      })}
    </span>
  );
}

const FileCard = () => (
  <span className="pl-lt-file">
    <svg viewBox="0 0 90 106" aria-hidden="true">
      <path d="M8 4h52l24 24v66q0 8-8 8H8q-6 0-6-8V12q0-8 6-8z" fill="#fff8ea" stroke="#22315f" strokeWidth="4" strokeLinejoin="round" /><path d="M60 4v24h24z" fill="#d9cdb8" stroke="#22315f" strokeWidth="4" strokeLinejoin="round" />
      <path d="M43 28L20 50l10 32h28l12-30z" fill="#8b6cff" /><path d="M43 28L20 50l10 32h28l12-30zM20 50h50M30 82l14-32 14 32M43 28l1 22" fill="none" stroke="#e4dcff" strokeWidth="2.600" strokeLinejoin="round" />
    </svg>
    <b>{T.file}</b>
  </span>
);

const DARK = [66, 44, 160];
const BRIGHT = [190, 172, 255];
const shade = (light: number) => `rgb(${DARK.map((c, i) => Math.round(c + (BRIGHT[i] - c) * light)).join(" ")})`;

function Skin({ box, folded }: { box: StageBox; folded: boolean }) {
  const all = useMemo(() => patches(SKIN, box.at, "hero", TALL), [box]);
  return (
    <>
      <Sheet size={box} className={`pl-lt-skin ${folded ? "is-folded" : ""}`}>
        {all.map(({ d, light, step }, i) => <path key={i} d={d} fill={shade(light)} style={{ animationDelay: `${step * 0.07}s` }} />)}
      </Sheet>
      {folded ? <span className="pl-lt-middle is-late"><FileCard /></span> : <span className="pl-lt-low"><Tag tone="gold">{T.skin}</Tag></span>}
    </>
  );
}

/** The file card follows the finger; let go over the printer, it goes in. */
function DragFile({ film, box }: { film: Film<Art>; box: StageBox }) {
  const [pull, setPull] = useState<{ x: number; y: number } | null>(null);
  const from = useRef<{ x: number; y: number } | null>(null);
  const goal = { x: box.w * 0.5, y: box.h * 0.45 };
  const over = pull !== null && Math.hypot(pull.x, pull.y) > Math.min(box.w, box.h) * 0.24;
  const move = (e: PointerEvent) => {
    if (from.current) setPull({ x: e.clientX - from.current.x, y: e.clientY - from.current.y });
  };
  const drop = () => {
    from.current = null;
    if (over) film.onDid();
    else {
      setPull(null);
      tourSfx.nudge();
    }
  };
  return (
    <>
      <span className={`pl-lt-target ${over ? "is-over" : ""}`} style={{ left: goal.x, top: goal.y }} />
      {!pull && <span className="pl-lt-way"><Arrow turn={-45} /></span>}
      <button
        type="button" className={`pl-lt-drag ${pull ? "is-held" : ""}`} aria-label={T.drag} data-testid="film-file" style={pull ? { transform: `translate(${pull.x}px, ${pull.y}px) scale(0.92)` } : undefined}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, y: e.clientY }; tourSfx.lift(); setPull({ x: 0, y: 0 }); }}
        onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") film.onDid(); }}
      >
        <FileCard />
      </button>
    </>
  );
}

function Drawn({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, beatId, did } = film;
  switch (beatId) {
    case "idea": return <Idea box={box} lit={art.lit} />;
    case "design": return <Doors film={film} />;
    case "file": return art.file > 0 ? <Skin box={box} folded={art.file > 1} /> : null;
    case "slice": return did ? <span className="pl-lt-low"><Tag tone="yes">{T.sliced}</Tag></span> : <DragFile film={film} box={box} />;
    default: return TRIES.slice(0, art.tries).map(({ id }, i) => {
      const [x] = tryAt(i);
      const low = box.at([x, 0, i === 1 ? -12 : -4], "front");
      return (
        <span key={id}>
          <Pin at={box.at([x, 0, 45], "front")} hold="foot"><Mark kind={i === 2 ? "yes" : "no"} /></Pin>
          <Pin at={{ ...low, y: Math.min(low.y, box.h - 34) }} hold="head"><Tag tone={i === 2 ? "yes" : "amber"}>{T.tries[i]}</Tag></Pin>
        </span>
      );
    });
  }
}

const gone = ({ beatId, art }: Film<Art>) => beatId === "design" || (beatId === "file" && art.file > 0);

export function Journey(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  return (
    <StageCanvas film={film} options={film.beatId === "slice" ? PRINTER : PLATE} label={T.view} dim={gone(film) ? "gone" : "none"}>
      {(box) => <Drawn film={film} box={box} />}
    </StageCanvas>
  );
}
