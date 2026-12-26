// A toy turning on the plate. Two-part toys come apart, and a new top drops onto
// the peg from above.
import { useEffect, useMemo, useRef, useState } from "react";
import { makeToy, newToy, sizeOf, toyTall, toyWide, type ToyDesign, type ToyId } from "../../../../../engine/print/toys";
import { TOY_WORDS } from "../../../../../strings/print/toys";
import { PLASTIC, type PrintViewHandle, type ViewOptions } from "../../three/api";
import { PrintCanvas } from "../../three/PrintCanvas";
import type { Spot } from "../Preview";

/** How far the top is lifted off, mm. */
const LIFT = 14;
const DROP_MS = 380;

/** The biggest one just fits, so bigger really looks bigger. */
function viewOf(toy: ToyId): ViewOptions {
  /** Seen from the side these are long but thin. */
  const long = ["dino", "sea", "car", "boat"].includes(toy);
  const most = sizeOf(makeToy({ ...newToy(toy), tall: toyTall(toy).max, wide: toyWide(toy).max }).whole);
  return { frame: Math.max((most.tall + 16) / 2, most.wide * (long ? 0.52 : 0.78)), focus: Math.max(6, (most.tall - 3) / 2 - most.wide * (long ? 0 : 0.08)) };
}

interface PreviewProps {
  design: ToyDesign;
  apart: boolean;
  spot: Spot | null;
  onView: (view: PrintViewHandle) => void;
}

export function ToyPreview({ design, apart, spot, onView }: PreviewProps) {
  const { toy, style } = design;
  const options = useMemo(() => viewOf(toy), [toy]);
  const [view, setView] = useState<PrintViewHandle | null>(null);
  /** What the plate shows now, to know what has changed. */
  const shown = useRef<{ view: PrintViewHandle; style: string; apart: boolean } | null>(null);

  useEffect(() => {
    if (!view) return;
    const before = shown.current?.view === view ? shown.current : null;
    shown.current = { view, style, apart };
    const swapped = before !== null && before.style !== style;
    for (const { id, solids, color, at } of makeToy(design).whole) {
      const lifted = id === "top";
      const home: [number, number, number] = [at[0], at[1], at[2] + (lifted && apart ? LIFT : 0)];
      const from: [number, number, number] = lifted && swapped ? [at[0], at[1], at[2] + LIFT * 1.6] : home;
      if (lifted && before && before.apart !== apart && !swapped) {
        void view.moveModel(id, home, DROP_MS);
        continue;
      }
      view.setModel(id, solids, { color: PLASTIC[color], at: from });
      if (lifted && swapped) void view.moveModel(id, home, DROP_MS);
    }
  }, [view, design, style, apart]);

  const [z, r] = [spot?.z, spot?.r];
  useEffect(() => {
    if (!view || z === undefined || r === undefined) return undefined;
    view.setModel("spot", [{ kind: "arc", z: Math.max(0.1, z - 1), tall: 2, inner: r + 0.5, outer: r + 2.6, from: 0, to: 360 }], { color: PLASTIC.amber, layer: 0 });
    view.hop("spot");
    return () => view.removeModel("spot");
  }, [view, z, r]);

  return <PrintCanvas options={options} label={TOY_WORDS.preview(toy)} testId="toy-view" onReady={(next) => { setView(next); onView(next); }} />;
}
