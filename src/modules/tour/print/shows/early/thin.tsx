// "Thin or Thick?": the same hill in thick and in thin layers — the stairs you
// can see, the time it takes, and a choice that is his to make.
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS1 } from "../../../../../strings/print/films1";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { NozzleArt, Pin, Tag } from "../kit/art";
import { Slide } from "../kit/Slide";
import { dome } from "../kit/solids";
import { StageCanvas } from "../kit/StageCanvas";
import type { Take } from "../kit/take";
import { useFilm, type FilmPlan } from "../kit/useFilm";
import "./thin.css";

const T = FILMS1.thin;
const VIEW: ViewOptions = { frame: 32, focus: 12, orbit: false };

// Two small hills side by side, and one big one.
const R = 12.8;
const THICK = 3.2;
const THIN = 0.8;
const AT = { thick: [-11, -7, 0], thin: [11, 7, 0] } as const;
const MANY = { thick: Math.round(R / THICK), thin: Math.round(R / THIN) };
const HILL = { thick: dome(R, THICK), thin: dome(R, THIN) };
const GROW = {
  thick: Array.from({ length: MANY.thick }, (_, i) => dome(R, THICK, i + 1)),
  thin: Array.from({ length: MANY.thin }, (_, i) => dome(R, THIN, i + 1)),
};
type Which = keyof typeof HILL;
const INK: Record<Which, string> = { thick: PLASTIC.coral, thin: PLASTIC.mint };
const look = (which: Which) => ({ color: INK[which], layer: 0, at: [...AT[which]] as [number, number, number] });

const BIG = 21;
const STEPS = [3, 4, 6, 10, 21];
const BIGS = STEPS.map((n) => dome(BIG, BIG / n));

const TOWER = 5;
const UNIT = 3.4;
const FLOOR: Solid[] = [{ kind: "box", at: [0, 0, 0], size: [18, 18, UNIT * 2] }];
const RULE_X = -13;

const BALL: Solid[] = [{ kind: "ball", at: [0, 0, 0], r: 1.7 }];

interface Art {
  step: number;
  /** Layers laid down so far. */
  done: Record<Which, number>;
  counted: number;
  pick: Which | null;
}

/** A ball comes down the hill: hop, hop, hop on thick steps, a smooth roll on thin ones. */
async function rollDown({ v, tween }: Take<Art>, which: Which) {
  const layer = which === "thick" ? THICK : THIN;
  const [x, y] = AT[which];
  const out = [0.5, -0.866]; // towards the camera
  const put = (r: number, z: number) => v.moveModel("ball", [x + out[0] * r, y + out[1] * r, z], 0);
  v.setModel("ball", BALL, { color: PLASTIC.gold, layer: 0, at: [x, y, R + 1.7] });
  const many = MANY[which];
  const edge = (i: number) => (i < 0 ? R + 1.5 : Math.sqrt(Math.max(0.5, R * R - (i * layer) ** 2)));
  const ms = which === "thick" ? 330 : 1300 / many;
  for (let i = many - 1; i >= 0; i--) {
    const [r0, r1] = [i === many - 1 ? 0 : edge(i + 1) + 0.4, edge(i) + 0.4];
    const [z0, z1] = [(i + 1) * layer + 1.7, i * layer + 1.7];
    const jump = which === "thick" ? 2.4 : 0;
    await tween(ms, (t) => put(r0 + (r1 - r0) * t, z0 + (z1 - z0) * t * t + Math.sin(t * Math.PI) * jump), (t) => t);
    if (which === "thick") tourSfx.step(i);
  }
  await tween(300, (t) => put(edge(0) + 0.4 + t * 5, 1.7), (t) => t * (2 - t));
}

const FILM: FilmPlan<Art> = {
  art: { step: 0, done: { thick: 0, thin: 0 }, counted: 0, pick: null },
  scenes: {
    stairs: async (take) => {
      const { v, cast, loop, wait } = take;
      cast({ thick: [HILL.thick, look("thick")], thin: [HILL.thin, look("thin")] });
      void v.lookAt("hero", 0);
      await wait(700);
      await loop(async (n) => {
        await rollDown(take, n % 2 ? "thin" : "thick");
        await wait(500);
        v.removeModel("ball");
      });
    },
    try: ({ v, cast }) => {
      cast({ big: [BIGS[0], { color: PLASTIC.violet, layer: 0 }] });
      void v.lookAt("hero", 400);
    },
    time: async ({ v, cast, loop, wait, show, still }) => {
      void v.lookAt("hero", 400);
      cast({});
      await loop(async () => {
        v.removeModel("thick");
        v.removeModel("thin");
        show({ done: { thick: 0, thin: 0 } });
        await wait(500);
        for (let i = still ? MANY.thin : 1; i <= MANY.thin; i++) {
          const done = { thick: Math.min(i, MANY.thick), thin: i };
          if (still || i <= MANY.thick) v.setModel("thick", GROW.thick[done.thick - 1], look("thick"));
          v.setModel("thin", GROW.thin[i - 1], look("thin"));
          show({ done });
          flatSound.bead(i);
          if (i === MANY.thick) {
            tourSfx.match();
            v.hop("thick");
          }
          await wait(300);
        }
        tourSfx.match();
        v.hop("thin");
        await wait(2200);
      });
    },
    count: async ({ v, cast, wait, show, loop }) => {
      void v.lookAt("front", 700);
      await loop(async () => {
        cast({});
        show({ counted: 0 });
        await wait(700);
        for (let i = 0; i < TOWER; i++) {
          v.setModel(`f${i}`, FLOOR, { color: i % 2 ? PLASTIC.gold : PLASTIC.coral, layer: 0, at: [0, 0, i * UNIT * 2 + 14] });
          await v.moveModel(`f${i}`, [0, 0, i * UNIT * 2], 280);
          tourSfx.step(i);
          show({ counted: i + 1 });
          await wait(420);
        }
        await wait(3000);
      });
    },
    choose: ({ v, cast }) => {
      cast({ dream: [BIGS[4], { ghost: true, color: PLASTIC.violet }] });
      void v.lookAt("hero", 600);
    },
  },
  after: {
    try: ({ v }) => { v.celebrate(); v.hop("big"); },
    choose: async ({ v, art }) => {
      const which = art().pick ?? "thick";
      v.removeModel("dream");
      v.setModel("mine", BIGS[which === "thick" ? 1 : 4], { color: INK[which], layer: 0 });
      v.setCut(0);
      await v.setNozzle([0, 0, 0.5], 200);
      flatSound.motor(which === "thick" ? 1.6 : 5);
      await v.printTo(BIG + 0.5, which === "thick" ? 1700 : 5200);
      await v.setNozzle(null);
      v.celebrate();
      tourSfx.star(2);
      v.hop("mine");
    },
  },
};

