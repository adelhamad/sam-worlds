// The bridge to the real printer: first fetch a grown-up, then the STL file,
// a card with the settings for them, and "We printed it!" once it is real.
import { useMemo, useState, type ReactNode } from "react";
import type { StudioDesign } from "../../../../engine/print/design";
import { checkDesign } from "../../../../engine/print/designCheck";
import { unlockAudio } from "../../../../engine/feedback/audio";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import { useGame } from "../../../../state/store";
import { STUDIO } from "../../../../strings/print/studio";
import { Icon } from "../../../../ui/icons/Icon";
import { Confetti, Pogo } from "../../../../ui/tour/Pogo";
import { Bulb } from "./CheckPanel";
import { DrawnPiece } from "./Drawn";
import { saveStl, stlName, type SaveResult } from "./stlFile";

const S = STUDIO.save;

/** Asked once per visit to the studio, not for every piece. */
let together = false;

export function GrownUpGate({ children }: { children: ReactNode }) {
  const [here, setHere] = useState(together);
  if (here) return children;
  return (
    <section className="pl-st-paper pl-st-gate" data-testid="gate">
      <Hands />
      <h2>{S.gateTitle}</h2>
      <p>{S.gate}</p>
      <button type="button" className="tbtn tbtn-go" onClick={() => { unlockAudio(); tourSfx.match(); together = true; setHere(true); }} data-testid="gate-go">{S.gateGo}</button>
    </section>
  );
}

/** A big hand and a small hand, high five. */
function Hands() {
  const hand = "M-13 30V8c0-5 7-5 7 0V-8c0-5 7-5 7 0v-4c0-5 7-5 7 0v5c0-5 7-5 7 0v22c0 11-6 17-14 17S-13 38-13 30Z";
  return (
    <svg className="pl-st-hands" viewBox="0 0 160 110" width="160" height="110" aria-hidden="true">
      <g stroke="#070d24" strokeWidth="4" strokeLinejoin="round">
        <path d={hand} transform="translate(54 48) rotate(12) scale(1.500)" fill="#ffb98a" />
        <path d={hand} transform="translate(112 62) rotate(-14) scale(-1.050 1.050)" fill="#8b6cff" />
      </g>
      <path d="M80 6v12M62 10l5 10M98 10l-5 10" stroke="#ffd166" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

interface TickProps {
  id: string;
  saved: boolean;
  printed: boolean;
  /** Returns the Star Dust it paid. */
  onPrinted: () => number;
}

/** "We printed it!", once the file was saved. */
export function PrintedTick({ id, saved, printed, onPrinted }: TickProps) {
  const [asking, setAsking] = useState(false);
  const [paid, setPaid] = useState<number | null>(null);
  if (printed) {
    return (
      <div className="pl-st-printed" role="status" data-testid="printed-done">
        <Icon name="flag" size={34} /><strong>{paid ? S.reward(paid) : S.printedDone}</strong>
        {paid !== null && <Confetti burstKey={id} />}
      </div>
    );
  }
  if (!saved) return null;
  if (!asking) return <button type="button" className="tbtn" onClick={() => { tourSfx.pop(); setAsking(true); }} data-testid="printed-ask"><Icon name="flag" size={26} />{S.printed}</button>;
  return (
    <div className="pl-st-sure">
      <p>{S.printedSure}</p>
      <button type="button" className="tbtn tbtn-ghost" onClick={() => { tourSfx.pop(); setAsking(false); }}>{S.notYet}</button>
      <button type="button" className="tbtn tbtn-go" onClick={() => { setPaid(onPrinted()); tourSfx.crown(); }} data-testid="printed-yes">{S.yes}</button>
    </div>
  );
}

export function SaveStation({ design, onCheck, onSet }: { design: StudioDesign; onCheck: () => void; onSet: () => void }) {
  const report = useMemo(() => checkDesign(design), [design]);
  const { piece } = design;
  const studioSaved = useGame((s) => s.studioSaved);
  const saved = useGame((s) => s.printStudio.saved.includes(piece));
  const printed = useGame((s) => s.printStudio.printed.includes(piece));
  const studioPrinted = useGame((s) => s.studioPrinted);
  const [result, setResult] = useState<Exclude<SaveResult, "stopped"> | null>(null);
  const amber = report.lamps.filter((lamp) => !lamp.ok).length;

  const save = async () => {
    unlockAudio();
    const how = await saveStl([design]);
    if (how === "stopped") return;
    setResult(how);
    if (how === "none") return;
    studioSaved(design.piece);
    tourSfx.stamp();
  };

  return (
    <GrownUpGate>
      <section className="pl-st-paper pl-st-save">
        <div className="pl-st-save-file">
          <DrawnPiece design={design} className="pl-st-save-piece" />
          <div className="pl-st-save-do">
            <h2>{S.title}</h2>
            {amber > 0 && (
              <button type="button" className="pl-st-ambernote" onClick={() => { tourSfx.pop(); onCheck(); }} data-testid="amber-note"><Bulb /><span>{S.lamps(amber)}</span><b>{S.look}</b></button>
            )}
            <button type="button" className="tbtn tbtn-go pl-st-big" onClick={() => void save()} data-testid="save-stl">
              <Icon name="cube" size={30} /><span>{S.file}<small>{stlName(design)}</small></span>
            </button>
            {result && <p className="pl-st-result" role="status" data-testid="save-result">{S.after[result]}</p>}
            <PrintedTick id={piece} saved={saved} printed={printed} onPrinted={() => studioPrinted(piece)} />
          </div>
        </div>
        <div className="pl-st-card">
          <h3><Pogo size={34} still />{S.grownUp}</h3>
          <ol>{S.steps(report).map((step) => <li key={step}>{step}</li>)}</ol>
        </div>
        <button type="button" className="tbtn tbtn-ghost" onClick={() => { tourSfx.whoosh(); onSet(); }} data-testid="to-set"><Icon name="crown" size={24} />{S.set}</button>
      </section>
    </GrownUpGate>
  );
}
