// fossil-brush: rub the sand off a stone, find a skeleton, build its name tag.
import { forwardRef, useEffect, useRef, useState } from "react";
import { brushAnswer, type BrushFossil, type BrushTile, type FossilBrushPayload } from "../../../../engine/mech/fossil-brush";
import { NAME_PARTS } from "../../../../engine/mech/fossil-brush/names";
import { FOSSILBRUSH } from "../../../../strings/mech/fossil-brush";
import { DinoArt } from "../../../../ui/dino/DinoArt";
import { SPECIES, SPECIES_IDS, type SpeciesId } from "../../../../ui/dino/species";
import { Icon } from "../../../../ui/icons/Icon";
import { reducedMotion, useDraft } from "../../exercises/shared";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";
import { FEATURE_RING } from "./features";
import { SandSlab, type SlabHandle } from "./SandSlab";
import { useTagBoard, type TagBoard } from "./useTagBoard";
import "./fossil-brush.css";

/** A long name that may break between its tiles. */
function DinoName({ species }: { species: SpeciesId }) {
  const { name } = SPECIES[species];
  const parts = NAME_PARTS[species];
  if (name.includes(" ")) return <>{name}</>;
  return <>{parts.map((part, i) => <span key={part}>{i > 0 && "\u00ad"}{part}</span>)}</>;
}

function FieldGuide({ guide, showFood }: { guide: SpeciesId[]; showFood: boolean }) {
  return (
    <ul className="fossil-brush-guide" aria-label={FOSSILBRUSH.guide}>
      {guide.map((id) => (
        <li key={id} className="fossil-brush-card">
          <DinoArt species={id} look="alive" />
          <span className="fossil-brush-card-name"><DinoName species={id} /></span>
          {showFood && (
            <span className="fossil-brush-food" role="img" aria-label={FOSSILBRUSH.eatsTag(SPECIES[id].eats)}><Icon name={SPECIES[id].eats === "plants" ? "leaf" : "meat"} size={22} /></span>
          )}
        </li>
      ))}
    </ul>
  );
}

function TileFace({ tile }: { tile: BrushTile }) {
  const whole = SPECIES_IDS.find((id) => SPECIES[id].name === tile.text);
  if (whole) return <span><DinoName species={whole} /></span>;
  if (tile.kind === "name") return <>{tile.text}</>;
  const plants = tile.text === "plants";
  return <><Icon name={plants ? "leaf" : "meat"} size={20} />{plants ? FOSSILBRUSH.plants : FOSSILBRUSH.meat}</>;
}

function slotLabel(payload: FossilBrushPayload, i: number): string {
  if (payload.fossils.length > 1) return i === 0 ? FOSSILBRUSH.slotLeft : FOSSILBRUSH.slotRight;
  return payload.slots[i] === "diet" ? FOSSILBRUSH.slotDiet : FOSSILBRUSH.slot(i + 1);
}

/** The brass tag on the stone (two tags when two fossils lie in it). */
const NameTag = forwardRef<HTMLDivElement, { payload: FossilBrushPayload; board: TagBoard; disabled: boolean }>(function NameTag({ payload, board, disabled }, ref) {
  return (
    <div ref={ref} className="fossil-brush-tag" data-two={payload.fossils.length > 1 || undefined}>
      {payload.slots.map((kind, i) => {
        const at = board.placed[i];
        const tile = at === null ? null : payload.tiles[at];
        return (
          <button
            key={i} type="button" className="fossil-brush-slot" data-slot={i} data-kind={kind} data-testid={`fossil-brush-slot-${i}`}
            data-active={(board.active === i && !disabled) || undefined} disabled={disabled} onClick={() => board.tapSlot(i)}
            aria-label={tile ? FOSSILBRUSH.takeOff(tile.text) : slotLabel(payload, i)}
          >
            {tile ? <span key={at} className="fossil-brush-laid"><TileFace tile={tile} /></span> : kind === "diet" && <span className="fossil-brush-eats">{FOSSILBRUSH.eats}</span>}
          </button>
        );
      })}
    </div>
  );
});

function TileTray({ payload, board, disabled }: { payload: FossilBrushPayload; board: TagBoard; disabled: boolean }) {
  return (
    <div className="fossil-brush-tray" data-count={payload.tiles.length}>
      {payload.tiles.map((tile, i) => {
        const used = board.placed.includes(i);
        return (
          <button
            key={tile.text} type="button" className="fossil-brush-tile" data-kind={tile.kind} data-used={used || undefined} data-testid={`fossil-brush-tile-${i}`}
            disabled={disabled || used} onClick={() => board.tapTile(i)} onPointerDown={(event) => board.grab(event, i)}
            aria-label={tile.kind === "diet" ? FOSSILBRUSH.eatsTag(tile.text) : tile.text}
          >
            <TileFace tile={tile} />
          </button>
        );
      })}
    </div>
  );
}

