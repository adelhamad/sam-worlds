// One piece on the workbench: design it, check it, watch it print, save it,
// ask an AI for more. Only one 3D view lives at a time.
import { useCallback, useMemo, useState } from "react";
import { designSolids, type StudioDesign } from "../../../../engine/print/design";
import { checkDesign, type CheckLamp } from "../../../../engine/print/designCheck";
import { unlockAudio } from "../../../../engine/feedback/audio";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import type { PieceName } from "../../../../engine/print/types";
import { toolOpen } from "../../../../state/print";
import { useGame } from "../../../../state/store";
import { STUDIO } from "../../../../strings/print/studio";
import type { PrintViewHandle } from "../three/api";
import { AskStation } from "./AskStation";
import { CheckPanel } from "./CheckPanel";
import { DesignPanel } from "./DesignPanel";
import { Preview, type Beside, type Spot } from "./Preview";
import { PrintStation, type Printed } from "./PrintStation";
import { SaveStation } from "./SaveStation";
import { Stations } from "./Stations";
import { STATIONS, toolsOf, type Station, type ToolId } from "./tools";
import { useAmber, useKeepSafe } from "./useBench";
import { useDesign } from "./useStudio";

const BESIDE: Partial<Record<ToolId, Beside>> = { size: "ruler", foot: "square" };

/** The tool that cures an amber lamp. */
function cure(lamp: CheckLamp, design: StudioDesign): ToolId {
  if (lamp.id === "printer") return "size";
  if (lamp.id === "square") return "foot";
  if (design.ownOn) return "own";
  return lamp.id === "neck" ? "neck" : "foot";
}

function Check({ design, ...rest }: { design: StudioDesign } & Omit<Parameters<typeof CheckPanel>[0], "report">) {
  return <CheckPanel report={useMemo(() => checkDesign(design), [design])} {...rest} />;
}

function Print({ design }: { design: StudioDesign }) {
  const parts = useMemo((): Printed[] => [{ id: "piece", solids: designSolids(design), color: design.color, at: [0, 0, 0] }], [design]);
  return <PrintStation parts={parts} report={useMemo(() => checkDesign(design), [design])} wide={design.foot} />;
}

interface WorkshopProps {
  piece: PieceName;
  station: Station;
  onGo: (station: Station) => void;
  onSet: () => void;
  onSay: (text: string) => void;
}

export function Workshop({ piece, station, onGo, onSet, onSay }: WorkshopProps) {
  const design = useDesign(piece);
  const studioDesign = useGame((s) => s.studioDesign);
  const studioFlush = useGame((s) => s.studioFlush);
  const askOpen = useGame((s) => toolOpen("ask", s.printStudio, s.progress));
  const [picked, setTool] = useState<ToolId>("size");
  const [spot, setSpot] = useState<Spot | null>(null);
  const [view, setView] = useState<PrintViewHandle | null>(null);
  const amber = useAmber(design, checkDesign);
  const tool = toolsOf(design).includes(picked) ? picked : "size";
  const change = useCallback((part: Partial<StudioDesign>) => studioDesign({ ...design, ...part }), [studioDesign, design]);

  useKeepSafe(studioFlush);

  const go = (next: Station) => {
    unlockAudio();
    if (next === "ask" && !askOpen) {
      tourSfx.hop();
      onSay(STUDIO.ask.locked);
      return;
    }
    tourSfx.whoosh();
    setSpot(null);
    onGo(next);
  };

  const shown = station === "ask" && !askOpen ? "design" : station;
  const onBench = shown === "design" || shown === "check";
  return (
    <>
      <div className="pl-st-main" data-station={shown}>
        {onBench && (
          <div className="pl-st-stage">
            <Preview design={design} beside={shown === "design" ? BESIDE[tool] ?? null : null} spot={shown === "check" ? spot : null} onView={setView} />
            {shown === "design" && tool === "size" && <p className="pl-st-badge">{STUDIO.design.mm(design.tall)}</p>}
            {shown === "design" && tool === "foot" && <p className="pl-st-badge">{STUDIO.design.square}</p>}
          </div>
        )}
        {shown === "design" && <DesignPanel design={design} tool={tool} onTool={setTool} onChange={change} onSay={onSay} />}
        {shown === "check" && <Check design={design} view={view} onSpot={setSpot} onFix={(lamp) => { setTool(cure(lamp, design)); go("design"); }} />}
        {shown === "print" && <Print design={design} />}
        {shown === "save" && <SaveStation design={design} onCheck={() => go("check")} onSet={onSet} />}
        {shown === "ask" && <AskStation design={design} />}
      </div>
      <Stations all={STATIONS} at={shown} amber={amber} locked={askOpen ? null : "ask"} onGo={go} />
    </>
  );
}
