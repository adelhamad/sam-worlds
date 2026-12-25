// "Hot, Cold, Fast": honey and plastic, a tower that comes apart, one that
// holds, and a printer that has to calm down.
import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS1 } from "../../../../../strings/print/films1";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Finger, Mark, Pin, Tag, Thermo } from "../kit/art";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { HoneySpoon, PlasticRun } from "./doctorArt";
import { HeatDial } from "./HeatDial";

const T = FILMS1.heat;
const INK = PLASTIC.coral;
const VIEW: ViewOptions = { frame: 25, focus: 15, orbit: false };

// ---- the tower, in three pieces that hold hands or do not
const PART = 9;
const chunk = (r: number, rough: number): Solid[] => [{ kind: "spin", profile: Array.from({ length: 10 }, (_, i): [number, number][] => [[r + (i % 2) * rough, i * 0.9], [r + (i % 2) * rough, i * 0.9 + 0.9]]).flat() }];
const COLD = [chunk(8.5, 0.35), chunk(8, 0.35), chunk(7.5, 0.35)];
const WARM = COLD.map((_, i) => chunk(8.5 - i * 0.5, 0));
const stack = (parts: Solid[][], color: string): Cast => Object.fromEntries(parts.map((solids, i) => [`t${i}`, [solids, { color, layer: 0.9, at: [0, 0, i * PART] }]]));
const FAR = 34;

// ---- the wall, shaken or straight
const ROWS = 24;
const WALL_ROW = 1.15;
const TOP = ROWS * WALL_ROW;
function wall(shake: number): Solid[] {
  return Array.from({ length: ROWS }, (_, i): Solid => ({
    kind: "box", at: [Math.sin(i * 1.05) * 1.25 * shake, Math.cos(i * 1.35) * 0.9 * shake, i * WALL_ROW], size: [22 + Math.sin(i * 2.1) * 1.3 * shake, 12 + Math.cos(i * 1.7) * 1.2 * shake, WALL_ROW + 0.02],
  }));
}
const WAVY = wall(1);
const STRAIGHT = wall(0);

interface Art {
  honey: boolean;
  heat: number;
  strong: boolean;
  quake: boolean;
  cracked: boolean;
}

const FILM: FilmPlan<Art> = {
  art: { honey: true, heat: 180, strong: false, quake: false, cracked: false },
  scenes: {
    honey: async ({ v, cast, wait, show, loop }) => {
      cast({});
      void v.lookAt("hero", 0);
      await loop(async () => {
        show({ honey: true });
        await wait(3000);
        show({ honey: false });
        tourSfx.flip();
        await wait(3800);
      });
    },
    cold: ({ v, cast }) => { cast(stack(COLD, "#7fa3e0")); void v.lookAt("hero", 500); },
    right: async ({ v, cast, tween, wait, loop, show }) => {
      cast(stack(WARM, INK));
      void v.lookAt("hero", 500);
      await wait(400);
      let last = 0;
      await tween(1500, (t) => {
        const heat = 250 - Math.round(t * 4) * 10;
        if (heat === last) return;
        last = heat;
        flatSound.knob();
        show({ heat });
      });
      tourSfx.match();
      show({ strong: true });
      await loop(async () => {
        // Pulled hard, it only gives a tiny bit, all together.
        await wait(500);
        await tween(520, (t) => [0, 1, 2].forEach((i) => void v.moveModel(`t${i}`, [0, 0, i * PART + t * 0.45 * i], 0)));
        await tween(160, (t) => [0, 1, 2].forEach((i) => void v.moveModel(`t${i}`, [0, 0, i * PART + (1 - t) * 0.45 * i], 0)));
        [0, 1, 2].forEach((i) => v.shake(`t${i}`));
        await wait(1500);
      });
    },
    fast: async ({ v, cast, loop, wait, show }) => {
      void v.lookAt("hero", 400);
      await loop(async () => {
        cast({ wall: [WAVY, { color: INK, layer: 0 }] });
        v.setCut(0);
        show({ quake: true });
        await v.setNozzle([0, 0, 0.5], 150);
        flatSound.motor(3);
        await v.printTo(TOP, 2600);
        show({ quake: false });
        await v.setNozzle(null);
        v.setCut(null);
        tourSfx.bonk();
        await wait(2400);
      });
    },
    calm: async ({ v, cast, loop, show }) => {
      cast({ wall: [WAVY, { color: INK, layer: 0 }] });
      void v.lookAt("hero", 400);
      show({ quake: true });
      await v.setNozzle([0, 0, TOP], 200);
      await loop(async (n) => { await v.setNozzle([n % 2 ? 11 : -11, n % 4 < 2 ? 5 : -5, TOP + 0.3], 130); });
    },
  },
  after: {
    cold: async ({ v, wait }) => {
      await v.moveModel("t2", [17, -6, 0], 420);
      tourSfx.bonk();
      v.shake("t2");
      await v.moveModel("t1", [-15, -8, 0], 380);
      tourSfx.bonk();
      v.shake("t1");
      await wait(10);
    },
    calm: async ({ v, wait, show }) => {
      show({ quake: false });
      v.setModel("wall", STRAIGHT, { color: PLASTIC.mint, layer: 1.15 });
      v.setCut(0);
      await v.setNozzle([0, 0, 0.5], 450);
      flatSound.motor(4);
      await v.printTo(TOP, 4600);
      await v.setNozzle(null);
      v.setCut(null);
      v.celebrate();
      tourSfx.star(3);
      await wait(150);
      v.hop("wall");
    },
  },
};

