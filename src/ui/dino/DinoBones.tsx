// Skeletons, painted from the part data in ./art.
import { BONES, bonesOf, primsOf } from "./art/bones";
import type { BonePrim } from "./art/shape";
import type { BoneId } from "./art/types";
import type { SpeciesId } from "./species";

const INK = "#16123a";
const CREAM = "#fff1d2";
const FAR = "#c9b592";

function Prim({ prim, cream }: { prim: BonePrim; cream: string }) {
  const round = { strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (prim.paint === "line") {
    return (
      <>
        <path d={prim.d} fill="none" stroke={INK} strokeWidth={(prim.w ?? 5) + 3.4} {...round} />
        <path d={prim.d} fill="none" stroke={cream} strokeWidth={prim.w ?? 5} {...round} />
      </>
    );
  }
  if (prim.paint === "crack") return <path d={prim.d} fill="none" stroke="#b08f63" strokeWidth="2" {...round} />;
  if (prim.paint === "hole") return <path d={prim.d} fill={INK} />;
  return <path d={prim.d} fill={cream} stroke={INK} strokeWidth="2.2" {...round} />;
}

/** One loose bone, drawn at its place in the 320×200 picture. */
export function BonePart({ species, bone }: { species: SpeciesId; bone: BoneId }) {
  return <g>{primsOf(species, bone).map((prim, i) => <Prim key={i} prim={prim} cream={CREAM} />)}</g>;
}

/** The far legs, which never come off. */
export function FarBones({ species }: { species: SpeciesId }) {
  return <g>{BONES[species].far.map((prim, i) => <Prim key={i} prim={prim} cream={FAR} />)}</g>;
}

export function DinoBones({ species }: { species: SpeciesId }) {
  return (
    <>
      <ellipse cx="152" cy="185" rx="112" ry="7" fill={INK} opacity="0.22" />
      <FarBones species={species} />
      {bonesOf(species).map((bone) => <BonePart key={bone} species={species} bone={bone} />)}
    </>
  );
}
