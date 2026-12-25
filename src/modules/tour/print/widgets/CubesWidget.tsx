// print-cubes — design with blocks. A plan of squares (front row nearest to
// him): every tap stacks one more cube, and his model grows in 3D. Either he
// copies a model that turns along with his, or he builds something that throws
// the three shadows on a designer's drawing.
import { useEffect, useMemo, useState } from "react";
import { cubesVerdict } from "../../../../engine/print/judge";
import type { CubesPayload, Solid } from "../../../../engine/print/types";
import { shadowsOf, voxOfTowers } from "../../../../engine/print/vox";
import { DESIGN } from "../../../../strings/print/design";
import { flatSound } from "../art2d/flatSound";
import { solvedNow, useLoop } from "../art2d/useFlat";
import type { PrintViewHandle, ViewOptions } from "../three/api";
import { PrintCanvas } from "../three/PrintCanvas";
import { useDraft, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import { CubesPicture, PlanSign, ShadowPicture } from "./CubesArt";
import { shadowCells, VIEWS, type View } from "./cubesGeo";
import { COLOURS, missOf, printAgain, useTwinTurn } from "./designTwin";
import "../art2d/flat.css";
import "./design.css";
import "./cubes.css";

const S = DESIGN.cubes;
/** One cube, mm: a plate square. */
const CELL = 10;

const solidsOf = (towers: number[], size: number, maxTall: number): Solid[] => [{ kind: "vox", vox: voxOfTowers(towers, size, maxTall), cell: CELL }];

function ShadowCard({ payload, view, fits, onLook }: { payload: CubesPayload; view: View; fits: boolean; onLook: (view: View) => void }) {
  const { towers, size, maxTall } = payload;
  const name = S[view];
  return (
    <button type="button" className={`pl-cubes-shadow-card ${fits ? "is-fit" : ""}`} data-testid={`pl-look-${view}`} aria-label={fits ? `${S.look(name)}. ${S.fits}` : S.look(name)} onClick={() => onLook(view)}>
      <ShadowPicture {...{ towers, size, maxTall, view }} />
      <span className="pl-cubes-shadow-name">{name}</span>
      {fits && <svg className="pl-cubes-shadow-tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" /><path d="M6.5 12.5l3.8 3.8L17.5 8.5" /></svg>}
    </button>
  );
}

/** The squares to tap. Each one rises with its tower. */
function Plan({ towers, size, disabled, onTap }: { towers: number[]; size: number; disabled: boolean; onTap: (i: number) => void }) {
  return (
    <div className="pl-cubes-plan" style={{ "--n": size } as React.CSSProperties}>
      <div className="pl-cubes-plan-bed">
        {towers.map((tall, i) => {
          const row = Math.floor(i / size);
          return (
            <button
              key={i} type="button" className={`pl-cubes-plan-spot ${tall ? "is-built" : ""}`} disabled={disabled} data-testid={`pl-tower-${i}`}
              aria-label={S.square(row + 1, (i % size) + 1, tall)} onClick={() => onTap(i)}
              style={{ gridColumn: (i % size) + 1, gridRow: size - row, "--tall": tall } as React.CSSProperties}
            >
              <span key={tall} className="pl-cubes-plan-cube">{tall || ""}</span>
            </button>
          );
        })}
      </div>
      <PlanSign view="front" />
      <PlanSign view="side" />
    </div>
  );
}

export function CubesWidget({ payload, question, disabled, onDraft }: WidgetProps<CubesPayload>) {
  const { size, maxTall, show, towers: goal } = payload;
  const [towers, setTowers] = useState<number[]>(() => goal.map(() => 0));
  const [taking, setTaking] = useState(false);
  const [mine, setMine] = useState<PrintViewHandle | null>(null);
  const empty = towers.every((tall) => tall === 0);
  const draft = empty ? null : cubesVerdict(payload, towers);
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);
  const twin = useTwinTurn();

  const options = useMemo<ViewOptions>(() => ({ frame: Math.max(size * CELL, maxTall * 7.4), focus: maxTall * CELL * 0.4 }), [size, maxTall]);
  const showGoal = (view: PrintViewHandle) => view.setModel("goal", solidsOf(goal, size, maxTall), { color: COLOURS.goal });
  useEffect(() => {
    if (!mine) return;
    if (empty) mine.removeModel("mine");
    else mine.setModel("mine", solidsOf(towers, size, maxTall), { color: COLOURS.mine });
  }, [mine, towers, empty, size, maxTall]);
  useEffect(() => {
    if (!solved || !mine) return;
    flatSound.motor(1.5);
    void printAgain(mine, "mine", maxTall * CELL).then(flatSound.done);
  }, [solved, mine, maxTall]);

  const tap = (i: number) => {
    const now = towers[i];
    let next = now >= maxTall ? 0 : now + 1;
    if (taking) next = Math.max(0, now - 1);
    if (next > now) flatSound.bead(next * 3);
    else flatSound.unbead();
    setTowers((all) => all.map((tall, at) => (at === i ? next : tall)));
  };
  const clear = () => {
    flatSound.unbead();
    setTowers(goal.map(() => 0));
    setTaking(false);
  };
  const look = (view: View) => {
    flatSound.pop();
    void mine?.lookAt(view, 600);
  };
  const [ours, theirs] = [shadowsOf(towers, size), shadowsOf(goal, size)];
  // A quiet tick while shadows are new to him; later he has to compare for himself.
  const fits = (view: View) => (solved || size === 2) && !empty && ours[view].join() === theirs[view].join();
  const views = show === "views";
  const help = views ? S.helpViews : S.help;
  return (
    <div className={`pl pl-flat pl-cubes ${solved ? "is-won" : ""}`} data-testid="print-cubes">
      <div className={`pl-cubes-in ${views ? "is-views" : "is-model"}`}>
        {views && <div className="pl-cubes-shadows">{VIEWS.map((view) => <ShadowCard key={view} payload={payload} view={view} fits={fits(view)} onLook={look} />)}</div>}
        <div ref={twin} className={`pl-cubes-3d ${views ? "" : "pl-d-twin"}`}>
          {!views && <div className="pl-d-view"><span className="pl-d-tag is-goal">{DESIGN.goal}</span><PrintCanvas options={options} onReady={showGoal} label={S.target} /></div>}
          <div className="pl-d-view"><span className="pl-d-tag">{DESIGN.yours}</span><PrintCanvas options={options} onReady={setMine} label={S.mine} /></div>
        </div>
        <div className="pl-cubes-desk">
          <p className="pl-help" aria-live="polite">{solved ? S.done : help}</p>
          <Plan towers={towers} size={size} disabled={disabled} onTap={tap} />
          <div className="pl-cubes-tools">
            <div className="pl-cubes-mode">
              <button type="button" className={taking ? "" : "is-on"} aria-pressed={!taking} disabled={disabled} data-testid="pl-mode-add" onClick={() => setTaking(false)}><Sign plus />{S.add}</button>
              <button type="button" className={taking ? "is-on" : ""} aria-pressed={taking} disabled={disabled} data-testid="pl-mode-take" onClick={() => setTaking(true)}><Sign />{S.take}</button>
            </div>
            <button type="button" className="tbtn tbtn-ghost pl-cubes-clear" disabled={disabled || empty} data-testid="pl-clear" onClick={clear}>{S.clear}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const Sign = ({ plus = false }: { plus?: boolean }) => (
  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d={plus ? "M10 3v14M3 10h14" : "M3 10h14"} stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>
);

const MINE = { colour: "#f0ab35", deep: "#b97a15", bright: "#ffd27a" };
const GOAL = { colour: "#5a93f2", deep: "#3565bd", bright: "#a9caff" };

/** His towers from the verdict ("miss:3120"); none on record = nothing to compare. */
function towersOf(submitted: string | undefined, count: number): number[] | null {
  const digits = missOf(submitted);
  return digits.length === count && /^\d+$/.test(digits) ? Array.from(digits, Number) : null;
}

export function CubesTeach({ payload, submitted }: PrintTeachProps<CubesPayload>) {
  const mine = towersOf(submitted, payload.towers.length);
  return payload.show === "model" ? <CopyTeach payload={payload} mine={mine} /> : <ViewsTeach payload={payload} mine={mine} />;
}

/** The towers that differ, one after the other, in both pictures. */
function CopyTeach({ payload, mine }: { payload: CubesPayload; mine: number[] | null }) {
  const { towers, size, explain } = payload;
  const other = mine ?? towers.map(() => 0);
  const spots = towers.flatMap((tall, i) => (other[i] === tall ? [] : [i]));
  const lit = spots[useLoop(spots.length, 2600)] ?? 0;
  const goal = towers[lit];
  const own = mine?.[lit];
  let say = S.noDraft(goal);
  if (own !== undefined) say = goal ? S.towerIs(goal, own) : S.empty(own);
  return (
    <div className="pl-teach pl-cubes-teach">
      <figure><CubesPicture towers={towers} size={size} lit={lit} {...GOAL} /><figcaption>{DESIGN.goal}</figcaption></figure>
      {mine && <figure><CubesPicture towers={mine} size={size} lit={lit} {...MINE} /><figcaption>{DESIGN.yours}</figcaption></figure>}
      <div className="pl-teach-side"><p className="pl-teach-say"><b>{say}</b></p><p className="pl-teach-say">{explain}</p></div>
    </div>
  );
}

/** A model that works, and each of its shadows next to his. */
function ViewsTeach({ payload, mine }: { payload: CubesPayload; mine: number[] | null }) {
  const { towers, size, maxTall } = payload;
  const key = (all: number[], view: View) => shadowCells(all, size, maxTall, view).cells.join();
  const off = VIEWS.filter((view) => mine && key(mine, view) !== key(towers, view));
  const round = off.length ? off : VIEWS;
  const view = round[useLoop(round.length, 3000)] ?? round[0];
  return (
    <div className="pl-teach pl-cubes-teach">
      <figure><CubesPicture towers={towers} size={size} {...GOAL} /><figcaption>{S[view]}</figcaption></figure>
      <figure key={view}><ShadowPicture {...{ towers, size, maxTall, view }} className="is-goal" /><figcaption>{DESIGN.goal}</figcaption></figure>
      {mine && <figure key={`${view}m`}><ShadowPicture towers={mine} {...{ size, maxTall, view }} className="is-mine" /><figcaption>{DESIGN.yours}</figcaption></figure>}
      <div className="pl-teach-side"><p className="pl-teach-say">{S.shadow[view]}</p></div>
    </div>
  );
}
