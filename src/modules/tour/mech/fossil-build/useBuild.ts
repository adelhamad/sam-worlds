// State of one building attempt: which loose bone lies on which spot, the bone in
// the hand (tapped or dragged) and where it flies in from. It never judges.
import { useCallback, useRef, useState, type PointerEvent } from "react";
import { fossilSfx } from "../../../../engine/feedback/fossilSfx";
import type { LooseBone } from "../../../../engine/mech/fossil-build";
import type { Pt } from "../../../../ui/dino/art/shape";
import type { BoneId } from "../../../../ui/dino/parts";
import type { SpeciesId } from "../../../../ui/dino/species";
import { centreOf, nearestSpot, STAGE_H, STAGE_W } from "./geometry";

export interface Placed {
  index: number;
  /** Start of the flight, relative to the spot (picture units). */
  from: Pt;
  /** New for every landing: restarts the animation. */
  turn: number;
}
export type Placement = Partial<Record<BoneId, Placed>>;

export interface BuildSetup {
  species: SpeciesId;
  spots: BoneId[];
  tray: LooseBone[];
}

interface Press { index: number; pointer: number; x: number; y: number; moved: boolean }

/** A finger covers the bone: it hangs a little above it. */
const LIFT = { touch: 26, pen: 10, mouse: 0 } as Record<string, number>;
const START = 7;

export function useBuild({ species, spots }: BuildSetup, locked: boolean, onTouch?: () => void) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const press = useRef<Press | null>(null);
  const justDragged = useRef(false);
  const turns = useRef(0);
  const at = useRef<Pt>([0, 0]);
  const [placed, setPlaced] = useState<Placement>({});
  const [picked, setPicked] = useState<number | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);
  /** Screen pixels per picture unit, measured when a drag starts. */
  const [scale, setScale] = useState(1);
  const [hover, setHover] = useState<BoneId | null>(null);

  const spotOf = useCallback((index: number) => spots.find((spot) => placed[spot]?.index === index) ?? null, [placed, spots]);

  /** Screen point → picture units. */
  const toStage = useCallback((x: number, y: number): Pt => {
    const box = stageRef.current?.getBoundingClientRect();
    return box ? [((x - box.left) / box.width) * STAGE_W, ((y - box.top) / box.height) * STAGE_H] : [0, 0];
  }, []);

  const put = useCallback((index: number, spot: BoneId, start: Pt | null) => {
    const [cx, cy] = centreOf(species, spot);
    const old = spotOf(index);
    const tile = rootRef.current?.querySelector(`[data-bone="${index}"]`)?.getBoundingClientRect();
    const home = (): Pt => {
      if (old) return centreOf(species, old);
      return tile ? toStage(tile.left + tile.width / 2, tile.top + tile.height / 2) : [cx, cy];
    };
    const [sx, sy] = start ?? home();
    const next: Placement = { ...placed };
    const other = next[spot];
    if (old) delete next[old];
    // A bone that already lay there swaps places, or goes back to the tray.
    if (other && old && other.index !== index) {
      const [ox, oy] = centreOf(species, old);
      next[old] = { index: other.index, from: [cx - ox, cy - oy], turn: ++turns.current };
    }
    next[spot] = { index, from: [sx - cx, sy - cy], turn: ++turns.current };
    setPlaced(next);
    setPicked(null);
    fossilSfx.snap(Object.keys(next).length);
  }, [placed, species, spotOf, toStage]);

  const takeOff = useCallback((index: number) => {
    const old = spotOf(index);
    setPicked(null);
    if (!old) return;
    setPlaced((now) => { const next = { ...now }; delete next[old]; return next; });
    fossilSfx.lift();
  }, [spotOf]);

  const choose = useCallback((index: number) => {
    setPicked((now) => (now === index ? null : index));
    fossilSfx.lift();
  }, []);

  const tapped = useCallback((act: () => void) => {
    if (justDragged.current) { justDragged.current = false; return; }
    if (locked) return;
    onTouch?.();
    act();
  }, [locked, onTouch]);

  const tapBone = (index: number) => tapped(() => (spotOf(index) ? takeOff(index) : choose(index)));
  const tapSpot = (spot: BoneId) => tapped(() => {
    const here = placed[spot]?.index;
    if (picked !== null && picked !== here) put(picked, spot, null);
    else if (here !== undefined) choose(here);
  });
  /** A tap beside every spot with a standing bone in the hand: back to the tray. */
  const tapTray = () => tapped(() => { if (picked !== null) takeOff(picked); });

  const moveGhost = useCallback(() => {
    if (ghostRef.current) ghostRef.current.style.transform = `translate(${at.current[0]}px, ${at.current[1]}px)`;
  }, []);

  const onDown = (index: number) => (event: PointerEvent<HTMLElement>) => {
    if (locked || press.current || event.button > 0) return;
    justDragged.current = false;
    press.current = { index, pointer: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const overAt = (event: PointerEvent): Pt => toStage(event.clientX, event.clientY - (LIFT[event.pointerType] ?? 0));

  const onMove = (event: PointerEvent<HTMLElement>) => {
    const now = press.current;
    if (!now || now.pointer !== event.pointerId || locked) return;
    if (!now.moved) {
      if (Math.hypot(event.clientX - now.x, event.clientY - now.y) < START) return;
      now.moved = true;
      onTouch?.();
      setPicked(null);
      setScale((stageRef.current?.clientWidth ?? STAGE_W) / STAGE_W);
      setDragging(now.index);
      fossilSfx.lift();
    }
    const box = rootRef.current?.getBoundingClientRect();
    at.current = [event.clientX - (box?.left ?? 0), event.clientY - (LIFT[event.pointerType] ?? 0) - (box?.top ?? 0)];
    moveGhost();
    setHover(nearestSpot(species, spots, overAt(event)));
  };

  const endPress = (event: PointerEvent<HTMLElement>, dropped: boolean) => {
    const now = press.current;
    if (now?.pointer !== event.pointerId) return; // a second finger
    press.current = null;
    if (!now.moved) return;
    justDragged.current = true;
    window.setTimeout(() => { justDragged.current = false; }, 60);
    setDragging(null);
    setHover(null);
    if (locked || !dropped) return;
    const point = overAt(event);
    const spot = nearestSpot(species, spots, point);
    if (spot) put(now.index, spot, point);
    else takeOff(now.index);
  };

  const reset = useCallback(() => { setPlaced({}); setPicked(null); }, []);
  const full = spots.every((spot) => placed[spot]);
  const drag: { onPointerMove: typeof onMove; onPointerUp: typeof onMove; onPointerCancel: typeof onMove } = {
    onPointerMove: onMove, onPointerUp: (event) => endPress(event, true), onPointerCancel: (event) => endPress(event, false),
  };
  return {
    rootRef, stageRef, ghostRef, scale,
    placed, picked, dragging, hover, full, idle: picked === null && dragging === null,
    spotOf, put, reset, tapBone, tapSpot, tapTray, onDown, drag, moveGhost,
  };
}

export type Build = ReturnType<typeof useBuild>;