export function FossilBrushExercise({ payload, disabled, onDraft }: MechExerciseProps<FossilBrushPayload>) {
  const slab = useRef<SlabHandle>(null);
  const [clean, setClean] = useState(false);
  const tag = useRef<HTMLDivElement>(null);
  const board = useTagBoard(payload.slots, payload.tiles, disabled || !clean, tag);
  const full = board.placed.every((tile) => tile !== null);
  useDraft(onDraft, full ? brushAnswer(board.placed.map((tile) => payload.tiles[tile as number].text)) : null);
  return (
    <div className="fossil-brush-puzzle" data-phase={clean ? "name" : "sand"} data-level={payload.level}>
      <SandSlab ref={slab} fossils={payload.fossils} seed={payload.sand} clean={clean} disabled={disabled} onClean={() => setClean(true)}>
        {clean && <NameTag ref={tag} payload={payload} board={board} disabled={disabled} />}
      </SandSlab>
      <FieldGuide guide={payload.guide} showFood={payload.level === 3} />
      {clean ? <TileTray payload={payload} board={board} disabled={disabled} /> : (
        <button type="button" className="tbtn tbtn-go fossil-brush-big" data-testid="fossil-brush-big" disabled={disabled} onClick={() => slab.current?.sweep()}>
          <Icon name="brush" size={28} />{FOSSILBRUSH.bigBrush}
        </button>
      )}
    </div>
  );
}

function RingedDino({ species, look }: { species: SpeciesId; look: "bones" | "alive" }) {
  const { turn = 0, ...ring } = FEATURE_RING[species];
  const transform = `rotate(${turn} ${ring.cx} ${ring.cy})`;
  return (
    <div className="fossil-brush-ringed" data-look={look}>
      <DinoArt species={species} look={look} />
      <svg viewBox="0 0 320 200" className="fossil-brush-ring" aria-hidden="true">
        <ellipse {...ring} transform={transform} pathLength={100} className="is-under" />
        <ellipse {...ring} transform={transform} pathLength={100} />
      </svg>
    </div>
  );
}

export function FossilBrushTeach({ payload }: MechTeachProps<FossilBrushPayload>) {
  return (
    <div className="fossil-brush-teach" data-count={payload.fossils.length}>
      {payload.fossils.map(({ species }) => (
        <div key={species} className="fossil-brush-lesson">
          <RingedDino species={species} look="bones" />
          <Icon name="arrow-right" size={26} />
          <RingedDino species={species} look="alive" />
          <strong className="fossil-brush-plate">
            <span><DinoName species={species} /></span>
            {payload.slots.includes("diet") && <span><Icon name={SPECIES[species].eats === "plants" ? "leaf" : "meat"} size={20} />{FOSSILBRUSH.eatsTag(SPECIES[species].eats)}</span>}
          </strong>
        </div>
      ))}
    </div>
  );
}

const RUB_MS = 3400;
const HOLD_MS = 1900;

/** The brush's path in the demo: down the stone in wide zigzags (shares of its size). */
const zigzag = (t: number) => ({ x: 0.5 - 0.4 * Math.cos(t * Math.PI * 7), y: 0.16 + 0.7 * t });

export function FossilBrushDemo({ onPlay }: MechDemoProps) {
  const slab = useRef<SlabHandle>(null);
  const [round, setRound] = useState(0);
  const [clean, setClean] = useState(false);
  const byHand = useRef(false);
  const species = SPECIES_IDS[(round + 1) % SPECIES_IDS.length];
  const fossil: BrushFossil = { species, flip: round % 2 === 1, tilt: 0, zoom: 1 };

  // The brush rubs by itself until the child takes over (with reduced motion it waits for the child).
  useEffect(() => {
    if (clean || reducedMotion()) return undefined;
    let raf = 0;
    const start = performance.now() + 700;
    const step = (now: number) => {
      if (byHand.current) return;
      const at = slab.current;
      const t = (now - start) / RUB_MS;
      if (at && t >= 0) {
        const { x, y } = zigzag(t % 1);
        const { width, height } = at.size();
        at.rubTo(x * width, y * height);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [round, clean]);

  useEffect(() => {
    if (!clean) return undefined;
    const timer = window.setTimeout(() => {
      byHand.current = false;
      setClean(false);
      setRound((n) => n + 1);
    }, HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [clean]);

  const touched = () => {
    if (byHand.current) return;
    byHand.current = true;
    onPlay();
  };
  return (
    <div className="fossil-brush-demo">
      <SandSlab
        key={round} ref={slab} fossils={[fossil]} seed={round + 11} clean={clean} silent={() => !byHand.current}
        onTouch={touched} onClean={() => { setClean(true); if (byHand.current) onPlay(); }}
      >
        {clean && <strong className="fossil-brush-plate is-on-stone"><span><DinoName species={species} /></span></strong>}
      </SandSlab>
    </div>
  );
}
