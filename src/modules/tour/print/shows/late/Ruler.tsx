// Film "ruler": a pawn as small as an ant or as big as a house; then so near
// to a ruler that one millimetre is a big step; ten steps; stretch the pawn to
// 45 mm; and three toys get measured.
import { useEffect, useRef, type PointerEvent } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { FILMS2 } from "../../../../../strings/print/films2";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Arrow, Pin, Tag } from "../kit/art";
import { piece } from "../kit/solids";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { Sheet, Swipe } from "./bits";
import { follow } from "./follow";
import { AntArt, HouseArt, LyingRuler, StandingRuler, ToyArt } from "./rulerArt";
import { markX } from "./tools";

const T = FILMS2.ruler;
const OPTIONS: ViewOptions = { frame: 40, focus: 28, orbit: false, look: "front" };
const GOAL = 45;
const [LOW, HIGH] = [16, 64];
const TINY: Cast = { tiny: [piece("pawn", 9, 6), { color: PLASTIC.violet, at: [-9, 0, 0], layer: 0 }] };
const GIANT: Cast = { giant: [piece("pawn", 66, 38), { color: PLASTIC.violet, at: [12, 0, 90] }] };
const RIGHT: Cast = { pawn: [piece("pawn", GOAL, 27), { color: PLASTIC.violet, at: [8, 0, 0] }] };
const SHORT: Cast = { pawn: [piece("pawn", 24, 27), { color: PLASTIC.violet, at: [8, 0, 0] }] };
const TOYS = ["brick", "car", "bear"] as const;
const LONG = { brick: 32, car: 75, bear: 60 } as const;

interface Art {
  who: "" | "ant" | "house";
  /** How near we are to the ruler: 0 = all of it … 1 = ten steps fill the picture. */
  zoom: number;
  steps: number;
  tall: number;
  /** The finger let go here. */
  tried: number;
  toy: number;
}

const FILM: FilmPlan<Art> = {
  art: { who: "", zoom: 0, steps: 0, tall: 24, tried: 0, toy: 0 },
  scenes: {
    ask: async ({ v, cast, loop, wait, show, still }) => {
      void v.lookAt("front", 400);
      await loop(async () => {
        cast(TINY);
        show({ who: "ant" });
        tourSfx.pop();
        await wait(300);
        v.hop("tiny");
        await wait(2100);
        cast(GIANT);
        show({ who: "house" });
        await v.moveModel("giant", [12, 0, 0], 420);
        flatSound.clunk();
        if (!still) v.shake("giant");
        await wait(2300);
      });
    },
    mm: async ({ cast, wait, tween, show }) => {
      cast(RIGHT);
      await wait(1100);
      await tween(1900, (t) => show({ zoom: t }));
      show({ steps: 1 });
      tourSfx.dust();
    },
    ten: ({ cast, show }) => {
      cast(RIGHT);
      show({ zoom: 1 });
    },
    size: async (take) => {
      take.cast(SHORT);
      await follow(take, (art) => art.tall, (tall) => take.v.setModel("pawn", piece("pawn", tall, 27), { color: PLASTIC.violet, at: [8, 0, 0] }));
    },
    home: async ({ cast, loop, wait, show }) => {
      cast({});
      await loop(async (n) => {
        show({ toy: n % 3 });
        tourSfx.place();
        await wait(2000);
      });
    },
  },
  after: {
    size: async ({ v, show, wait }) => {
      show({ tall: GOAL });
      v.setModel("pawn", piece("pawn", GOAL, 27), { color: PLASTIC.gold, at: [8, 0, 0] });
      await wait(150);
      v.hop("pawn");
      v.celebrate();
    },
  },
};

/** Ten taps, or one long press: a step every time. */
function Steps({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, beatId, did } = film;
  const far = box.w / 52;
  const near = (box.w * 0.94) / 12;
  const per = far * (near / far) ** art.zoom;
  const high = Math.min(box.h * 0.4, box.w * 0.42);
  const walker = markX(box.w, per, art.steps);
  const hold = useRef(0);
  const stop = () => window.clearInterval(hold.current);
  useEffect(() => () => window.clearInterval(hold.current), []);
  const step = () => {
    const steps = film.now().steps + 1;
    if (steps > 10) return;
    film.show({ steps });
    tourSfx.step(steps);
    if (steps === 10) film.onDid();
  };
  const live = beatId === "ten" && !did;
  return (
    <>
      <div className="pl-lt-ruling" style={{ opacity: beatId === "mm" ? Math.min(1, art.zoom * 5) : 1 }}>
        <span className="pl-lt-ruling-top">
          {beatId === "ten" && art.steps > 0 && <Tag key={art.steps} tone={did ? "yes" : "gold"}>{did ? T.cm : T.mm(art.steps)}</Tag>}
          {beatId === "mm" && art.steps > 0 && <Tag tone="gold">{T.one}</Tag>}
        </span>
        <span className="pl-lt-walker" style={{ width: per * 2.3, transform: `translateX(${walker}px)` }}><AntArt key={art.steps} className="is-hop" /></span>
        <LyingRuler w={box.w} per={per} high={high} lit={art.steps} upTo={Math.min(60, Math.max(11, Math.floor(box.w / per)))} />
      </div>
      {live && (
        <button
          type="button" className="pl-lt-all" aria-label={T.step} data-testid="film-steps"
          onPointerDown={() => { stop(); step(); hold.current = window.setInterval(step, 330); }} onPointerUp={stop} onPointerCancel={stop} onPointerLeave={stop}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") step(); }} onContextMenu={(e) => e.preventDefault()}
        />
      )}
      {live && art.steps === 0 && <span className="pl-lt-low"><Swipe way="down" /></span>}
    </>
  );
}

