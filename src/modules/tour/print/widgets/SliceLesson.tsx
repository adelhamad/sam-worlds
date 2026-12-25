// The teach drawing for "slice": the model up to the present cut, solid, and
// the slice as seen from above. It climbs to the target and stays there a while.
import type { SlicePayload } from "../../../../engine/print/types";
import { makeVox, filled } from "../../../../engine/print/vox";
import { SPACE } from "../../../../strings/print/space";
import type { Plastic } from "../art2d/ink";
import { useLoop } from "../art2d/useFlat";
import { SlicePic } from "./SlicePics";
import { iso, isoBox, isoPath, UNIT } from "./spaceGeo";
import { IsoPlate, IsoVox } from "./spaceIso";

const S = SPACE.slice;
/** Beats it rests on the target. */
const REST = 4;

function Sheet({ w, d, z }: { w: number; d: number; z: number }) {
  const o = 0.55;
  return <polygon className="pl-slice-sheet" points={isoPath([[-o, -o, z], [w + o, -o, z], [w + o, d + o, z], [-o, d + o, z]])} />;
}

/** A round piece as a stack of drums, up to `upTo`; the rest is a thin outline. */
function RoundStack({ radii, upTo, plastic }: { radii: number[]; upTo: number; plastic: Plastic }) {
  const wide = Math.max(...radii) * 2;
  const flat = Math.sin((25 * Math.PI) / 180);
  const mid = wide / 2;
  const drum = (r: number, z: number) => {
    const [[x, low], [, high]] = [iso([mid, mid, z]), iso([mid, mid, z + 1])];
    const [rx, ry] = [r * UNIT, r * UNIT * flat];
    return { x, high, rx, ry, side: `M${x - rx} ${high}V${low}A${rx} ${ry} 0 0 0 ${x + rx} ${low}V${high}` };
  };
  return (
    <svg className="pl-iso" viewBox={isoBox(wide, wide, radii.length + 0.2, 0.4)} aria-hidden="true">
      <IsoPlate w={wide} d={wide} rim={0.4} />
      {radii.map((r, z) => {
        const { x, high, rx, ry, side } = drum(r, z);
        const shown = z <= upTo;
        return (
          <g key={z} className={shown ? "" : "pl-slice-later"} stroke={shown ? plastic[1] : plastic[0]} strokeWidth="2">
            <path d={side} fill={shown ? plastic[0] : "none"} />
            <ellipse cx={x} cy={high} rx={rx} ry={ry} fill={shown ? plastic[2] : "none"} />
          </g>
        );
      })}
    </svg>
  );
}

export function SliceLesson({ payload, plastic }: { payload: SlicePayload; plastic: Plastic }) {
  const { model, target } = payload;
  const at = Math.min(target, useLoop(target + 1 + REST, 900, target));
  const there = at === target;
  const lower = model.kind === "vox"
    ? makeVox([model.vox.w, model.vox.d, model.vox.h], (x, y, z) => z <= at && filled(model.vox, x, y, z))
    : null;
  return (
    <div className="pl-slice-lesson">
      {model.kind === "round" && <RoundStack radii={model.radii} upTo={at} plastic={plastic} />}
      {lower && <IsoVox vox={lower} plastic={plastic}><Sheet w={lower.w} d={lower.d} z={at + 1} /></IsoVox>}
      <figure className={`pl-space-fig ${there ? "is-there" : ""}`}>
        <SlicePic model={model} layer={at} plastic={plastic} />
        <figcaption className={there ? "is-yes" : ""}>{S.layer(at + 1)}</figcaption>
      </figure>
    </div>
  );
}