/** He pulls the tower up: it gives a little, then the layers let go. */
function Puller({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { view, did, onDid } = film;
  const grip = useRef<number | null>(null);
  const pull = (up: number) => {
    if (!view || film.did) return;
    const { cracked } = film.now();
    if (!cracked && up > 7) {
      flatSound.snap();
      tourSfx.bonk();
      film.show({ cracked: true });
    }
    const loose = cracked || up > 7;
    const lift = Math.max(0, loose ? up : up * 0.16);
    void view.moveModel("t2", [0, 0, PART * 2 + Math.min(FAR, lift)], 0);
    void view.moveModel("t1", [0, 0, PART + (loose ? Math.min(FAR, lift) * 0.35 : 0)], 0);
    if (loose && up > 10) onDid();
  };
  const move = (e: PointerEvent) => { if (grip.current !== null) pull((grip.current - e.clientY) / box.at([0, 0, 15]).k); };
  const drop = () => {
    grip.current = null;
    if (!film.now().cracked) pull(0);
  };
  const key = (e: KeyboardEvent) => { if (e.key === "ArrowUp" || e.key === " ") pull(12); };
  return (
    <>
      <button
        type="button" className="pl-heat-pull" aria-label={T.pull} data-testid="film-pull" onKeyDown={key}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); grip.current = e.clientY; }} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}
      />
      {!did && !film.art.cracked && <Pin at={box.at([4, -8, 24])} hold="head"><span className="pl-pull-hint"><Finger /></span></Pin>}
    </>
  );
}

function SpeedLines() {
  return <span className="pl-speed-lines" aria-hidden="true">{[12, 26, 41, 58, 74].map((top, i) => <i key={top} style={{ top: `${top}%`, animationDelay: `${(i * 0.17) % 0.5}s` }} />)}</span>;
}

export function HeatStage(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, did, onDid } = film;
  const now = film.art;
  const dock = beatId === "calm" && (
    <button type="button" role="switch" aria-checked={!did} className={`pl-turbo ${did ? "is-off" : ""}`} data-testid="film-turbo" onClick={() => { flatSound.clunk(); onDid(); }}>{T.turbo}<i /></button>
  );
  return (
    <StageCanvas film={film} options={VIEW} label={T.label} dock={dock} hasDock dim={beatId === "honey" ? "gone" : "none"} className={`pl-heat ${now.quake ? "is-shaking" : ""}`}>
      {(box) => (
        <>
          {beatId === "honey" && (
            <div key={String(now.honey)} className={`pl-honey ${film.still ? "is-both" : ""}`}>
              {(film.still ? [true, false] : [now.honey]).map((honey) => [true, false].map((warm) => (
                <figure key={`${honey}${warm}`}>{honey ? <HoneySpoon warm={warm} /> : <PlasticRun warm={warm} />}<Tag tone={warm ? "hot" : "cold"}>{warm ? T.warm : T.cold}</Tag></figure>
              )))}
            </div>
          )}
          {beatId === "cold" && (
            <>
              <Puller film={film} box={box} />
              <div className="pl-doc-heat"><Thermo value={180} min={20} max={260} marks={[{ at: 180, name: <Tag tone="cold">180°</Tag> }]} /></div>
            </>
          )}
          {beatId === "right" && (
            <>
              <div className="pl-heat-dial"><HeatDial heat={now.heat} label={T.dial} /></div>
              {now.strong && <Pin at={box.at([0, 0, PART * 3])} hold="foot" dy={-10}><Mark kind="yes" /></Pin>}
            </>
          )}
          {now.quake && <SpeedLines />}
        </>
      )}
    </StageCanvas>
  );
}
