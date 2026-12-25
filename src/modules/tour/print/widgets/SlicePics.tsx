// The flat picture of one slice: squares for a block model, a circle for a
// round one. The target and his own cut are drawn by the same code and at the
// same size, so they can be compared by eye.
import type { SlicePayload } from "../../../../engine/print/types";
import { sliceAt } from "../../../../engine/print/vox";
import { INK, type Plastic } from "../art2d/ink";
import { SliceTop } from "./StackCards";

const R = 34;

function RoundTop({ r, maxR, plastic }: { r: number; maxR: number; plastic: Plastic }) {
  const half = maxR * R + 16;
  const [colour, deep, shine] = plastic;
  const rings = Array.from({ length: maxR }, (_, i) => i + 1);
  return (
    <svg className="pl-top" viewBox={`${-half} ${-half} ${half * 2} ${half * 2 + 10}`} aria-hidden="true">
      <rect x="-24" y={half - 12} width="48" height="20" rx="7" fill={INK.plateLight} />
      <rect x={-half} y={-half} width={half * 2} height={half * 2} rx="15" fill={INK.plateDeep} />
      <rect x={4 - half} y={4 - half} width={half * 2 - 8} height={half * 2 - 8} rx="12" fill={INK.plate} />
      <circle className="pl-slice-disc" r={R} style={{ transform: `scale(${r})` }} fill={colour} stroke={deep} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      {/* Rings to judge the size by, drawn over the plastic. */}
      {rings.map((i) => <circle key={i} r={i * R} fill="none" stroke={i <= r ? shine : INK.plateLight} strokeWidth="2" strokeDasharray="3 8" strokeLinecap="round" />)}
      <circle r="4" fill={shine} />
    </svg>
  );
}

export function SlicePic({ model, layer, plastic }: { model: SlicePayload["model"]; layer: number; plastic: Plastic }) {
  return model.kind === "vox"
    ? <SliceTop w={model.vox.w} d={model.vox.d} cells={sliceAt(model.vox, layer)} plastic={plastic} />
    : <RoundTop r={model.radii[layer]} maxR={Math.ceil(Math.max(...model.radii))} plastic={plastic} />;
}