const NAMES: Which[] = ["thick", "thin"];

/** What each key makes: stairs, or a smooth hill. */
function HillSign({ which }: { which: Which }) {
  const d = which === "thick" ? "M4 34h52v-9h-7v-8h-8V9H19v8h-8v8H4z" : "M4 34h52C54 16 44 8 30 8S6 16 4 34z";
  return <svg viewBox="0 0 60 40" aria-hidden="true"><path d={d} fill={INK[which]} stroke="#03222b" strokeWidth="3" strokeLinejoin="round" /></svg>;
}

export function ThinStage(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, art, did, onDid } = film;
  const set = (step: number) => {
    film.show({ step });
    film.view?.setModel("big", BIGS[step], { color: PLASTIC.violet, layer: 0 });
    flatSound.knob();
    if (step === STEPS.length - 1) onDid();
  };
  const choose = (pick: Which) => {
    film.show({ pick });
    onDid();
  };
  const dock = (
    <>
      {beatId === "try" && <Slide value={art.step} min={0} max={STEPS.length - 1} label={T.slide} onChange={set} disabled={did} ends={[T.thick, T.thin]} paint="linear-gradient(90deg, #ff7a59, #5fd68b)" />}
      {beatId === "choose" && !did && NAMES.map((which) => (
        <button key={which} type="button" className="pl-key" data-testid={`film-pick-${which}`} onClick={() => choose(which)}><HillSign which={which} />{which === "thick" ? T.fast : T.smooth}</button>
      ))}
    </>
  );
  return (
    <StageCanvas film={film} options={VIEW} label={T.label} dock={dock} hasDock>
      {({ at }) => (
        <>
          {beatId === "stairs" && NAMES.map((which) => <Pin key={which} at={at([...AT[which]], "hero")} dy={at([0, 0, 0]).k * (R * 0.42 + 6)}><Tag>{T[which]}</Tag></Pin>)}
          {beatId === "try" && <span className="pl-thin-count"><Tag tone="gold">{T.layers(STEPS[art.step])}</Tag></span>}
          {beatId === "time" && NAMES.map((which) => {
            const done = art.done[which];
            const over = done === MANY[which];
            const top = at([AT[which][0], AT[which][1], done * (which === "thick" ? THICK : THIN)], "hero");
            return (
              <span key={which}>
                {!over && <Pin at={top} hold="foot" className="pl-thin-head"><NozzleArt /></Pin>}
                <Pin at={at([...AT[which]], "hero")} dy={top.k * (R * 0.42 + 6)}><Tag tone={over ? "yes" : "plain"}>{over ? T.done : T.layers(done)}</Tag></Pin>
              </span>
            );
          })}
          {beatId === "count" && (
            <>
              <svg className="pl-thin-rule" aria-hidden="true">
                {Array.from({ length: 11 }, (_, i) => {
                  const p = at([RULE_X, -9, i * UNIT], "front");
                  const long = i % 2 === 0;
                  return (
                    <g key={i}>
                      <path d={`M${p.x} ${p.y}h${long ? -16 : -9}`} />
                      {long && <text x={p.x - 21} y={p.y}>{i}</text>}
                    </g>
                  );
                })}
                <path d={`M${at([RULE_X, -9, 0], "front").x} ${at([RULE_X, -9, 0], "front").y}V${at([RULE_X, -9, 10 * UNIT], "front").y}`} />
              </svg>
              {Array.from({ length: art.counted }, (_, i) => <Pin key={i} at={at([0, -9, (i * 2 + 1) * UNIT], "front")}><b className="pl-thin-n">{i + 1}</b></Pin>)}
              {art.counted === TOWER && <Pin at={at([0, 0, 10 * UNIT], "front")} hold="foot" dy={-8}><Tag tone="gold">{T.layers(TOWER)}</Tag></Pin>}
            </>
          )}
        </>
      )}
    </StageCanvas>
  );
}
