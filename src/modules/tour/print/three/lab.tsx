// DEV bench for the 3D view: /#/tour/lab/print3d?s=pieces  (see SCENES below).
// The views on the page are also on window.__print3d for screenshot scripts.
import { useEffect, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { codeSolids, pieceSolids, profilePiece } from "../../../../engine/print/pieces";
import type { FlawId, PieceName, PieceSpec, Vox } from "../../../../engine/print/types";
import { makeVox, tumble } from "../../../../engine/print/vox";
import "../../../../ui/tour/tour-base.css";
import { PLASTIC, type MachinePart, type PrintViewHandle, type ViewOptions } from "./api";
import { PrintCanvas } from "./PrintCanvas";

const PIECES: PieceName[] = ["pawn", "rook", "knight", "bishop", "queen", "king"];
const FLAWS: FlawId[] = ["floating", "thin-neck", "round-base", "too-tall", "too-wide", "wrong-head"];
const TALL: Record<PieceName, number> = { pawn: 45, rook: 50, knight: 55, bishop: 58, queen: 66, king: 72 };
const spec = (piece: PieceName, more: Partial<PieceSpec> = {}): PieceSpec => ({ piece, tall: TALL[piece], wide: 28, neck: "thick", base: "flat", ...more });
const COLOURS = Object.values(PLASTIC);
const T: Vox = makeVox([3, 1, 4], (x, _y, z) => z === 3 || x === 1);
const STEPS: Vox = makeVox([4, 3, 4], (x, y, z) => z <= x - y || (x === 0 && y === 2 && z < 2));

const views: Record<string, PrintViewHandle> = {};
(window as unknown as { __print3d: typeof views }).__print3d = views;

function View({ id, options, setup, children, wide = 300, tall = 300 }: { id: string; options: ViewOptions; setup: (view: PrintViewHandle) => void; children?: ReactNode; wide?: number | string; tall?: number | string }) {
  return (
    <div style={{ width: wide, maxWidth: "100%" }}>
      <div style={{ height: tall, background: "var(--t-surface)", borderRadius: 18, border: "2px solid var(--t-line)", overflow: "hidden" }}>
        <PrintCanvas testId={id} label={id} options={options} onReady={(view) => { views[id] = view; setup(view); }} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6, fontSize: 14 }}>{children ?? id}</div>
    </div>
  );
}

function Tap({ name, on }: { name: string; on: () => void }) {
  return <button className="tbtn" style={{ minHeight: 48, fontSize: 15, padding: "4px 12px" }} onClick={on}>{name}</button>;
}

const small = { wide: 176, tall: 230 };

function Pieces() {
  return PIECES.map((piece, i) => (
    <View key={piece} id={piece} {...small} options={{ frame: 42, focus: 32, spin: false }} setup={(v) => v.setModel("a", pieceSolids(spec(piece)), { color: COLOURS[i] })} />
  ));
}

function Flaws({ piece }: { piece: PieceName }) {
  return FLAWS.map((flaw) => (
    <View key={flaw} id={flaw} {...small} options={{ frame: 46, focus: 32 }} setup={(v) => v.setModel("a", pieceSolids(spec(piece), { flaw, gotHead: piece === "knight" ? "queen" : "knight" }), { color: PLASTIC.sky })} />
  ));
}

function Blocks() {
  const cell = 10;
  const tip = (v: PrintViewHandle) => void v.tipModel("a", "right", [{ kind: "vox", vox: tumble(T, "right"), cell }], { color: PLASTIC.mint });
  return (
    <>
      <View id="vox" options={{ frame: 34, focus: 18 }} setup={(v) => v.setModel("a", [{ kind: "vox", vox: STEPS, cell }], { color: PLASTIC.gold })} />
      <View id="tint" options={{ frame: 34, focus: 18 }} setup={(v) => v.setModel("a", [{ kind: "vox", vox: T, cell }], { color: PLASTIC.sky, tint: { "0,0,3": PLASTIC.amber, "2,0,3": PLASTIC.amber } })} />
      <View id="cutvox" options={{ frame: 34, focus: 18 }} setup={(v) => { v.setModel("a", [{ kind: "vox", vox: STEPS, cell }], { color: PLASTIC.violet }); v.setCut(20); v.setPlane(20); }} />
      <View id="ghost" options={{ frame: 34, focus: 18 }} setup={(v) => {
        v.setModel("a", [{ kind: "vox", vox: makeVox([4, 3, 2], (x, y, z) => z <= x - y), cell }], { color: PLASTIC.coral });
        v.setModel("g", [{ kind: "vox", vox: STEPS, cell }], { ghost: true, color: PLASTIC.sky });
      }} />
      <View id="tip" options={{ frame: 40, focus: 18 }} setup={(v) => v.setModel("a", [{ kind: "vox", vox: T, cell }], { color: PLASTIC.mint })}>
        <Tap name="tip" on={() => tip(views.tip)} />
        <Tap name="hop" on={() => views.tip.hop("a")} />
        <Tap name="shake" on={() => views.tip.shake("a")} />
        <Tap name="sparks" on={() => views.tip.celebrate()} />
        <Tap name="back" on={() => views.tip.setModel("a", [{ kind: "vox", vox: T, cell }], { color: PLASTIC.mint })} />
      </View>
    </>
  );
}

