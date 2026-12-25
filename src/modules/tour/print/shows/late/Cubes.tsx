// Film "cubes": an idea floats over an empty plate; the child drops cubes with
// a finger, turns a wall round and finds the tower behind it; then the same
// cubes fly together as a chair, a castle and a dog.
import { useMemo, type PointerEvent } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { makeVox } from "../../../../../engine/print/vox";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS2 } from "../../../../../strings/print/films2";
import { Icon } from "../../../../../ui/icons/Icon";
import type { ShowStageProps } from "../../../show/types";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Pin, Tag } from "../kit/art";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { Sheet, Swipe } from "./bits";
import { follow } from "./follow";
import { aimer, degrees, degreesFrom, sight, useOrbit, type Aim, type Pose } from "./orbit";

type Cell = [number, number, number];
const T = FILMS2.cubes;
const MM = 10;
const SIDE = 4;
const SKY = 900;
const OPTIONS: ViewOptions = { frame: 32, focus: 14, orbit: true };

const spot = ([x, y, z]: Cell): Cell => [(x - 1.5) * MM, (y - 1.5) * MM, z * MM];
const CUBE: Solid[] = [{ kind: "vox", vox: makeVox([1, 1, 1], () => true), cell: MM }];
const PAINT = [PLASTIC.violet, PLASTIC.coral, PLASTIC.gold, PLASTIC.mint, PLASTIC.sky];
const blocks = (cells: Cell[]): Solid[] => {
  const has = new Set(cells.map(String));
  return [{ kind: "vox", vox: makeVox([SIDE, SIDE, 4], (x, y, z) => has.has(String([x, y, z]))), cell: MM }];
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const CHAIR: Cell[] = [
  [0, 0, 0], [2, 0, 0], [0, 2, 0], [2, 2, 0],
  ...range(9).map((i): Cell => [i % 3, Math.floor(i / 3), 1]),
  [0, 2, 2], [2, 2, 2], [1, 2, 2], [1, 2, 3],
];
const RIM = range(16).map((i): Cell => [i % 4, Math.floor(i / 4), 0]).filter(([x, y]) => x === 0 || y === 0 || x === 3 || y === 3);
const CASTLE: Cell[] = [...RIM, [0, 0, 1], [3, 0, 1], [0, 3, 1], [3, 3, 1], [3, 3, 2]];
const DOG: Cell[] = [
  [0, 1, 0], [0, 2, 0], [2, 1, 0], [2, 2, 0],
  [0, 1, 1], [0, 2, 1], [1, 1, 1], [1, 2, 1], [2, 1, 1], [2, 2, 1],
  [2, 1, 2], [2, 2, 2], [3, 1, 2], [3, 2, 2], [2, 1, 3], [2, 2, 3], [0, 1, 2],
];
const THINGS = [CHAIR, CASTLE, DOG];
const DREAMS = THINGS.map(blocks);

const WALL = [2, 3, 3, 2];
const FRONT = blocks(WALL.flatMap((tall, x) => range(tall).map((z): Cell => [x, 0, z])));
const TOWER = blocks(range(2).map((z): Cell => [1, 3, z]));
const HIDDEN: Cast = { wall: [FRONT, { color: PLASTIC.violet }], tower: [TOWER, { color: PLASTIC.coral }] };

/** The child's cubes wait high above the picture until a finger calls them. */
const MANY = 9;
const LOOSE: Cast = Object.fromEntries(range(MANY).map((i) => [`c${i}`, [CUBE, { color: PAINT[i % PAINT.length], at: [0, 0, SKY] }]]));
const flying = (cells: Cell[]): Cast => Object.fromEntries(cells.map((cell, i) => [`f${i}`, [CUBE, { color: PLASTIC.gold, at: spot(cell) }]]));
const PILE = flying(CHAIR);

interface Art {
  dropped: Cell[];
  /** The cube that has landed last. */
  landed: number;
  thing: number;
  found: boolean;
}

const FILM: FilmPlan<Art> = {
  art: { dropped: [], landed: 0, thing: -1, found: false },
  scenes: {
    before: async ({ v, cast, loop, wait, show }) => {
      cast({});
      void v.lookAt("hero", 600);
      await wait(900);
      await loop(async (n) => {
        show({ thing: n % 3 });
        v.setModel("dream", DREAMS[n % 3], { ghost: true, color: PLASTIC.sky, at: [0, 0, 0] });
        await wait(1500);
      });
    },
    stack: async (take) => {
      take.cast(LOOSE);
      void take.v.lookAt("hero", 500);
      await follow(take, (art) => art.dropped, (cells, before) => {
        const i = cells.length - 1;
        if (i < 0 || cells === before) return;
        const at = spot(cells[i]);
        void take.v.moveModel(`c${i}`, [at[0], at[1], 62], 0);
        void take.v.moveModel(`c${i}`, at, 330).then(() => {
          tourSfx.place();
          take.v.shake(`c${i}`);
          take.show({ landed: i + 1 });
        });
      });
    },
    turn: async ({ v, cast }) => {
      cast(HIDDEN);
      await v.lookAt("front", 700);
    },
    hidden: async ({ v, cast, loop, wait, show }) => {
      cast(HIDDEN);
      await v.lookAt("side", 900);
      show({ found: true });
      tourSfx.star(2);
      v.hop("tower");
      await loop(async () => {
        v.setModel("tower", TOWER, { color: PLASTIC.gold });
        await wait(420);
        v.setModel("tower", TOWER, { color: PLASTIC.coral });
        await wait(420);
      });
    },
    chair: async ({ v, cast, loop, wait, show, still }) => {
      cast(PILE);
      void v.lookAt("hero", 700);
      await loop(async (n) => {
        const cells = THINGS[n % 3];
        if (n > 0) {
          show({ thing: -1 });
          tourSfx.whoosh();
        }
        cells.forEach((cell, i) => void v.moveModel(`f${i}`, spot(cell), n === 0 ? 0 : 520 + i * 26));
        await wait(n === 0 ? 300 : 980);
        show({ thing: n % 3 });
        if (n > 0) tourSfx.place();
        if (!still) cells.forEach((_, i) => v.hop(`f${i}`));
        await wait(1500);
      });
    },
  },
};

/** Which plan square lies under the finger (a tower in the way counts as itself). */
function squareUnder(pose: Pose, w: number, h: number, px: number, py: number, towers: Cell[]): [number, number] {
  const look = sight(pose, OPTIONS.frame, w, h, px, py);
  const tall = (x: number, y: number) => towers.filter(([a, b]) => a === x && b === y).length;
  const cell = (v: number) => Math.min(SIDE - 1, Math.max(0, Math.floor(v / MM + SIDE / 2)));
  let at: [number, number] = [1, 1];
  for (let t = 0; t < 700; t += 1) {
    const [x, y, z] = look(t);
    at = [cell(x), cell(y)];
    const over = Math.abs(x) < 20 && Math.abs(y) < 20;
    if (z <= 0 || (over && z < tall(...at) * MM)) break;
  }
  return at;
}

function Plan({ box, aim }: { box: StageBox; aim: Aim }) {
  return (
    <Sheet size={box} className="pl-lt-plan">
      {range(SIDE * SIDE).map((i) => {
        const [x, y] = [(i % SIDE) - 2, Math.floor(i / SIDE) - 2];
        const corner = (dx: number, dy: number) => {
          const p = aim([(x + dx) * MM, (y + dy) * MM, 0]);
          return `${p.x} ${p.y}`;
        };
        return <path key={i} style={{ animationDelay: `${((x + y + 4) % 4) * 0.16}s` }} d={`M${corner(0.09, 0.09)}L${corner(0.91, 0.09)}L${corner(0.91, 0.91)}L${corner(0.09, 0.91)}Z`} />;
      })}
    </Sheet>
  );
}

function Badge() {
  return (
    <div className="pl-lt-badge">
      <svg viewBox="0 0 60 40" aria-hidden="true"><path d="M8 0l22 34L52 0" fill="none" stroke="#ff7a59" strokeWidth="7" /></svg>
      <span><Icon name="pencil" size="1.5em" /><i>{T.job}</i><b>{T.name}</b></span>
    </div>
  );
}

function Drawn({ film, box, pose }: { film: Film<Art>; box: StageBox; pose: Pose }) {
  const { art, beatId, did } = film;
  const aim = useMemo(() => aimer(pose, OPTIONS.frame, box.w, box.h), [pose, box.w, box.h]);
  if (beatId === "before") return <Badge />;
  if (beatId === "stack") {
    const { dropped } = art;
    const drop = (e: PointerEvent) => {
      if (dropped.length >= MANY || !film.view) return;
      const room = e.currentTarget.getBoundingClientRect();
      const [x, y] = squareUnder(pose, box.w, box.h, e.clientX - room.left, e.clientY - room.top, dropped);
      const z = dropped.filter(([a, b]) => a === x && b === y).length;
      if (z > 3) return;
      tourSfx.pop();
      film.show({ dropped: [...dropped, [x, y, z]] });
      if (dropped.length === 2) film.onDid();
    };
    return (
      <>
        {dropped.length < 3 && <Plan box={box} aim={aim} />}
        <button type="button" className="pl-lt-all" aria-label={T.tap} onPointerDown={drop} data-testid="film-drop" />
        {dropped.length === 0 && <Pin at={aim([5, -5, 4])} hold="head"><span className="pl-lt-tapping"><Swipe way="down" /></span></Pin>}
        {art.landed > 0 && <span className="pl-lt-count"><Tag key={Math.min(3, art.landed)} tone={art.landed >= 3 ? "yes" : "gold"}>{T.count(Math.min(3, art.landed))}</Tag></span>}
      </>
    );
  }
  if (beatId === "turn") return did ? null : <span className="pl-lt-low"><Swipe /></span>;
  return (
    <>
      <span className="pl-lt-shield" />
      {beatId === "hidden" && art.found && <Pin at={aim([-5, 8, 28])} hold="foot" className="pl-lt-bob"><Tag tone="gold">{T.here}</Tag></Pin>}
      {beatId === "chair" && art.thing >= 0 && <span className="pl-lt-low"><Tag key={art.thing} tone="gold">{T.things[art.thing]}</Tag></span>}
    </>
  );
}

export function Cubes(props: ShowStageProps) {
  const { film, pose, hands } = useOrbit(useFilm(props, FILM), OPTIONS);
  // Seen from the side, or from high above, the tower shows itself.
  const seen = degreesFrom(pose, "front") > 48 || degrees(pose.lift) > 40;
  const turned = (then: () => void) => {
    then();
    if (film.beatId === "turn" && seen && !film.did) film.onDid();
  };
  return (
    <div
      className="pl-lt" {...hands}
      onPointerMove={(e) => turned(() => hands.onPointerMove(e))}
      onPointerUp={(e) => turned(() => hands.onPointerUp(e))}
    >
      <StageCanvas film={film} options={OPTIONS} label={T.view}>{(box) => <Drawn film={film} box={box} pose={pose} />}</StageCanvas>
    </div>
  );
}
