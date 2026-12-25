// Tip a block model over with chunky arrows; blocks with nothing below them
// are amber. Shared by two beats of the film "tumble".
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Tumble, Vox } from "../../../../../engine/print/types";
import { drooping, tumble } from "../../../../../engine/print/vox";
import { FILMS1 } from "../../../../../strings/print/films1";
import { flatSound } from "../../art2d/flatSound";
import type { Film } from "../kit/useFilm";
import { blocks, warned } from "./warned";

const T = FILMS1.tumble;

export interface TipArt {
  vox: Vox | null;
  busy: boolean;
}

const WAYS: Array<[Tumble, string]> = [
  ["left", "M44 40A22 22 0 1 0 12 40M4 30l8 11 11-8"],
  ["back", "M28 50V14M14 27 28 11l14 16"],
  ["right", "M12 40A22 22 0 1 1 44 40M52 30l-8 11-11-8"],
];

export function Tipper<A extends TipArt>({ film, cell, color }: { film: Film<A>; cell: number; color: string }) {
  const { view, did, onDid } = film;
  const tip = async (way: Tumble) => {
    const { vox, busy } = film.now();
    if (!view || !vox || busy || did) return;
    const next = tumble(vox, way);
    film.show({ busy: true } as Partial<A>);
    tourSfx.whoosh();
    await view.tipModel("it", way, blocks(next, cell), warned(next, color), 620);
    flatSound.clunk();
    film.show({ vox: next, busy: false } as Partial<A>);
    if (drooping(next).length === 0) onDid();
  };
  return (
    <div className="pl-tips">
      {WAYS.map(([way, d]) => (
        <button key={way} type="button" className="pl-key" aria-label={T.tip[way]} data-testid={`film-tip-${way}`} onClick={() => void tip(way)}>
          <svg viewBox="0 0 56 56" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      ))}
    </div>
  );
}
