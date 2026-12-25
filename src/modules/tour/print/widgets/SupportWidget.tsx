// print-support — a print seen from the side. Tap every block that would
// droop; each one gets a helper post growing up from what is below it. Right:
// it prints with its posts, and then the posts snap off.
import { useEffect, useMemo, useState } from "react";
import { supportAnswer } from "../../../../engine/print/judge";
import type { SupportPayload } from "../../../../engine/print/types";
import { droopingFlat } from "../../../../engine/print/vox";
import { FLAT } from "../../../../strings/print/flat";
import { flatSound } from "../art2d/flatSound";
import { plasticFor } from "../art2d/ink";
import { solvedNow, useLoop } from "../art2d/useFlat";
import { useDraft, useTimers, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import { SlopeCard, SupportBlocks, SupportNozzle, SupportPosts, SupportStage } from "./SupportArt";
import { boardStyle, roomUnder, rowOf } from "./supportGeo";
import "../art2d/flat.css";
import "./support.css";

const S = FLAT.support;
/** Time to print one row in the payoff. */
const ROW_MS = 340;

function helpLine(solved: boolean, posts: boolean): string {
  if (solved) return S.solved;
  return posts ? S.marked : S.help;
}

/** The hum while it prints, then a crack for each post. */
function usePayoffSound(solved: boolean, rows: number, posts: number): void {
  const later = useTimers();
  useEffect(() => {
    if (!solved) return;
    const ms = rows * ROW_MS;
    flatSound.motor(ms / 1000);
    for (let i = 0; i < Math.min(posts, 4); i++) later(flatSound.snap, ms + 350 + i * 130);
    later(flatSound.done, ms + 1050);
  }, [solved, rows, posts, later]);
}

export function SupportWidget({ payload, question, disabled, onDraft }: WidgetProps<SupportPayload>) {
  const { w, h, cells } = payload;
  const [marks, setMarks] = useState<number[]>([]);
  const draft = marks.length ? supportAnswer(marks) : null;
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);
  usePayoffSound(solved, h, marks.length);

  const toggle = (cell: number) => {
    if (disabled) return;
    if (marks.includes(cell)) {
      flatSound.unbead();
      setMarks(marks.filter((i) => i !== cell));
    } else {
      flatSound.grow();
      setMarks([...marks, cell]);
    }
  };
  const plastic = plasticFor(cells);
  return (
    <div className={`pl pl-flat pl-support ${solved ? "is-won" : ""}`} data-testid="print-support">
      <div className="pl-support-in" style={boardStyle(payload)}>
        <p className="pl-help" aria-live="polite">{helpLine(solved, marks.some((cell) => roomUnder(payload, cell) > 0))}</p>
        <div className="pl-support-board" style={{ "--print-ms": `${h * ROW_MS}ms`, "--row-ms": `${ROW_MS}ms` } as React.CSSProperties}>
          <SupportStage payload={payload} />
          <SupportStage payload={payload} bare className="pl-support-print">
            <SupportPosts payload={payload} marks={marks} />
            <SupportBlocks payload={payload} plastic={plastic} marks={solved ? [] : marks} happy={solved} />
          </SupportStage>
          {solved && <SupportStage payload={payload} bare><SupportNozzle payload={payload} /></SupportStage>}
          {!solved && (
            <div className="pl-support-cells">
              {Array.from(cells).map((cell, i) => (cell === "1" ? (
                <button
                  key={i} type="button" className="pl-support-cell" disabled={disabled} data-testid={`pl-cell-${i}`}
                  aria-label={S.block(rowOf(payload, i) + 1, (i % w) + 1)} aria-pressed={marks.includes(i)}
                  style={{ gridColumn: (i % w) + 1, gridRow: h - rowOf(payload, i) }} onClick={() => toggle(i)}
                />
              ) : null))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Gravity at work: without posts the loose blocks sag, with posts they stay. And the slope rule. */
export function SupportTeach({ payload }: PrintTeachProps<SupportPayload>) {
  const droop = useMemo(() => droopingFlat(payload.w, payload.cells), [payload]);
  const held = useLoop(2, 2600, 1) === 1;
  const plastic = plasticFor(payload.cells);
  return (
    <div className="pl-teach pl-support-teach">
      <figure className="pl-support-demo" style={boardStyle(payload)}>
        <div className="pl-support-board">
          <SupportStage payload={payload} />
          <SupportStage payload={payload} bare>
            {held && <SupportPosts payload={payload} marks={droop} />}
            <SupportBlocks payload={payload} plastic={plastic} marks={droop} sagging={!held} warn />
          </SupportStage>
        </div>
        <figcaption className={held ? "is-held" : ""}>{held ? S.posts : S.noPosts}</figcaption>
      </figure>
      <div className="pl-teach-side">
        <p className="pl-teach-say">{payload.explain}</p>
        <SlopeCard />
      </div>
    </div>
  );
}