function Stretch({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, did } = film;
  const from = useRef<{ y: number; tall: number } | null>(null);
  const top = box.at([8, 0, art.tall], "front");
  const move = (e: PointerEvent) => {
    if (!from.current) return;
    const tall = Math.min(HIGH, Math.max(LOW, Math.round(from.current.tall + (from.current.y - e.clientY) / top.k)));
    if (tall === art.tall) return;
    film.show({ tall, tried: 0 });
    if (tall % 5 === 0) tourSfx.tick(tall % 10 === 0);
  };
  const drop = () => {
    if (!from.current) return;
    from.current = null;
    const { tall } = film.now();
    if (Math.abs(tall - GOAL) <= 2) film.onDid();
    else film.show({ tried: tall });
  };
  return (
    <>
      <Sheet size={box}>
        <StandingRuler box={box} x={-16} top={HIGH} now={art.tall} />
        <path d={`M${box.at([-16, 0, art.tall], "front").x} ${top.y}H${top.x}`} className="pl-lt-dash" />
        {!did && <path d={`M${box.at([-27, 0, GOAL], "front").x} ${box.at([0, 0, GOAL], "front").y}H${box.at([-14, 0, GOAL], "front").x}`} className="pl-lt-goal" />}
      </Sheet>
      <Pin at={box.at([8, 0, 0], "front")} dy={12} hold="head"><Tag key={did ? "yes" : "no"} tone={did ? "yes" : "gold"}>{T.mm(art.tall)}</Tag></Pin>
      {!did && (
        <button
          type="button" className="pl-lt-all is-pull" aria-label={T.stretch} data-testid="film-stretch"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = { y: e.clientY, tall: art.tall }; }} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}
          onKeyDown={(e) => {
            const way = { ArrowUp: 1, ArrowDown: -1 }[e.key];
            if (way) film.show({ tall: Math.min(HIGH, Math.max(LOW, art.tall + way)) });
            if (e.key === "Enter" && Math.abs(art.tall - GOAL) <= 2) film.onDid();
          }}
        />
      )}
      {!did && <Pin at={top} dy={-34}><span className="pl-lt-knob"><Arrow turn={-90} /><Arrow turn={90} /></span></Pin>}
      {!did && art.tried > 0 && <span className="pl-lt-high"><Tag key={art.tried} tone="amber">{art.tried < GOAL ? T.taller : T.smaller}</Tag></span>}
    </>
  );
}

function Toys({ box, toy }: { box: StageBox; toy: number }) {
  const name = TOYS[toy];
  const per = Math.min((box.w * 0.94) / 92, (box.h * 0.6) / 72);
  const high = Math.min(box.h * 0.22, 92);
  const x0 = markX(box.w, per, 0);
  return (
    <div className="pl-lt-ruling is-toys">
      <span className="pl-lt-ruling-top"><Tag key={name} tone="gold">{T.toys[name]}</Tag></span>
      <svg className="pl-lt-toy" viewBox={`${-x0 / per} -74 ${box.w / per} 74`} style={{ height: 74 * per }} aria-hidden="true">
        <g key={name} className="is-new"><ToyArt toy={name} /></g>
        <path key={`${name}l`} d={`M${LONG[name]} 0V-72`} stroke="#ffd166" strokeWidth="1" strokeDasharray="2.500 2.500" />
      </svg>
      <LyingRuler w={box.w} per={per} high={high} lit={LONG[name]} upTo={85} />
    </div>
  );
}

function Drawn({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, beatId } = film;
  const at = (x: number, z: number) => box.at([x, 0, z], "front");
  if (beatId === "ask") {
    if (!art.who) return null;
    const ant = art.who === "ant";
    return (
      <>
        <Pin key={art.who} at={at(ant ? 9 : -20, 0)} hold="foot"><span style={{ width: at(0, 0).k * (ant ? 24 : 26) }}>{ant ? <AntArt /> : <HouseArt />}</span></Pin>
        <span className="pl-lt-low" key={`${art.who}t`}><Tag tone="gold">{ant ? T.small : T.big}</Tag></span>
      </>
    );
  }
  if (beatId === "mm" && art.zoom < 0.2) return <Sheet size={box}><StandingRuler box={box} x={-12} top={60} now={GOAL} /></Sheet>;
  if (beatId === "mm" || beatId === "ten") return <Steps film={film} box={box} />;
  if (beatId === "size") return <Stretch film={film} box={box} />;
  return <Toys box={box} toy={art.toy} />;
}

export function Ruler(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, art } = film;
  const flat = beatId === "home" || beatId === "ten" || (beatId === "mm" && art.zoom > 0.05);
  return <StageCanvas film={film} options={OPTIONS} label={T.view} dim={flat ? "gone" : "none"}>{(box) => <Drawn film={film} box={box} />}</StageCanvas>;
}