function Cuts() {
  return (
    <>
      {(["king", "knight", "rook"] as PieceName[]).map((piece, i) => (
        <View key={piece} id={`cut-${piece}`} options={{ frame: 40, focus: 26 }} setup={(v) => { v.setModel("a", pieceSolids(spec(piece)), { color: COLOURS[i + 3] }); v.setCut([57, 34, 46][i]); }} />
      ))}
      <View id="ghostpiece" options={{ frame: 40, focus: 26 }} setup={(v) => { v.setModel("a", pieceSolids(spec("pawn")), { color: PLASTIC.violet }); v.setModel("g", pieceSolids(spec("queen")), { ghost: true, color: PLASTIC.mint }); }} />
      <View id="spun" options={{ frame: 40, focus: 26 }} setup={(v) => v.setModel("a", profilePiece([4, 3, 1, 1, 2, 3, 2], 7), { color: PLASTIC.coral, layer: 7 / 4 })} />
      <View id="code" options={{ frame: 40, focus: 26 }} setup={(v) => v.setModel("a", codeSolids([{ shape: "cylinder", up: 0, nums: { h: 1, r: 3 } }, { shape: "cylinder", up: 1, nums: { h: 4, r: 1 } }, { shape: "sphere", up: 6, nums: { r: 2 } }], 7), { color: PLASTIC.sky })} />
    </>
  );
}

function Extras() {
  return (
    <>
      <View id="axes" options={{ frame: 40, focus: 16 }} setup={(v) => { v.setAxes(true); v.setStar([15, 10, 30]); void v.setNozzle([-10, -5, 20]); }}>
        <Tap name="fly" on={() => void views.axes.setNozzle([15, 10, 30], 900)} />
        <Tap name="only y" on={() => views.axes.setAxes("y")} />
        <Tap name="cold" on={() => views.axes.setHeat(0)} />
        <Tap name="hot" on={() => views.axes.setHeat(1)} />
      </View>
      <View id="lines" options={{ frame: 40, focus: 6 }} setup={(v) => { void v.setNozzle([-20, -20, 0]); void v.drawLine("a", [[-20, -20, 0], [20, -20, 0], [20, -14, 0], [-20, -14, 0], [-20, -8, 0], [20, -8, 0], [20, 20, 0]], 2500); }}>
        <Tap name="again" on={() => void views.lines.drawLine("a", [[-20, -20, 0], [20, 20, 0], [20, -20, 0]], 1500)} />
      </View>
    </>
  );
}

const PARTS: MachinePart[] = ["nozzle", "bed", "spool", "tube", "rail", "screw", "fan", "screen"];

function Printer({ piece }: { piece: PieceName }) {
  const go = () => {
    const v = views.printer;
    v.setCut(0);
    void v.printTo(60, 9000).then(() => v.setNozzle(null, 900)).then(() => v.celebrate());
  };
  return (
    <View id="printer" wide="min(100%, 760px)" tall="62vh" options={{ frame: 100, set: "printer" }} setup={(v) => { v.setModel("a", pieceSolids(spec(piece)), { color: PLASTIC.coral }); v.setCut(0); }}>
      <Tap name="print" on={go} />
      {PARTS.map((part) => <Tap key={part} name={part} on={() => views.printer.glow(part)} />)}
      <Tap name="none" on={() => views.printer.glow(null)} />
      {(["hero", "front", "side", "top", "close"] as const).map((look) => <Tap key={look} name={look} on={() => void views.printer.lookAt(look)} />)}
    </View>
  );
}

/** Mounted and taken away 30 times: the browser must not run out of pictures. */
function Leak() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    Object.assign(window, { __toggle: () => setOn((v) => !v) });
  }, []);
  return on ? <View id="leak" options={{ frame: 40 }} setup={(v) => v.setModel("a", pieceSolids(spec("rook")))} /> : null;
}

export default function Print3dLab() {
  const [params] = useSearchParams();
  const piece = (params.get("p") ?? "pawn") as PieceName;
  const scenes: Record<string, () => ReactNode> = {
    pieces: () => <Pieces />, flaws: () => <Flaws piece={piece} />, blocks: () => <Blocks />, cuts: () => <Cuts />, extras: () => <Extras />,
    printer: () => <Printer piece={piece} />, leak: () => <Leak />,
    one: () => <View id="one" wide="min(100%, 700px)" tall="70vh" options={{ frame: 40, focus: TALL[piece] / 2 }} setup={(v) => v.setModel("a", pieceSolids(spec(piece)), { color: PLASTIC.violet })} />,
  };
  const name = params.get("s") ?? "pieces";
  return (
    <div className="screen tour" style={{ background: "var(--t-bg)", minHeight: "100dvh", padding: 12, overflow: "auto" }}>
      <nav style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
        {Object.keys(scenes).map((key) => <Link key={key} to={`?s=${key}`} style={{ color: "var(--t-ink)" }}>{key}</Link>)}
      </nav>
      <div key={name + piece} style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>{scenes[name]?.()}</div>
    </div>
  );
}
