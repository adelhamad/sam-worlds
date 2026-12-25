// Runs a film: one scene script per beat, on one 3D view and one bag of drawn
// props ("art"). Any beat can be entered from any other (the back button!):
// `art` starts fresh and the scene first puts its own cast on stage.
//
//   const film = useFilm(props, FILM);          // FILM: a module constant
//   <StageCanvas film={film} options={…}>{(at) => …drawn overlay…}</StageCanvas>
//
// `scenes[beatId]` plays when the beat comes on; `after[beatId]` is the payoff,
// played when the child has done what the beat asked.
import { useCallback, useEffect, useRef, useState } from "react";
import type { ShowStageProps } from "../../../show/types";
import type { PrintViewHandle } from "../../three/api";
import { startTake, type Register, type Scene } from "./take";

export interface FilmPlan<A> {
  /** The drawn part at the start of every beat. */
  art: A;
  scenes: Record<string, Scene<A>>;
  after?: Record<string, Scene<A>>;
}

export interface Film<A> extends ShowStageProps {
  art: A;
  /** Changes the drawn part from a touch. */
  show: (patch: Partial<A>) => void;
  /** The drawn part right now (inside event handlers). */
  now: () => A;
  /** For what a finger moves directly. Null until 3D is ready. */
  view: PrintViewHandle | null;
  onView: (view: PrintViewHandle) => void;
}

export function useFilm<A extends object>(props: ShowStageProps, plan: FilmPlan<A>): Film<A> {
  const { beatId, did, still } = props;
  const [view, setView] = useState<PrintViewHandle | null>(null);
  const [drawn, setDrawn] = useState<{ beat: string; art: A }>({ beat: beatId, art: plan.art });
  const held = useRef({ beat: beatId, art: plan.art });
  const register = useRef<Register>(new Map());

  const show = useCallback((patch: Partial<A>) => {
    held.current = { ...held.current, art: { ...held.current.art, ...patch } };
    setDrawn(held.current);
  }, []);
  const now = useCallback(() => held.current.art, []);
  const onView = useCallback((fresh: PrintViewHandle) => {
    register.current = new Map();
    setView(fresh);
  }, []);

  const paid = did && plan.after?.[beatId] !== undefined;
  useEffect(() => {
    if (held.current.beat !== beatId || !paid) held.current = { beat: beatId, art: plan.art };
    if (!view) return undefined;
    const { take, cut } = startTake<A>(view, register.current, still, { show, art: now });
    const scene = paid ? plan.after?.[beatId] : plan.scenes[beatId];
    take.show({});
    void scene?.(take);
    return cut;
  }, [view, beatId, paid, still, plan, show, now]);

  // A motion that a touch began may end when the next beat is on: it changes nothing there.
  const touch = useCallback((patch: Partial<A>) => {
    if (held.current.beat === beatId) show(patch);
  }, [beatId, show]);
  return { ...props, art: drawn.beat === beatId ? drawn.art : plan.art, show: touch, now, view, onView };
}
