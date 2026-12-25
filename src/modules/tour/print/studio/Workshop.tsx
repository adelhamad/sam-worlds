// One piece on the workbench: design it, check it, watch it print, save it,
// ask an AI for more. Only one 3D view lives at a time.
import { useCallback, useDeferredValue, useEffect, useState } from "react";
import type { StudioDesign } from "../../../../engine/print/design";
import { checkDesign } from "../../../../engine/print/designCheck";
import { unlockAudio } from "../../../../engine/feedback/audio";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import type { PieceName } from "../../../../engine/print/types";
import { toolOpen } from "../../../../state/print";
import { useGame } from "../../../../state/store";
import { STUDIO } from "../../../../strings/print/studio";
import type { IconName } from "../../../../content/iconNames";
import { Icon } from "../../../../ui/icons/Icon";
import type { PrintViewHandle } from "../three/api";
import { AskStation } from "./AskStation";
import { CheckPanel } from "./CheckPanel";
import { DesignPanel } from "./DesignPanel";
import { Preview, type Beside, type Spot } from "./Preview";
import { PrintStation } from "./PrintStation";
import { SaveStation } from "./SaveStation";
import { STATIONS, toolsOf, type Station, type ToolId } from "./tools";
import { useDesign } from "./useStudio";

const ICON: Record<Station, IconName> = { design: "pencil", check: "lens", print: "printer", save: "cube", ask: "robot" };
const BESIDE: Partial<Record<ToolId, Beside>> = { size: "ruler", foot: "square" };

/** How many lamps would be amber, once the finger rests (the check takes a moment). */
function useAmber(design: StudioDesign): number {
  const [count, setCount] = useState(0);
  const calm = useDeferredValue(design);
  useEffect(() => {
    const timer = setTimeout(() => setCount(checkDesign(calm).lamps.filter((lamp) => !lamp.ok).length), 260);
    return () => clearTimeout(timer);
  }, [calm]);
  return count;
}

function Stations({ at, amber, askOpen, onGo }: { at: Station; amber: number; askOpen: boolean; onGo: (station: Station) => void }) {
  return (
    <nav className="pl-st-nav">
      {STATIONS.map((station) => {
        const locked = station === "ask" && !askOpen;
        return (
          <button
            key={station} type="button" className={`pl-st-stop ${station === at ? "is-on" : ""} ${locked ? "is-locked" : ""}`} aria-current={station === at ? "step" : undefined}
            onClick={() => onGo(station)} data-testid={`go-${station}`}
          >
            <Icon name={locked ? "lock" : ICON[station]} size={28} />
            <span>{STUDIO.stations[station]}</span>
            {station === "check" && amber > 0 && <i className="pl-st-dot" aria-hidden="true">{amber}</i>}
          </button>
        );
      })}
    </nav>
  );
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
  const amber = useAmber(design);
  const tool = toolsOf(design).includes(picked) ? picked : "size";
  const change = useCallback((part: Partial<StudioDesign>) => studioDesign({ ...design, ...part }), [studioDesign, design]);

  // Nothing he made may be lost when he leaves or the tablet goes to sleep.
  useEffect(() => {
    window.addEventListener("pagehide", studioFlush);
    document.addEventListener("visibilitychange", studioFlush);
    return () => {
      window.removeEventListener("pagehide", studioFlush);
      document.removeEventListener("visibilitychange", studioFlush);
      studioFlush();
    };
  }, [studioFlush]);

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
        {shown === "check" && <CheckPanel design={design} view={view} onSpot={setSpot} onFix={(cure) => { setTool(cure); go("design"); }} />}
        {shown === "print" && <PrintStation design={design} />}
        {shown === "save" && <SaveStation design={design} onCheck={() => go("check")} onSet={onSet} />}
        {shown === "ask" && <AskStation design={design} />}
      </div>
      <Stations at={shown} amber={amber} askOpen={askOpen} onGo={go} />
    </>
  );
}
