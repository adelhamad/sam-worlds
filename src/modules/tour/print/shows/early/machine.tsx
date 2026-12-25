// "The Making Machine": an empty chess board, a sleeping printer that wakes up,
// and the first pawn. Two pictures share the stage: the board and the printer.
import { FILMS1 } from "../../../../../strings/print/films1";
import { makeVox } from "../../../../../engine/print/vox";
import type { PieceName, Solid } from "../../../../../engine/print/types";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { HoldPrint } from "../kit/HoldPrint";
import { screenSpot } from "../kit/project";
import { Pin } from "../kit/art";
import { lying, piece } from "../kit/solids";
import { StageCanvas } from "../kit/StageCanvas";
import type { Cast, Take } from "../kit/take";
import { useFilm, type FilmPlan } from "../kit/useFilm";
import { MeltLens } from "./MeltLens";
import "./machine.css";

const T = FILMS1.machine;

// ------------------------------------------------------------------ the board

const BOARD_VIEW: ViewOptions = { frame: 48, focus: 10, set: "none", orbit: false };
const CELL = 12;
const BOARD: Solid[] = [{ kind: "vox", vox: makeVox([6, 6, 1], () => true), cell: CELL }];
const DARK: Record<string, string> = {};
for (let i = 0; i < 36; i++) if ((i + Math.floor(i / 6)) % 2 === 0) DARK[`${i % 6},${Math.floor(i / 6)},0`] = "#6a55c9";
const SQUARES = { color: "#f3e6c8", tint: DARK, layer: 0 };
const TOP = CELL;
const square = (x: number, y: number): [number, number, number] => [(x - 2.5) * CELL, (y - 2.5) * CELL, TOP];

const MEN: PieceName[] = ["pawn", "rook", "bishop", "knight", "queen", "king"];
const TALL: Record<PieceName, number> = { pawn: 17, rook: 19, bishop: 22, knight: 21, queen: 25, king: 27 };
const SMALL = Object.fromEntries(MEN.map((name) => [name, piece(name, TALL[name], 10.5)])) as Record<PieceName, Solid[]>;
const SHRINK = [38, 34, 30, 26, 23, 20, 18].map((tall) => piece("pawn", tall, tall * 0.62));
const KING_DOWN = lying(SMALL.king, TALL.king);
const board = (more: Cast = {}): Cast => ({ board: [BOARD, { ...SQUARES, at: [0, 0, 0] }], ...more });
const LOST: Array<[PieceName, number, number]> = [["rook", 0, 3], ["knight", 1, 4], ["bishop", 4, 4], ["queen", 3, 4], ["pawn", 1, 2], ["pawn", 4, 2], ["pawn", 3, 1]];

async function lose({ v, cast, wait, loop, still }: Take<object>) {
  const men = LOST.map(([name, x, y], i) => [`m${i}`, [SMALL[name], { color: PLASTIC.violet, at: square(x, y), layer: 0.7 }]] as const);
  cast(board({ king: [SMALL.king, { color: PLASTIC.gold, at: square(2, 2), layer: 0.7 }], ...(still ? {} : Object.fromEntries(men)) }));
  void v.lookAt("hero", 0);
  if (!still) {
    await wait(900);
    // One after another they slip off the edge of the board.
    for (const [id, [, { at }]] of men) {
      const side = at[0] < 0 ? -1 : 1;
      flatSound.pop();
      void v.moveModel(id, [at[0] * 1.2 + side * 26, at[1], TOP + 7], 330).then(() => v.moveModel(id, [at[0] + side * 46, at[1], -70], 380)).then(() => v.removeModel(id));
      await wait(260);
    }
    await wait(700);
    v.hop("king");
    await wait(900);
    v.shake("king");
    await wait(620);
  }
  tourSfx.bonk();
  await v.tipModel("king", "right", KING_DOWN, { color: PLASTIC.gold, at: square(2, 2), layer: 0 }, 800);
  await loop(async () => {
    await wait(2400);
    v.shake("king");
  });
}

async function crown({ v, cast, wait, tween }: Take<object>) {
  // The new pawn, still as big as it came out, turns in the light. Then it hops onto its square and the king gets up.
  cast(board({ king: [KING_DOWN, { color: PLASTIC.gold, at: square(4, 4), layer: 0 }], pawn: [SHRINK[0], { color: PLASTIC.coral, at: [0, 0, TOP], layer: 0.9 }] }));
  void v.lookAt("side", 0);
  void v.lookAt("hero", 2600);
  await wait(400);
  v.hop("pawn");
  await wait(2000);
  const to = square(2, 1);
  let size = 0;
  await tween(800, (t) => {
    const next = Math.min(SHRINK.length - 1, Math.floor(t * SHRINK.length));
    const at: [number, number, number] = [to[0] * t, to[1] * t, TOP + Math.sin(t * Math.PI) * 26];
    if (next === size) void v.moveModel("pawn", at, 0);
    else v.setModel("pawn", SHRINK[next], { color: PLASTIC.coral, at, layer: 0.8 });
    size = next;
  });
  v.setModel("pawn", SMALL.pawn, { color: PLASTIC.coral, at: to, layer: 0.7 });
  tourSfx.place();
  v.hop("pawn");
  await wait(420);
  v.celebrate();
  v.setModel("king", SMALL.king, { color: PLASTIC.gold, at: square(4, 4), layer: 0.7 });
  v.hop("king");
  tourSfx.star(2);
  await wait(900);
  v.hop("pawn");
}

