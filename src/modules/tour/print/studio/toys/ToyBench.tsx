// One toy on the workbench: design it, check it, watch it print, save it. The
// same stops as a chess piece; only one 3D view lives at a time.
import { useCallback, useMemo, useState } from "react";
import { checkToy, makeToy, sizeOf, twoParts, type ToyDesign, type ToyId } from "../../../../../engine/print/toys";
import { unlockAudio } from "../../../../../engine/feedback/audio";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { useGame } from "../../../../../state/store";
import { STUDIO } from "../../../../../strings/print/studio";
import { TOY_WORDS } from "../../../../../strings/print/toys";
import { Icon } from "../../../../../ui/icons/Icon";
import type { PrintViewHandle } from "../../three/api";
import { CheckPanel } from "../CheckPanel";
import type { Spot } from "../Preview";
import { PrintStation } from "../PrintStation";
import { Stations } from "../Stations";
import type { Station } from "../tools";
import { useAmber, useKeepSafe } from "../useBench";
import { ToyPanel, type ToyTool } from "./ToyPanel";
import { ToyPreview } from "./ToyPreview";
import { ToySave } from "./ToySave";
import { useToy } from "./useToys";

const STOPS = ["design", "check", "print", "save"] as const satisfies readonly Station[];
const HOP = ["body", "top"];

function Print({ design }: { design: ToyDesign }) {
  const parts = useMemo(() => makeToy(design).plate, [design]);
  return <PrintStation parts={parts} report={useMemo(() => checkToy(design), [design])} wide={useMemo(() => sizeOf(parts).wide, [parts])} />;
}

export function ToyBench({ toy, station, onGo }: { toy: ToyId; station: Station; onGo: (station: Station) => void }) {
  const design = useToy(toy);
  const toyDesign = useGame((s) => s.toyDesign);
  const flush = useGame((s) => s.studioFlush);
  const [tool, setTool] = useState<ToyTool>("style");
  const [apart, setApart] = useState(false);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [view, setView] = useState<PrintViewHandle | null>(null);
  const amber = useAmber(design, checkToy);
  const change = useCallback((part: Partial<ToyDesign>) => toyDesign({ ...design, ...part }), [toyDesign, design]);
  useKeepSafe(flush);

  const go = (next: Station) => {
    unlockAudio();
    tourSfx.whoosh();
    setSpot(null);
    setApart(false);
    onGo(next);
  };
  const shown = STOPS.find((stop) => stop === station) ?? "design";
  const designing = shown === "design";
  return (
    <>
      <div className="pl-st-main" data-station={shown}>
        {(designing || shown === "check") && (
          <div className="pl-st-stage">
            <ToyPreview design={design} apart={designing && apart} spot={designing ? null : spot} onView={setView} />
            {designing && (tool === "size" || tool === "wide") && <p className="pl-st-badge">{STUDIO.design.mm(tool === "size" ? design.tall : design.wide)}</p>}
            {designing && twoParts(toy) && (
              <button type="button" className="tbtn pl-ty-apart" aria-pressed={apart} onClick={() => { unlockAudio(); tourSfx.pop(); setApart(!apart); }} data-testid="apart">
                <Icon name="puzzle" size={24} />{apart ? TOY_WORDS.together : TOY_WORDS.apart}
              </button>
            )}
          </div>
        )}
        {designing && <ToyPanel design={design} tool={tool} onTool={setTool} onChange={change} />}
        {shown === "check" && <Check design={design} view={view} onSpot={setSpot} onFix={(cure) => { setTool(cure); go("design"); }} />}
        {shown === "print" && <Print design={design} />}
        {shown === "save" && <ToySave design={design} />}
      </div>
      <Stations all={STOPS} at={shown} amber={amber} onGo={go} />
    </>
  );
}

function Check({ design, view, onSpot, onFix }: { design: ToyDesign; view: PrintViewHandle | null; onSpot: (spot: Spot | null) => void; onFix: (tool: ToyTool) => void }) {
  const report = useMemo(() => checkToy(design), [design]);
  return <CheckPanel report={report} hop={HOP} view={view} onSpot={onSpot} onFix={(lamp) => onFix(lamp.id === "stand" ? "wide" : "size")} />;
}
