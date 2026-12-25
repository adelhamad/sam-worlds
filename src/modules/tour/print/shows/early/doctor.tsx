// "The Print Doctor": silly prints, a lens that finds thin hairs between two
// towers, one knob to turn, and a clean new print.
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS1 } from "../../../../../strings/print/films1";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Pin, Tag, Thermo } from "../kit/art";
import { between, piece } from "../kit/solids";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Take } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { Hairs, LensGlass } from "./doctorArt";
import { HeatDial } from "./HeatDial";
import { noodle } from "./noodles";

const T = FILMS1.doctor;
const VIEW: ViewOptions = { frame: 24, focus: 14, orbit: false };

// ---- the parade
const TALL = 30;
const PAWN = piece("pawn", TALL, 20);
const SLIPPED: Array<[Solid[], number, number]> = [[between(PAWN, 0, 9), 0, 0], [between(PAWN, 9, 17), 3.6, 9], [between(PAWN, 17, TALL), 7.2, 17]];
const STUMP: Solid[] = [{ kind: "box", at: [0, 0, 0], size: [15, 15, 7] }];
const HEAP = [0, 1, 2, 3, 4, 5].map((i) => noodle(i + 11, [-5 + i * 2, (i % 3) * 3 - 3, 19 - (i % 3) * 3], 11));
const LEAN: Solid[] = Array.from({ length: 15 }, (_, i): Solid => ({ kind: "spin", at: [((i / 14) ** 2) * 9, 0, 0], profile: [[8 - i * 0.22 + Math.sin(i * 1.3) * 0.5, i * 1.8], [8 - i * 0.22 + Math.sin(i * 1.3) * 0.5, i * 1.8 + 1.8]] }));

// ---- the two towers
const X = 8.5;
const HIGH = 26;
const TOWER: Solid[] = [-X, X].map((x): Solid => ({ kind: "spin", at: [x, 0, 0], profile: [[6, 0], [6, 2.4], [3.8, 3.4], [3.4, HIGH - 5], [4.4, HIGH - 4], [4.4, HIGH - 2], [0.6, HIGH + 2]] }));
const INK = PLASTIC.coral;
const towers = { towers: [TOWER, { color: INK }] as [Solid[], { color: string }] };
const MOST = 9;

interface Art {
  hairs: number;
  heat: number;
  lit: number;
  drip: boolean;
}

async function parade({ v, wait, still }: Take<Art>) {
  const walk = async (ids: string[], at: (id: string) => [number, number, number]) => {
    await Promise.all(ids.map((id) => { const [x, y, z] = at(id); return v.moveModel(id, [x, y, z], 520); }));
    ids.forEach((id) => v.shake(id));
    tourSfx.bonk();
  };
  const leave = async (ids: string[], at: (id: string) => [number, number, number]) => {
    await wait(1100);
    await Promise.all(ids.map((id) => { const [x, y, z] = at(id); return v.moveModel(id, [x - 60, y, z], 420); }));
    ids.forEach((id) => v.removeModel(id));
  };
  const slip = SLIPPED.map((_, i) => `a${i}`);
  const slipAt = (id: string): [number, number, number] => { const [, x, z] = SLIPPED[Number(id[1])]; return [x - 3.6, 0, z]; };
  SLIPPED.forEach(([solids, x, z], i) => v.setModel(`a${i}`, solids, { color: PLASTIC.violet, at: [x + 56, 0, z] }));
  await walk(slip, slipAt);
  if (still) return;
  await leave(slip, slipAt);
  const here = (): [number, number, number] => [0, 0, 0];
  v.setModel("b", STUMP, { color: PLASTIC.mint, at: [60, 0, 0] });
  await walk(["b"], here);
  await Promise.all(HEAP.map((line, i) => v.drawLine(`h${i}`, line, 420 + i * 60, PLASTIC.mint)));
  await wait(900);
  v.clearLines();
  await leave(["b"], here);
  v.setModel("c", LEAN, { color: PLASTIC.gold, at: [60, 0, 0] });
  await walk(["c"], () => [-4, 0, 0]);
  await leave(["c"], () => [-4, 0, 0]);
}

