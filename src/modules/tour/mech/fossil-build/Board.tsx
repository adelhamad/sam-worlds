// The stand with the skeleton, and the tray of loose bones under (or beside) it.
import { useLayoutEffect, type CSSProperties } from "react";
import type { LooseBone } from "../../../../engine/mech/fossil-build";
import { FOSSILBUILD } from "../../../../strings/mech/fossil-build";
import { boneBox, PAINT_ORDER, primsOf } from "../../../../ui/dino/art/bones";
import { DinoArt } from "../../../../ui/dino/DinoArt";
import { BonePart, FarBones } from "../../../../ui/dino/DinoBones";
import { partsOf, type BoneId } from "../../../../ui/dino/parts";
import { SPECIES, type SpeciesId } from "../../../../ui/dino/species";
import { offsetTo, STAGE_H, STAGE_W } from "./geometry";
import type { Build, BuildSetup } from "./useBuild";
import "./fossil-build.css";

/** Edge and inside widths of an empty spot: a tight outline of the bone, or a plain soft patch. */
const SPOT_LOOK = { outline: [5.5, 1.5], plain: [11.5, 8.5] } as const;

function EmptySpot({ species, spot, plain, hot }: { species: SpeciesId; spot: BoneId; plain: boolean; hot: boolean }) {
  const prims = primsOf(species, spot);
  const [edge, inside] = SPOT_LOOK[plain ? "plain" : "outline"];
  const layer = (name: string, width: number) => (
    <g className={name} strokeLinejoin="round" strokeLinecap="round">
      {prims.map((prim, i) => <path key={i} d={prim.d} strokeWidth={(prim.paint === "line" ? prim.w ?? 5 : 0) + width} fill={prim.paint === "line" || prim.paint === "crack" ? "none" : undefined} />)}
    </g>
  );
  return <g className={`fossil-build-spot ${hot ? "is-hot" : ""}`}>{layer("fossil-build-spot-edge", edge)}{layer("fossil-build-spot-in", inside)}</g>;
}

const percent = (value: number, whole: number) => `${(value / whole) * 100}%`;

/** A bone picture cropped to the bone; small bones stay visibly small. */
function LoosePicture({ loose }: { loose: LooseBone }) {
  const box = boneBox(loose.species, loose.bone);
  const [w, h] = [Math.max(box.w, 62), Math.max(box.h, 48)];
  return (
    <svg viewBox={`${box.x - (w - box.w) / 2} ${box.y - (h - box.h) / 2} ${w} ${h}`} aria-hidden="true">
      <BonePart species={loose.species} bone={loose.bone} />
    </svg>
  );
}

function Ghost({ build, loose }: { build: Build; loose: LooseBone }) {
  const box = boneBox(loose.species, loose.bone);
  const { moveGhost, ghostRef, scale } = build;
  useLayoutEffect(moveGhost, [moveGhost]);
  return (
    <div className="fossil-build-ghost" ref={ghostRef}>
      <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} width={box.w * scale} height={box.h * scale} aria-hidden="true">
        <BonePart species={loose.species} bone={loose.bone} />
      </svg>
    </div>
  );
}

export interface BoardProps {
  setup: BuildSetup;
  build: Build;
  plain: boolean;
  /** standing = the finished skeleton gets up; alive = it turns into the living animal. */
  phase: "build" | "standing" | "alive";
  disabled: boolean;
}

function Skeleton({ setup, build, plain }: Pick<BoardProps, "setup" | "build" | "plain">) {
  const { species, spots, tray } = setup;
  const { placed, picked, dragging, hover } = build;
  const paint = (bone: BoneId) => {
    if (!spots.includes(bone)) return <BonePart key={bone} species={species} bone={bone} />;
    const here = placed[bone];
    if (!here || here.index === dragging) return <EmptySpot key={bone} species={species} spot={bone} plain={plain} hot={hover === bone} />;
    const loose = tray[here.index];
    const [dx, dy] = offsetTo(loose, species, bone);
    const flight = { "--fx": `${here.from[0]}px`, "--fy": `${here.from[1]}px` } as CSSProperties;
    return (
      <g key={`${bone}-${here.turn}`} className={`fossil-build-fly ${picked === here.index ? "is-picked" : ""}`} style={flight}>
        <g transform={`translate(${dx} ${dy})`}><BonePart species={loose.species} bone={loose.bone} /></g>
      </g>
    );
  };
  const own = PAINT_ORDER.filter((bone) => partsOf(species).includes(bone));
  // The empty place of a neck would hide between skull and shoulder: show it on top.
  const onTop = (bone: BoneId) => bone === "neck" && spots.includes(bone) && !placed[bone];
  return <>{[...own.filter((bone) => !onTop(bone)), ...own.filter(onTop)].map(paint)}</>;
}

