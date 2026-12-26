// The designing station of a toy: shape (or top), height, width, fit, colour.
import { useState } from "react";
import { STUDIO_COLORS, type StudioColor } from "../../../../../engine/print/design";
import { CHESS_TOPS, FANCY_TOPS, FIT_GAP, type Fit, type MagicTop } from "../../../../../engine/print/magic";
import { FUN_TOPS } from "../../../../../engine/print/funTops";
import { newToy, TOY_SPECS, toyTall, toyWide, twoParts, type ToyDesign, type ToyStyle } from "../../../../../engine/print/toys";
import { unlockAudio } from "../../../../../engine/feedback/audio";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { STUDIO } from "../../../../../strings/print/studio";
import { styleName, TOY_WORDS } from "../../../../../strings/print/toys";
import { PLASTIC } from "../../three/api";
import { Choices, Rule } from "../controls";
import { DrawnToy } from "../Drawn";
import { ToolArt } from "../ToolArt";

const S = TOY_WORDS;
const TOOL_ART = { style: "head", size: "size", wide: "foot", fit: "fit", color: "color" } as const;
export type ToyTool = keyof typeof TOOL_ART;

const toolsOf = (design: ToyDesign): ToyTool[] => (twoParts(design.toy) ? ["style", "size", "wide", "fit", "color"] : ["style", "size", "wide", "color"]);

const GROUPS = { chess: CHESS_TOPS, fancy: FANCY_TOPS, fun: FUN_TOPS as readonly MagicTop[] } as const;
type Group = keyof typeof GROUPS;
const groupOf = (style: ToyStyle): Group => (Object.keys(GROUPS) as Group[]).find((group) => (GROUPS[group] as readonly ToyStyle[]).includes(style)) ?? "chess";

interface ToolProps {
  design: ToyDesign;
  onChange: (part: Partial<ToyDesign>) => void;
}

function Shapes({ design, styles, onChange }: ToolProps & { styles: readonly ToyStyle[] }) {
  const { toy, color, color2 } = design;
  return (
    <Choices
      label={toy === "magic" ? S.tools.top : S.tools.style} value={design.style} onChange={(style) => onChange({ style })}
      choices={styles.map((id) => ({ id, label: styleName(toy, id), art: <DrawnToy design={{ ...newToy(toy), style: id, color, color2 }} part={toy === "magic" ? "top" : undefined} /> }))}
    />
  );
}

function Tops({ design, onChange }: ToolProps) {
  const [group, setGroup] = useState<Group>(() => groupOf(design.style));
  return (
    <div className="pl-ty-tops">
      <div className="pl-ty-groups" role="tablist">
        {(Object.keys(GROUPS) as Group[]).map((id) => (
          <button
            key={id} type="button" role="tab" aria-selected={id === group} className={`pl-ty-group ${id === group ? "is-on" : ""}`} data-testid={`group-${id}`}
            onClick={() => { unlockAudio(); tourSfx.pop(); setGroup(id); }}
          >{S.groups[id]}</button>
        ))}
      </div>
      <Shapes key={group} design={design} styles={GROUPS[group]} onChange={onChange} />
    </div>
  );
}

/** The peg in its hole, cut open: the air round it is what changes. */
function FitArt({ gap }: { gap: number }) {
  const air = gap * 22;
  return (
    <svg viewBox="0 0 64 56" aria-hidden="true">
      <path d="M8 4h48v36H8z" fill={PLASTIC.gold} stroke="#070d24" strokeWidth="2.5" strokeLinejoin="round" />
      <path d={`M${20 - air} 41V18L32 ${9 - air}L${44 + air} 18V41Z`} fill="#1a1440" />
      <path d="M4 40h16V19h24v21h16v14H4z" fill={PLASTIC.violet} stroke="#070d24" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

function Pots({ label, value, onChange }: { label: string; value: StudioColor; onChange: (color: StudioColor) => void }) {
  return <Choices look="pots" label={label} value={value} onChange={onChange} choices={STUDIO_COLORS.map((id) => ({ id, label: STUDIO.design.colors[id], art: <i style={{ background: PLASTIC[id] }} /> }))} />;
}

function Tool({ design, tool, onChange }: ToolProps & { tool: ToyTool }) {
  const { toy } = design;
  switch (tool) {
    case "style": return toy === "magic" ? <Tops design={design} onChange={onChange} /> : <Shapes design={design} styles={TOY_SPECS[toy].styles} onChange={onChange} />;
    case "size": return <Rule label={S.tools.size} range={toyTall(toy)} value={design.tall} say={STUDIO.design.mm} onChange={(tall) => onChange({ tall })} testId="rule-size" />;
    case "wide": return <Rule label={S.tools.wide} range={toyWide(toy)} value={design.wide} say={STUDIO.design.mm} onChange={(wide) => onChange({ wide })} testId="rule-wide" />;
    case "fit": return <Choices label={S.tools.fit} value={design.fit} onChange={(fit) => onChange({ fit })} choices={(Object.keys(FIT_GAP) as Fit[]).map((id) => ({ id, label: S.fits[id], art: <FitArt gap={FIT_GAP[id]} /> }))} />;
    case "color": return twoParts(toy) ? (
      <div className="pl-ty-colors">
        <Pots label={S.topPart} value={design.color2} onChange={(color2) => onChange({ color2 })} />
        <Pots label={S.body} value={design.color} onChange={(color) => onChange({ color })} />
      </div>
    ) : <Pots label={S.tools.color} value={design.color} onChange={(color) => onChange({ color })} />;
  }
}

const labelOf = (tool: ToyTool, design: ToyDesign) => (tool === "style" && design.toy === "magic" ? S.tools.top : S.tools[tool]);

function helpOf(tool: ToyTool, design: ToyDesign): string {
  if (tool === "style" && design.toy === "magic") return S.help.top;
  return tool === "color" && twoParts(design.toy) ? S.help.color2 : S.help[tool];
}

export function ToyPanel({ design, tool, onTool, onChange }: ToolProps & { tool: ToyTool; onTool: (tool: ToyTool) => void }) {
  const tools = toolsOf(design);
  return (
    <section className={`pl-st-panel is-design tool-${tool}`}>
      <div className="pl-st-tools" role="tablist" style={{ "--n": tools.length } as React.CSSProperties}>
        {tools.map((id) => (
          <button
            key={id} type="button" role="tab" aria-selected={id === tool} className={`pl-st-tool ${id === tool ? "is-on" : ""}`} data-testid={`tool-${id}`}
            onClick={() => { unlockAudio(); tourSfx.pop(); onTool(id); }}
          >
            <ToolArt id={TOOL_ART[id]} /><span>{labelOf(id, design)}</span>
          </button>
        ))}
      </div>
      <p className="pl-st-help">{helpOf(tool, design)}</p>
      <div className="pl-st-control"><Tool design={design} tool={tool} onChange={onChange} /></div>
    </section>
  );
}