const ROW = MEN.map((name, i) => [name, square(i, i % 2 ? 3 : 2)] as const);
async function promise({ v, cast, wait, loop }: Take<object>) {
  const dreams = Object.fromEntries(ROW.slice(1).map(([name, at]) => [name, [SMALL[name], { ghost: true, color: "#ffe9ad", at }]] as const));
  cast(board({ ...dreams, pawn: [SMALL.pawn, { ghost: true, color: "#ffe9ad", at: ROW[0][1] }] }));
  void v.lookAt("hero", 600);
  await wait(1300);
  v.setModel("pawn", SMALL.pawn, { color: PLASTIC.coral, at: ROW[0][1], layer: 0.7 });
  v.hop("pawn");
  tourSfx.stamp();
  await wait(1100);
  await loop(async (n) => {
    // The next ones cannot wait.
    v.hop(ROW[1 + (n % 5)][0]);
    await wait(520);
    if (n % 5 === 4) await wait(1500);
  });
}

const BOARD_FILM: FilmPlan<object> = { art: {}, scenes: { lost: lose, pawn: crown, promise } };

// ---------------------------------------------------------------- the printer

const PRINTER_VIEW: ViewOptions = { frame: 100, set: "printer", orbit: false };
const PAWN = piece("pawn", 62, 40);
const PAWN_TOP = 62;
const pawn: Cast = { pawn: [PAWN, { color: PLASTIC.coral, layer: 1 }] };

const PRINTER_FILM: FilmPlan<object> = {
  art: {},
  scenes: {
    lost: ({ v, cast }) => { cast({}); v.setHeat(0); void v.lookAt("front", 0); },
    idea: async ({ v, cast, wait }) => {
      cast({});
      v.setHeat(0);
      void v.lookAt("front", 0);
      await wait(900);
      void v.lookAt("hero", 2600);
      for (const part of ["spool", "bed", "rail", "screen"] as const) {
        v.glow(part);
        flatSound.knob();
        await wait(560);
      }
      v.glow(null);
    },
    start: ({ v, cast }) => { cast({}); v.setHeat(0); void v.lookAt("hero", 700); v.glow("screen"); },
    melt: async ({ v, cast, loop, wait }) => {
      cast({});
      v.setHeat(1);
      void v.lookAt("close", 1300);
      await v.setNozzle([-16, -10, 0.4], 900);
      await loop(async (n) => {
        v.clearLines();
        flatSound.motor(3.2);
        await v.drawLine("bead", [[-18, -12, 0], [16, -12, 0], [16, -5, 0], [-16, -5, 0], [-16, 2, 0], [16, 2, 0]], n ? 5200 : 4600, PLASTIC.coral);
        await wait(700);
      });
    },
    layers: ({ v, cast }) => { cast(pawn); v.setCut(0); v.setHeat(1); void v.lookAt("hero", 900); void v.setNozzle([0, 0, 0.5], 700); },
    pawn: ({ v, cast }) => { cast(pawn); v.setHeat(0.4); },
  },
  after: {
    start: async ({ v, wait }) => {
      v.glow(null);
      tourSfx.run();
      v.celebrate();
      const heat = [0.2, 0.45, 0.7, 1];
      for (const [i, at] of ([[-30, 30, 20], [30, 30, 8], [30, -30, 30], [0, 0, 3]] as Array<[number, number, number]>).entries()) {
        v.setHeat(heat[i]);
        flatSound.motor(0.3);
        await v.setNozzle(at, 420);
      }
      await wait(100);
    },
    layers: async ({ v }) => {
      v.setCut(null);
      v.celebrate();
      await v.setNozzle(null, 700);
      v.hop("pawn");
    },
  },
};

const PRINTING = new Set(["idea", "start", "melt", "layers"]);

export function MachineStage(props: ShowStageProps) {
  const { beatId, did, onDid } = props;
  const table = useFilm(props, BOARD_FILM);
  const film = useFilm(props, PRINTER_FILM);
  const printing = PRINTING.has(beatId);
  return (
    <div className={`pl-machine ${printing ? "is-printing" : ""} is-${beatId}`}>
      <div className="pl-machine-board"><StageCanvas film={table} options={BOARD_VIEW} label={T.label} /></div>
      <div className="pl-machine-printer">
        <StageCanvas film={film} options={PRINTER_VIEW} label={T.label}>
          {({ at }) => (
            <>
              {beatId === "start" && !did && (
                <button type="button" className="pl-machine-start" aria-label={T.screen} data-testid="film-start" onClick={onDid}>
                  <Pin at={at(screenSpot(PRINTER_VIEW))}><span className="pl-machine-ring" /></Pin>
                </button>
              )}
              {beatId === "melt" && <MeltLens />}
              {beatId === "layers" && <HoldPrint view={film.view} to={PAWN_TOP} ms={6500} label={FILMS1.hold} onDone={onDid} />}
            </>
          )}
        </StageCanvas>
      </div>
    </div>
  );
}
