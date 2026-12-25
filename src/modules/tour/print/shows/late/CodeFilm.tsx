// Film "code": a line types itself and a cylinder pops up; the child makes h
// and r bigger and moves a ball up with its number; two lines of code stand
// beside a real pawn.
import { useMemo } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { codeSolids } from "../../../../../engine/print/pieces";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS2 } from "../../../../../strings/print/films2";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Pin, Tag } from "../kit/art";
import { piece } from "../kit/solids";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { CodeCard, Sheet, Span, Stepper } from "./bits";
import { glide } from "./follow";
import { codeLength, typeOut, type CodeBit } from "./tools";

const T = FILMS2.code;
const CELL = 3.6;
const OPTIONS: ViewOptions = { frame: 30, focus: 25, orbit: false };
const BODY = { h: 5, r: 2 };
const BALL = 3;
const ON_TOP = 7;

const can = (h: number, r: number): Solid[] => codeSolids([{ shape: "cylinder", up: 0, nums: { h, r } }], CELL);
const FIRST = can(3, 2);
const BODY_MADE = can(BODY.h, BODY.r);
const BALL_MADE: Solid[] = [{ kind: "ball", at: [0, 0, 0], r: BALL * CELL }];
const PAWN = piece("pawn", (ON_TOP + BALL) * CELL, 23);
const VIOLET = { color: PLASTIC.violet };

const CYLINDER = (h: number, r: number, on: "h" | "r" | "" = ""): CodeBit[] => ["cylinder(h = ", { n: h, on: on === "h" }, ", r = ", { n: r, on: on === "r" }, ");"];
const SPHERE = (up: number, on: boolean): CodeBit[][] => [["translate([0, 0, ", { n: up, on }, "])"], ["  sphere(r = ", { n: BALL }, ");"]];
const LETTERS = codeLength([CYLINDER(3, 2)]);

interface Art {
  typed: number;
  busy: boolean;
  h: number;
  r: number;
  up: number;
  names: boolean;
}

const PAIR: Cast = {
  body: [BODY_MADE, { ...VIOLET, at: [-14, 0, 0] }],
  ball: [BALL_MADE, { ...VIOLET, at: [-14, 0, ON_TOP * CELL] }],
  pawn: [PAWN, { color: PLASTIC.gold, at: [15, 0, 90] }],
};

const FILM: FilmPlan<Art> = {
  art: { typed: Infinity, busy: false, h: 3, r: 2, up: 3, names: false },
  scenes: {
    type: async (take) => {
      const { v, cast, show, wait } = take;
      cast({});
      show({ typed: 0, busy: true });
      void v.lookAt("hero", 500);
      await wait(1000);
      await typeOut(take, LETTERS, (typed) => show({ typed }), () => tourSfx.tick());
      await wait(300);
      v.setModel("body", FIRST, { ...VIOLET, at: [0, 0, 0] });
      v.hop("body");
      v.celebrate();
      tourSfx.star(2);
    },
    h: async (take) => {
      take.cast({ body: [FIRST, VIOLET] });
      void take.v.lookAt("hero", 400);
      await glide(take, (art) => art.h, (h) => take.v.setModel("body", can(h, 2), VIOLET));
    },
    r: async (take) => {
      take.cast({ body: [BODY_MADE, VIOLET] });
      take.show({ h: BODY.h });
      void take.v.lookAt("hero", 400);
      await glide(take, (art) => art.r, (r) => take.v.setModel("body", can(BODY.h, r), VIOLET));
    },
    ball: async (take) => {
      take.cast({ body: [BODY_MADE, VIOLET], ball: [BALL_MADE, { color: PLASTIC.gold, at: [0, 0, 3 * CELL] }] });
      take.show({ h: BODY.h });
      void take.v.lookAt("hero", 400);
      await glide(take, (art) => art.up, (up) => void take.v.moveModel("ball", [0, 0, up * CELL], 0));
    },
    pawn: async ({ v, cast, show, wait, loop, still }) => {
      cast(PAIR);
      show({ h: BODY.h, up: ON_TOP });
      void v.lookAt("front", 700);
      await wait(1100);
      await v.moveModel("pawn", [15, 0, 0], 480);
      tourSfx.place();
      show({ names: true });
      if (still) v.setModel("hint", PAWN, { ghost: true, color: PLASTIC.gold, at: [-14, 0, 0] });
      else await loop(async () => {
        // The outline of the real one, laid over the coded one: nearly!
        v.setModel("hint", PAWN, { ghost: true, color: PLASTIC.gold, at: [-14, 0, 0] });
        await wait(1500);
        v.removeModel("hint");
        await wait(700);
      });
    },
  },
};

