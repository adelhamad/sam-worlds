// The designing station: one tool at a time, each with a picture, each seen at
// once on the piece above.
import { useMemo } from "react";
import {
  FOOT_RANGE, neckRange, newDesign, NOTCHES, RINGS_MAX, rowsFrom, SQUARE_MM, SQUARE_PART, STUDIO_COLORS, STUDIO_FEET, tallRange, type StudioDesign,
} from "../../../../engine/print/design";
import { NECK_MIN } from "../../../../engine/print/designCheck";
import { HEAD_STYLES } from "../../../../engine/print/designHeads";
import { unlockAudio } from "../../../../engine/feedback/audio";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import { toolOpen } from "../../../../state/print";
import { useGame } from "../../../../state/store";
import { STUDIO } from "../../../../strings/print/studio";
import { Icon } from "../../../../ui/icons/Icon";
import { PLASTIC } from "../three/api";
import { Choices, Rule } from "./controls";
import { DrawnPiece } from "./Drawn";
import { OutlinePad } from "./OutlinePad";
import { ToolArt } from "./ToolArt";
import { toolsOf, type ToolId } from "./tools";

const S = STUDIO.design;

interface PanelProps {
  design: StudioDesign;
  tool: ToolId;
  onTool: (tool: ToolId) => void;
  onChange: (part: Partial<StudioDesign>) => void;
  onSay: (text: string) => void;
}

function OwnTool({ design, onChange, onSay }: Pick<PanelProps, "design" | "onChange" | "onSay">) {
  const open = useGame((s) => toolOpen("own", s.printStudio, s.progress));
  const start = () => {
    unlockAudio();
    if (!open) {
      tourSfx.hop();
      onSay(S.ownLocked);
      return;
    }
    tourSfx.whoosh();
    onChange({ own: design.own ?? rowsFrom(design), ownOn: true });
  };
  if (!design.ownOn || !design.own) {
    return (
      <button type="button" className={`tbtn ${open ? "tbtn-go" : "tbtn-ghost"}`} onClick={start} data-testid="own-start">
        <Icon name={open ? "pencil" : "lock"} size={24} />{open ? S.ownStart : S.ownLocked}
      </button>
    );
  }
  return (
    <div className="pl-st-own">
      <OutlinePad design={design} rows={design.own} onChange={(own) => onChange({ own })} />
      <div className="pl-st-own-side">
        <button type="button" className="tbtn tbtn-ghost" onClick={() => { tourSfx.flip(); onChange({ own: rowsFrom(design) }); }}>{S.again}</button>
        <button type="button" className="tbtn tbtn-ghost" onClick={() => { tourSfx.flip(); onChange({ ownOn: false }); }} data-testid="own-off">{S.ownOff}</button>
      </div>
    </div>
  );
}

const numbers = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => ({ id: from + i, label: String(from + i), art: from + i }));

function Tool({ design, tool, onChange, onSay }: Omit<PanelProps, "onTool">) {
  const usual = useMemo(() => newDesign(design.piece), [design.piece]);
  const tall = tallRange(design.piece);
  switch (tool) {
    case "size": return <Rule label={S.tools.size} range={tall} value={design.tall} say={S.mm} onChange={(value) => onChange({ tall: value })} testId="rule-size" />;
    case "foot": return (
      <>
        <Choices label={S.tools.foot} value={design.base} onChange={(base) => onChange({ base })} choices={STUDIO_FEET.map((id) => ({ id, label: S.feet[id], art: <FootArt design={{ ...usual, base: id, color: design.color }} /> }))} />
        <Rule
          label={S.tools.foot} range={FOOT_RANGE} value={design.foot} say={S.mm} onChange={(foot) => onChange({ foot })} testId="rule-foot"
          amber={[[FOOT_RANGE.min, design.tall * 0.28 + 1], [SQUARE_MM * SQUARE_PART, FOOT_RANGE.max]]}
        />
      </>
    );
    case "neck": return (
      <Rule label={S.tools.neck} range={neckRange(design.foot)} value={design.neck} say={S.mm} onChange={(neck) => onChange({ neck })} amber={[[0, NECK_MIN - 0.5]]} testId="rule-neck" />
    );
    case "rings": return <Choices look="numbers" label={S.tools.rings} value={design.rings} onChange={(rings) => onChange({ rings })} choices={numbers(0, RINGS_MAX)} />;
    case "notches": return <Choices look="numbers" label={S.tools.notches} value={design.notches} onChange={(notches) => onChange({ notches })} choices={numbers(NOTCHES.min, NOTCHES.max)} />;
    case "head": return (
      <Choices
        label={S.tools.head} value={design.head} onChange={(head) => onChange({ head })}
        choices={HEAD_STYLES[design.piece].map((id) => ({ id, label: S.heads[id], art: <DrawnPiece design={{ ...usual, head: id, color: design.color, notches: design.notches }} /> }))}
      />
    );
    case "color": return (
      <Choices look="pots" label={S.tools.color} value={design.color} onChange={(color) => onChange({ color })} choices={STUDIO_COLORS.map((id) => ({ id, label: S.colors[id], art: <i style={{ background: PLASTIC[id] }} /> }))} />
    );
    case "own": return <OwnTool design={design} onChange={onChange} onSay={onSay} />;
  }
}

/** Just the lowest part of the piece. */
function FootArt({ design }: { design: StudioDesign }) {
  const room: [number, number] = [design.foot + 5, 17];
  return <DrawnPiece design={design} room={room} className="is-cropped" />;
}

export function DesignPanel({ design, tool, onTool, onChange, onSay }: PanelProps) {
  const tools = toolsOf(design);
  return (
    <section className={`pl-st-panel is-design tool-${tool}`}>
      <div className="pl-st-tools" role="tablist" style={{ "--n": tools.length } as React.CSSProperties}>
        {tools.map((id) => (
          <button
            key={id} type="button" role="tab" aria-selected={id === tool} className={`pl-st-tool ${id === tool ? "is-on" : ""}`} data-testid={`tool-${id}`}
            onClick={() => { unlockAudio(); tourSfx.pop(); onTool(id); }}
          >
            <ToolArt id={id} /><span>{S.tools[id]}</span>
          </button>
        ))}
      </div>
      <p className="pl-st-help">{S.help[tool]}</p>
      <div className="pl-st-control"><Tool design={design} tool={tool} onChange={onChange} onSay={onSay} /></div>
    </section>
  );
}
