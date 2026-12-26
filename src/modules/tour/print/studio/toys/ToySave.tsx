// The bridge from a toy to the real printer: one file for each part, so the
// Magic Piece's body is printed once and its tops again and again.
import { useMemo, useState } from "react";
import { CHESS_TOPS } from "../../../../../engine/print/magic";
import { checkToy, twoParts, type ToyDesign } from "../../../../../engine/print/toys";
import { unlockAudio } from "../../../../../engine/feedback/audio";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { useGame } from "../../../../../state/store";
import { STUDIO } from "../../../../../strings/print/studio";
import { TOY_WORDS } from "../../../../../strings/print/toys";
import { Icon } from "../../../../../ui/icons/Icon";
import { Pogo } from "../../../../../ui/tour/Pogo";
import { DrawnToy } from "../Drawn";
import { GrownUpGate, PrintedTick } from "../SaveStation";
import { saveFiles, toyFiles, type SaveResult, type StlOrder } from "../stlFile";

const S = STUDIO.save;
const T = TOY_WORDS.save;

/** The six real chess tops for this body. */
const chessTops = (design: ToyDesign): StlOrder[] => CHESS_TOPS.flatMap((style) => toyFiles({ ...design, style }).filter(({ part }) => part === "top"));

export function ToySave({ design }: { design: ToyDesign }) {
  const { toy } = design;
  const report = useMemo(() => checkToy(design), [design]);
  const toySaved = useGame((s) => s.toySaved);
  const toyPrinted = useGame((s) => s.toyPrinted);
  const saved = useGame((s) => s.printStudio.toys.saved.includes(toy));
  const printed = useGame((s) => s.printStudio.toys.printed.includes(toy));
  const [result, setResult] = useState<Exclude<SaveResult, "stopped"> | null>(null);
  const pair = toy === "magic" || toy === "top" ? toy : null;

  const save = async (orders: StlOrder[]) => {
    unlockAudio();
    const how = await saveFiles(orders);
    if (how === "stopped") return;
    setResult(how);
    if (how === "none") return;
    toySaved(toy);
    tourSfx.stamp();
  };

  return (
    <GrownUpGate>
      <section className="pl-st-paper pl-st-save">
        <div className="pl-st-save-file">
          <DrawnToy design={design} className="pl-st-save-piece" />
          <div className="pl-st-save-do">
            <h2>{S.title}</h2>
            {pair && <p>{T.how[pair]}</p>}
            <button type="button" className="tbtn tbtn-go pl-st-big" onClick={() => void save(toyFiles(design))} data-testid="save-stl">
              <Icon name="cube" size={30} /><span>{pair ? T.both : S.file}</span>
            </button>
            {pair && (
              <div className="pl-ty-parts">
                {(["body", "top"] as const).map((part) => (
                  <button key={part} type="button" className="tbtn" onClick={() => void save(toyFiles(design).filter((file) => file.part === part))} data-testid={`save-${part}`}>{T.part[pair][part]}</button>
                ))}
              </div>
            )}
            {toy === "magic" && <button type="button" className="tbtn" onClick={() => void save(chessTops(design))} data-testid="save-all-tops"><Icon name="crown" size={26} />{T.allTops}</button>}
            {result && <p className="pl-st-result" role="status" data-testid="save-result">{S.after[result]}</p>}
            <PrintedTick id={toy} saved={saved} printed={printed} onPrinted={() => toyPrinted(toy)} />
          </div>
        </div>
        <div className="pl-st-card">
          <h3><Pogo size={34} still />{S.grownUp}</h3>
          <ol>{T.steps(design, report, twoParts(toy)).map((step) => <li key={step}>{step}</li>)}</ol>
        </div>
      </section>
    </GrownUpGate>
  );
}