function SpotButton({ setup, build, spot, nth, disabled }: { setup: BuildSetup; build: Build; spot: BoneId; nth: number; disabled: boolean }) {
  const box = boneBox(setup.species, spot, 0);
  const here = build.placed[spot];
  const loose = here && setup.tray[here.index];
  const style: CSSProperties = {
    left: percent(box.x + box.w / 2, STAGE_W), top: percent(box.y + box.h / 2, STAGE_H),
    width: percent(box.w, STAGE_W), height: percent(box.h, STAGE_H), zIndex: 100 - Math.round(Math.sqrt(box.w * box.h) / 3),
  };
  return (
    <button
      type="button" className="fossil-build-hit" style={style} disabled={disabled} data-testid={`fossil-build-spot-${spot}`}
      aria-label={loose ? FOSSILBUILD.fullSpot(nth, SPECIES[loose.species].name, loose.bone) : FOSSILBUILD.emptySpot(nth)}
      onClick={() => build.tapSpot(spot)} onPointerDown={here ? build.onDown(here.index) : undefined}
    />
  );
}

function TrayBone({ setup, build, index, disabled }: { setup: BuildSetup; build: Build; index: number; disabled: boolean }) {
  const loose = setup.tray[index];
  const gone = build.spotOf(index) !== null || build.dragging === index;
  return (
    <button
      type="button" data-bone={index} data-testid={`fossil-build-bone-${index}`} disabled={disabled}
      className={`fossil-build-bone ${gone ? "is-gone" : ""} ${build.picked === index && !gone ? "is-picked" : ""}`}
      style={{ "--i": index } as CSSProperties} aria-pressed={build.picked === index}
      aria-label={FOSSILBUILD.bone(SPECIES[loose.species].name, loose.bone)}
      onClick={(event) => { event.stopPropagation(); build.tapBone(index); }} onPointerDown={gone ? undefined : build.onDown(index)}
    >
      <LoosePicture loose={loose} />
    </button>
  );
}

export function Board({ setup, build, plain, phase, disabled }: BoardProps) {
  const { species, spots, tray } = setup;
  const { rootRef, stageRef, dragging, picked } = build;
  const locked = disabled || phase !== "build";
  return (
    <div className={`fossil-build is-${phase}`} ref={rootRef} data-count={tray.length} {...build.drag}>
      <div className={`fossil-build-stage ${picked !== null || dragging !== null ? "is-aiming" : ""}`} ref={stageRef}>
        <div className="fossil-build-hall" aria-hidden="true"><i /></div>
        <div className="fossil-build-tag" aria-hidden="true">
          <DinoArt species={species} look="alive" />
          <b>{SPECIES[species].name}</b>
        </div>
        <svg className="fossil-build-scene" viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true">
          <path className="fossil-build-plinth" d="M30,182H290Q297,182 298,188L300,196H20L22,188Q23,182 30,182Z" />
          <path className="fossil-build-plinth-top" d="M34,184H286" />
          <g className="fossil-build-skeleton">
            <FarBones species={species} />
            <Skeleton setup={setup} build={build} plain={plain} />
          </g>
          <g className="fossil-build-dust"><circle cx="86" cy="184" r="7" /><circle cx="70" cy="180" r="4" /><circle cx="236" cy="184" r="7" /><circle cx="252" cy="180" r="4" /></g>
        </svg>
        {phase === "alive" && <div className="fossil-build-alive"><DinoArt species={species} look="alive" lively /></div>}
        {spots.map((spot, i) => <SpotButton key={spot} setup={setup} build={build} spot={spot} nth={i + 1} disabled={locked} />)}
      </div>
      <div className="fossil-build-tray" role="group" aria-label={FOSSILBUILD.tray} onClick={build.tapTray}>
        {tray.map((loose, i) => <TrayBone key={`${loose.species}-${loose.bone}`} setup={setup} build={build} index={i} disabled={locked} />)}
      </div>
      {dragging !== null && <Ghost build={build} loose={tray[dragging]} />}
    </div>
  );
}
