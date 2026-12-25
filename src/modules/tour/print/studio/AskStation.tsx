// "Ask an AI for more": his design as the clear request he learned to write in
// unit 8. The game asks nobody itself: he reads it out, or copies it with a
// grown-up.
import { useMemo, useState } from "react";
import { designSolids, OWN_ROWS, reachAt, type StudioDesign } from "../../../../engine/print/design";
import { unlockAudio } from "../../../../engine/feedback/audio";
import { speak, speechSupported } from "../../../../engine/feedback/speech";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import { askLines, STUDIO } from "../../../../strings/print/studio";
import { Icon } from "../../../../ui/icons/Icon";

const S = STUDIO.ask;

/** How wide his own outline is at ten heights, for the request. */
function ownWidths(design: StudioDesign): number[] | null {
  const [spun] = designSolids(design);
  if (!design.ownOn || spun.kind !== "spin") return null;
  return Array.from({ length: OWN_ROWS }, (_, i) => Math.round(reachAt(spun.profile, ((i + 0.5) / OWN_ROWS) * design.tall) * 2));
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function AskStation({ design }: { design: StudioDesign }) {
  const lines = useMemo(() => askLines(design, ownWidths(design)), [design]);
  const text = lines.map((line) => line.map((bit) => bit.text).join("")).join("\n");
  const [note, setNote] = useState<string | null>(null);
  return (
    <section className="pl-st-paper pl-st-ask">
      <h2>{S.title}</h2>
      <p>{S.how}</p>
      <div className="pl-st-letter" data-testid="ask-text">
        {lines.map((line, i) => (
          <p key={i}>{line.map((bit, k) => (bit.slot ? <mark key={k} className={`is-${bit.slot}`}>{bit.text}</mark> : <span key={k}>{bit.text}</span>))}</p>
        ))}
      </div>
      <p className="pl-st-help" role="status">{note ?? S.words}</p>
      <div className="pl-st-row">
        {speechSupported() && <button type="button" className="tbtn" onClick={() => { unlockAudio(); speak(text); }}><Icon name="sound" size={26} />{S.read}</button>}
        <button
          type="button" className="tbtn tbtn-go" data-testid="ask-copy"
          onClick={() => { unlockAudio(); void copyText(text).then((ok) => { setNote(ok ? S.copied : S.noCopy); if (ok) tourSfx.stamp(); }); }}
        >
          <Icon name="link" size={26} />{S.copy}
        </button>
      </div>
    </section>
  );
}
