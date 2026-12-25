// "Three Ways to Move": the nozzle flies over the plate on a grid of 0 … 3 in
// every direction. One axis at a time, then three numbers, then all of them.
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { FILMS1 } from "../../../../../strings/print/films1";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import type { ViewOptions } from "../../three/api";
import { Arrow, Mark, Pin, Tag } from "../kit/art";
import { StageCanvas } from "../kit/StageCanvas";
import type { Scene } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import "./axes.css";

const T = FILMS1.axes;
type Axis = "x" | "y" | "z";
type Grid = readonly [number, number, number];
const AXES: Axis[] = ["x", "y", "z"];
const INKS: Record<Axis, string> = { x: "#ff5d7d", y: "#4fd07a", z: "#5f9bff" };
/** Which way each arrow points on the screen (seen from the front right). */
const TURN: Record<Axis, [number, number]> = { x: [180, 0], y: [140, -40], z: [90, -90] };
const VIEW: ViewOptions = { frame: 37, focus: 15, orbit: false };

const room = ([x, y, z]: Grid): [number, number, number] => [-15 + x * 12, -15 + y * 12, 1.5 + z * 9];
const STAR: Grid = [2, 2, 1];

interface Art {
  pos: Grid;
  pushes: number;
  lines: number;
  busy: boolean;
  /** Numbers told so far (beat "code"). */
  told: number;
  /** The nozzle does not know: where the question mark is. */
  lost: Grid | null;
}
const START: Art = { pos: [1, 1, 0], pushes: 0, lines: 0, busy: false, told: 0, lost: null };

const only = (axis: Axis, pos: Grid): Scene<Art> => async ({ v, cast, show }) => {
  cast({});
  v.setAxes(axis);
  show({ pos });
  void v.lookAt("hero", 500);
  await v.setNozzle(room(pos), 600);
};

const FILM: FilmPlan<Art> = {
  art: START,
  scenes: {
    how: async ({ v, cast, loop, show, wait }) => {
      cast({});
      void v.lookAt("hero", 0);
      const stops: Grid[] = [[1, 1, 1], [3, 1, 2], [0, 2, 2], [2, 0, 1], [1, 3, 3]];
      await v.setNozzle(room(stops[0]), 0);
      await wait(500);
      await loop(async (n) => {
        const to = stops[(n + 1) % stops.length];
        await v.setNozzle(room(to), 620);
        show({ lost: to });
        tourSfx.chat(n % 2 === 0);
        await wait(760);
        show({ lost: null });
      });
    },
    x: only("x", [1, 1, 0]),
    y: only("y", [1, 1, 0]),
    z: only("z", [1, 1, 0]),
    code: async ({ v, cast, show, wait }) => {
      cast({});
      v.setAxes(true);
      show({ pos: [0, 0, 0] });
      await v.setNozzle(room([0, 0, 0]), 500);
      await wait(500);
      const goal: Grid = [3, 1, 2];
      const at: [number, number, number] = [0, 0, 0];
      for (const [i, axis] of AXES.entries()) {
        for (let n = 1; n <= goal[i]; n++) {
          const from = room(at);
          at[i] = n;
          tourSfx.step(n);
          await v.drawLine(`${axis}${n}`, [from, room(at)], 380, INKS[axis]);
          show({ pos: [...at], told: i + (n === goal[i] ? 1 : 0) });
          await wait(90);
        }
        tourSfx.pop();
        await wait(420);
      }
      v.setStar(room(at));
      await v.setNozzle([room(at)[0], room(at)[1], room(at)[2] + 13], 500);
      v.celebrate();
      tourSfx.star(2);
    },
    try: async ({ v, cast, show }) => {
      cast({});
      v.setAxes(true);
      show({ pos: [1, 1, 0] });
      v.setStar(room(STAR));
      void v.lookAt("hero", 500);
      await v.setNozzle(room([1, 1, 0]), 600);
    },
  },
  after: {
    try: async ({ v, wait, loop }) => {
      v.setStar(null);
      v.celebrate();
      tourSfx.star(3);
      await wait(200);
      // A happy loop.
      const [x, y, z] = room(STAR);
      await loop(async () => {
        for (let i = 1; i <= 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          await v.setNozzle([x + Math.sin(a) * 9, y + Math.sin(a * 2) * 5, z + 4 - Math.cos(a) * 4], 90);
        }
        await wait(900);
      });
    },
  },
};

async function push(film: Film<Art>, axis: Axis, way: 1 | -1) {
  const { view } = film;
  const { pos, busy, lines, pushes } = film.now();
  if (busy || !view || (film.did && film.beatId === "try")) return;
  const i = AXES.indexOf(axis);
  const next = pos.map((n, k) => (k === i ? n + way : n)) as unknown as Grid;
  film.show({ busy: true });
  if (next[i] < 0 || next[i] > 3) {
    // The end of the rail: a soft bump and back.
    const [from, to] = [room(pos), room(next)];
    tourSfx.bonk();
    await view.setNozzle(from.map((n, k) => n + (to[k] - n) * (axis === "z" && way < 0 ? 0 : 0.16)) as [number, number, number], 110);
    await view.setNozzle(from, 140);
    film.show({ busy: false });
    return;
  }
  flatSound.motor(0.4);
  await view.drawLine(`p${lines}`, [room(pos), room(next)], 430, INKS[axis]);
  film.show({ pos: next, busy: false, lines: lines + 1, pushes: pushes + 1 });
  tourSfx.step(next[i]);
  if (film.beatId !== "try") {
    // One push does it; a moment longer for those who want to go back too.
    if (pushes >= 1) film.onDid();
    else window.setTimeout(film.onDid, 1500);
  } else if (next.every((n, k) => n === STAR[k])) film.onDid();
}

function Rocker({ film, axis, big }: { film: Film<Art>; axis: Axis; big: boolean }) {
  return (
    <span className={`pl-rock ${big ? "is-big" : ""}`} style={{ "--key": INKS[axis] } as React.CSSProperties}>
      {([-1, 1] as const).map((way, k) => (
        <button key={way} type="button" aria-label={T.push[axis][k]} data-testid={`film-${axis}${way > 0 ? "+" : "-"}`} onClick={() => void push(film, axis, way)}>
          <Arrow turn={TURN[axis][k]} />
        </button>
      ))}
      <b aria-hidden="true">{axis.toUpperCase()}</b>
    </span>
  );
}

const CODE = [["x", 3], ["y", 1], ["z", 2]] as const;

export function AxesStage(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, art } = film;
  const axis = AXES.find((id) => id === beatId);
  const rocks = axis ? [axis] : AXES;
  const dock = axis || beatId === "try" ? rocks.map((id) => <Rocker key={id} film={film} axis={id} big={Boolean(axis)} />) : null;
  return (
    <StageCanvas film={film} options={VIEW} label={T.label} dock={dock} hasDock>
      {({ at }) => (
        <>
          {beatId === "how" && art.lost && <Pin at={at(room(art.lost))} dy={-4} dx={52}><Mark kind="ask" /></Pin>}
          {beatId === "code" && (
            <div className="pl-axes-code">
              {CODE.map(([id, n], i) => (art.told > i || art.pos[i] > 0 ? <Tag key={id} tone={id}>{id.toUpperCase()} {art.told > i ? n : art.pos[i]}</Tag> : null))}
            </div>
          )}
        </>
      )}
    </StageCanvas>
  );
}