function Program({ film }: { film: Film<Art> }) {
  const { art, beatId } = film;
  const two = beatId === "ball" || beatId === "pawn";
  const on = beatId === "h" || beatId === "r" ? beatId : "";
  const lines = [CYLINDER(art.h, art.r, on), ...(two ? SPHERE(art.up, beatId === "ball") : [])];
  return <span className="pl-lt-program"><CodeCard lines={lines} typed={art.typed} busy={art.busy} /></span>;
}

/** The arrow that shows what the number measures. */
function Measure({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, beatId } = film;
  // In this view "sideways" on the screen is this way on the plate.
  const [cx, cy] = [Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)];
  const side = (mm: number, z: number) => box.at([mm * cx, mm * cy, z]);
  if (beatId === "h") {
    const x = -2 * CELL - 5;
    return <><Sheet size={box}><Span from={side(x, 0)} to={side(x, art.h * CELL)} /></Sheet><Pin at={side(x - 5, (art.h * CELL) / 2)}><Tag tone="gold">h</Tag></Pin></>;
  }
  if (beatId === "r") {
    const z = BODY.h * CELL;
    const dot = side(0, z);
    return <><Sheet size={box}><circle cx={dot.x} cy={dot.y} r="7" fill="#ffd166" /><Span from={dot} to={side(art.r * CELL, z)} /></Sheet><Pin at={side((art.r * CELL) / 2, z + 5)}><Tag tone="gold">r</Tag></Pin></>;
  }
  if (beatId === "ball") {
    const x = BALL * CELL + 5;
    return <><Sheet size={box}><Span from={side(x, 0)} to={side(x, art.up * CELL)} /></Sheet><Pin at={side(x + 5, (art.up * CELL) / 2)}><Tag tone="gold">{T.up}</Tag></Pin></>;
  }
  if (!art.names) return null;
  return (
    <>
      <Pin at={box.at([-14, 0, -3], "front")} hold="head"><Tag>{T.yours}</Tag></Pin>
      <Pin at={box.at([15, 0, -3], "front")} hold="head"><Tag tone="gold">{T.real}</Tag></Pin>
    </>
  );
}

function Knob({ film }: { film: Film<Art> }) {
  const { art, beatId, did } = film;
  const step = (patch: Partial<Art>, done: boolean) => {
    film.show(patch);
    flatSound.knob();
    if (done) film.onDid();
  };
  const call = did ? null : "up";
  if (beatId === "h") return <Stepper key="h" name="h" value={art.h} min={1} max={8} call={call} onStep={(h) => step({ h }, h >= 5)} />;
  if (beatId === "r") return <Stepper key="r" name="r" value={art.r} min={1} max={5} call={call} onStep={(r) => step({ r }, r >= 4)} />;
  if (beatId === "ball") {
    return (
      <Stepper
        key="up" name={T.up} value={art.up} min={0} max={ON_TOP} call={call}
        onStep={(up) => {
          step({ up }, up >= ON_TOP);
          if (up >= ON_TOP) film.view?.hop("body");
        }}
      />
    );
  }
  return null;
}

export function CodeFilm(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const dock = useMemo(() => <Knob film={film} />, [film]);
  return (
    <StageCanvas film={film} options={OPTIONS} label={T.view} hasDock dock={dock} className="is-coded">
      {(box) => <><Program film={film} /><Measure film={film} box={box} /></>}
    </StageCanvas>
  );
}