const FILM: FilmPlan<Art> = {
  art: { hairs: MOST, heat: 250, lit: 0, drip: false },
  scenes: {
    sick: async (take) => {
      take.cast({});
      void take.v.lookAt("hero", 0);
      await take.wait(300);
      await take.loop(() => parade(take));
    },
    look: ({ v, cast }) => { cast(towers); void v.lookAt("front", 500); },
    think: async ({ v, cast, show, loop, wait, still }) => {
      cast(towers);
      void v.lookAt("front", 500);
      v.setHeat(1);
      if (still) return;
      await loop(async () => {
        show({ hairs: 0, drip: true });
        await v.setNozzle([-X, 0, HIGH + 2.4], 300);
        for (let i = 1; i <= MOST; i++) {
          await v.setNozzle([i % 2 ? X : -X, 0, HIGH + 2.4], 430);
          show({ hairs: i });
          await wait(60);
        }
        await wait(900);
      });
    },
    one: ({ v, cast }) => { cast(towers); void v.lookAt("front", 400); },
    cured: async ({ v, cast, wait, show }) => {
      cast(towers);
      show({ hairs: 0, heat: 210 });
      void v.lookAt("hero", 700);
      v.setCut(0);
      v.setHeat(0.75);
      await v.setNozzle([0, 0, 0.5], 250);
      flatSound.motor(3);
      const printed = v.printTo(HIGH + 2.2, 3600);
      for (let i = 1; i <= 4; i++) {
        await wait(780);
        show({ lit: i });
        tourSfx.step(i);
      }
      await printed;
      await v.setNozzle(null);
      v.setCut(null);
      v.celebrate();
      v.hop("towers");
      tourSfx.star(3);
    },
  },
  after: {
    look: async ({ wait }) => { tourSfx.star(1); await wait(10); },
    one: ({ v }) => { v.hop("towers"); v.celebrate(); },
  },
};

/** Where the hairs hang, in pixels (front view). */
function gapOf(box: StageBox) {
  const [a, b] = [box.at([-X + 3.4, 0, HIGH - 2], "front"), box.at([X - 3.4, 0, 4], "front")];
  return { left: a.x, right: b.x, top: a.y, foot: b.y };
}

function Lens({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { did, onDid } = film;
  const gap = gapOf(box);
  const size = Math.max(110, Math.min(box.w, box.h) * 0.42);
  const [at, setAt] = useState({ x: box.w - size * 0.5, y: size * 0.55 });
  const [touched, setTouched] = useState(false);
  const seen = useRef(0);
  const go = (x: number, y: number, much: number) => {
    setAt({ x: Math.min(box.w, Math.max(0, x)), y: Math.min(box.h, Math.max(0, y)) });
    setTouched(true);
    const over = x > gap.left - size * 0.2 && x < gap.right + size * 0.2 && y > gap.top - size * 0.1 && y < gap.foot + size * 0.1;
    if (!over || did) return;
    // Looked at for a moment, not only flown over.
    seen.current += much;
    if (seen.current > 14) onDid();
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.type === "pointermove" && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    go(e.clientX - rect.left, e.clientY - rect.top - size * 0.12, 1);
  };
  const key = (e: KeyboardEvent) => {
    const way = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (way) go(at.x + way[0], at.y + way[1], 4);
  };
  return (
    <>
      <Hairs {...gap} count={MOST} faint />
      <Hairs {...gap} count={MOST} lens={{ ...at, r: size / 2 }} />
      <button
        type="button" className="pl-lens-pad" aria-label={T.lens} data-testid="film-lens" onKeyDown={key}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={move}
        onPointerUp={() => { if (!did && seen.current > 0) go(at.x, at.y, 9); }}
      />
      <span className={`pl-lens ${touched ? "" : "is-calling"}`} style={{ left: at.x, top: at.y }}><LensGlass size={size} /></span>
    </>
  );
}

export function DoctorStage(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, art, did, onDid } = film;
  const turn = (heat: number) => {
    if (did) return;
    film.show({ heat });
    flatSound.knob();
    if (heat === 210) onDid();
  };
  return (
    <StageCanvas film={film} options={VIEW} label={T.label}>
      {(box) => (
        <>
          {beatId === "look" && <Lens key={`${box.w}.${box.h}`} film={film} box={box} />}
          {beatId === "think" && (
            <>
              <Hairs {...gapOf(box)} count={art.hairs} />
              <div className="pl-doc-heat"><Thermo value={250} min={20} max={260} marks={[{ at: 246, name: <Tag tone="hot">250°</Tag> }]} /></div>
              {art.drip && <Pin at={box.at([0, 0, HIGH + 1], "front")} hold="head"><span className="pl-honey-drop" /></Pin>}
            </>
          )}
          {beatId === "one" && (
            <>
              <Hairs {...gapOf(box)} count={Math.round((MOST * Math.max(0, art.heat - 210)) / 40)} />
              <div className="pl-dial-spot"><HeatDial heat={art.heat} label={T.dial} onHeat={turn} /></div>
            </>
          )}
          {beatId === "cured" && (
            <div className="pl-cure">{T.steps.map((word, i) => <span key={word}>{art.lit > i && <Tag tone={i === 3 ? "yes" : "gold"}><b>{i + 1}</b>{word}</Tag>}</span>)}</div>
          )}
        </>
      )}
    </StageCanvas>
  );
}
