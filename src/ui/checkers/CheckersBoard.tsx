// The one checkers board every widget, teach card and demo draws on. Purely a
// view: it shows a Board plus overlays and reports taps and drops — rules and
// judging live in engine/checkers. Each DARK square is a real button (the
// light ones are never used in checkers, so they are plain tiles); checkers sit
// in a layer above and SLIDE between squares, hopping when they jump. A checker
// listed in `draggable` can also be picked up and carried like a real one.
// Motion and effects are shared with the chess board (ui/chess/boardMotion.ts).
import type { CSSProperties } from "react";
import { colOf, isDarkSquare, pieceAt, rowOf, squareName } from "../../engine/checkers/rules";
import type { Board, Checker } from "../../engine/checkers/types";
import { CHECKERS } from "../../strings/checkers";
import { usePieceDrag } from "../chess/usePieceDrag";
import { BoardArrows } from "./BoardArrows";
import type { BoardArrow, BoardBurst, MarkTone, PieceKeys, SquareTint } from "./boardTypes";
import { CheckerPiece } from "./CheckerPiece";
import { useCheckerMotion, type PlacedChecker } from "./checkerMotion";
import { CrossGlyph, StarGlyph, TickGlyph } from "./Glyphs";
import "../chess/boardFx.css";
import "./checkersBoard.css";

export interface CheckersBoardProps {
  board: Board;
  /** Square → stable key, so a moved checker glides (see startKeys / moveKeys). */
  pieceKeys?: PieceKeys;
  /** Square of the picked-up checker (lifted, its square lit). */
  selected?: number | null;
  /** Square of the checker the question is about (glows, bobs gently). */
  focus?: number | null;
  /** Where the checker in hand may go: a dot on each square. */
  dots?: number[];
  /** Squares the child marked (or the solved view's verdicts), by tone. */
  marks?: Record<number, MarkTone>;
  /** Squares of checkers that gently bob: "you can pick me". */
  hints?: number[];
  stars?: number[];
  /** Squares of checkers to jump (pulsing ring). */
  targets?: number[];
  tints?: Record<number, SquareTint>;
  arrows?: BoardArrow[];
  bursts?: BoardBurst[];
  /** A groove under the board where jumped checkers (puff bursts) come to rest. */
  tray?: boolean;
  /** Change `n` to give the checker on `sq` a tiny "not there" wobble. */
  wobble?: { sq: number; n: number } | null;
  /** Called with the tapped square. Without it the board is a picture. */
  onSquare?: (sq: number) => void;
  /** Squares whose checker can be picked up and carried (drag and drop). */
  draggable?: number[];
  /** A draggable checker was pressed: put it in hand, so `dots` shows where it may go. */
  onGrab?: (sq: number) => void;
  /** A carried checker was set down on `to` — only ever a square listed in `dots`. */
  onDrop?: (from: number, to: number) => void;
  disabled?: boolean;
  className?: string;
}

function at(sq: number, size: number): CSSProperties {
  return { "--c": colOf(sq, size), "--r": rowOf(sq, size) } as CSSProperties;
}

function Mark({ tone, ring }: { tone: MarkTone; ring: boolean }) {
  return (
    <span className={`ckr-mark is-${tone} ${ring ? "is-ring" : ""}`}>
      {tone === "good" && !ring && <TickGlyph />}
      {tone === "extra" && !ring && <CrossGlyph />}
    </span>
  );
}

const RAYS = [0, 1, 2, 3, 4, 5, 6, 7];

/** Rest places in the tray: every half square, a little under the last row. */
const REST = { first: 0.42, gap: 0.56, below: 0.33 };

/** `slot`: how many checkers already lie in the tray (null = there is no tray). */
function Burst({ burst, size, slot }: { burst: BoardBurst; size: number; slot: number | null }) {
  const rest = slot === null ? {} : {
    "--tx": `${(REST.first + slot * REST.gap - colOf(burst.sq, size) - 0.5) * 100}%`,
    "--ty": `${(size + REST.below - rowOf(burst.sq, size) - 0.5) * 100}%`,
  };
  return (
    <>
      <span className={`ckr-cell bfx-burst is-${burst.kind}`} style={at(burst.sq, size)}>
        {burst.kind === "crown" && <span className="bfx-beam" />}
        <span className="bfx-ring" />
        {RAYS.map((i) => <i key={i} style={{ "--a": `${i * 45}deg` } as CSSProperties} />)}
      </span>
      {burst.piece && (
        <span className="ckr-cell bfx-burst ckr-jumped" style={at(burst.sq, size)}>
          <span className={`ckr-pop-x ${slot === null ? "is-gone" : ""}`} style={rest as CSSProperties}>
            <span className="ckr-pop-y"><CheckerPiece kind={burst.piece.kind} side={burst.piece.side} fit /></span>
          </span>
        </span>
      )}
    </>
  );
}

function Bursts({ bursts, size, tray }: { bursts: BoardBurst[]; size: number; tray: boolean }) {
  const jumped = bursts.filter((burst) => burst.piece);
  return <>{bursts.map((burst) => <Burst key={burst.id} burst={burst} size={size} slot={tray ? jumped.indexOf(burst) : null} />)}</>;
}

function pieceClass(sq: number, selected: number | null, focus: number | null, hints: number[] | undefined): string {
  if (sq === selected) return "is-selected";
  if (sq === focus) return "is-focus";
  return hints?.includes(sq) ? "is-hint" : "bfx-calm";
}

/** Dots pop up one after the other, away from the checker in hand. */
function ripple(from: number | null, sq: number, size: number): CSSProperties | undefined {
  return from === null ? undefined : ({ "--far": Math.abs(rowOf(sq, size) - rowOf(from, size)) } as CSSProperties);
}

function squareLabel(board: Board, sq: number, piece: Checker | undefined, star: boolean): string {
  const name = squareName(sq, board.size);
  const E = CHECKERS.exercise;
  if (piece) return E.squarePiece(name, CHECKERS.side[piece.side], CHECKERS.piece[piece.kind]);
  return star ? E.squareStar(name) : name;
}

interface Overlay {
  size: number;
  selected: number | null;
  dots?: number[];
  marks?: Record<number, MarkTone>;
  stars?: number[];
  targets?: number[];
}

function SquareMarks({ sq, piece, overlay }: { sq: number; piece: boolean; overlay: Overlay }) {
  const star = overlay.stars?.includes(sq) ?? false;
  const mark = overlay.marks?.[sq];
  return (
    <>
      {star && <><span className="bfx-twinkle" /><StarGlyph className="ckr-star" /></>}
      {overlay.targets?.includes(sq) && <span className="ckr-target" />}
      {overlay.dots?.includes(sq) && (
        <span
          className={`ckr-dot ${piece || star ? "is-ring" : ""}`} data-testid={`dot-${sq}`}
          style={ripple(overlay.selected, sq, overlay.size)}
        />
      )}
      {mark && <Mark tone={mark} ring={piece} />}
    </>
  );
}

export function CheckersBoard({
  board, pieceKeys, selected = null, focus = null, hints, dots, marks, stars, targets, tints, arrows, bursts,
  tray = false, wobble = null, onSquare, draggable, onGrab, onDrop, disabled = false, className = "",
}: CheckersBoardProps) {
  const { size } = board;
  const placed: PlacedChecker[] = board.pieces.map((piece) => ({
    key: pieceKeys?.[piece.sq] ?? `${piece.side}${piece.kind}${piece.sq}`,
    piece,
  }));
  const { field, setDown } = useCheckerMotion(placed, size, wobble);
  const locked = disabled || !onSquare;
  const carry = !locked && Boolean(draggable?.length);
  const drag = usePieceDrag<number>({
    enabled: carry,
    target: "data-sq",
    accepts: (el) => el.hasAttribute("data-go") && Boolean(field.current?.contains(el)),
    onDrop: (from, el) => {
      setDown();
      onDrop?.(from, Number(el.getAttribute("data-sq")));
    },
  });

  const press = (event: React.PointerEvent<HTMLButtonElement>, sq: number) => {
    if (!carry || !draggable?.includes(sq)) return;
    const ghost = field.current?.querySelector<HTMLElement>(`[data-at="${sq}"]`) ?? null;
    if (drag.start(event, sq, ghost)) onGrab?.(sq);
  };
  const click = (sq: number) => {
    if (!drag.clickHandled(sq, "press")) onSquare?.(sq);
  };

  const overlay: Overlay = { size, selected, dots, marks, stars, targets };
  const squares = Array.from({ length: size * size }, (_, sq) => {
    if (!isDarkSquare(sq, size)) return <span key={sq} className="ckr-sq is-light" />;
    const piece = pieceAt(board, sq);
    const tint = tints?.[sq];
    const cls = [
      "ckr-sq is-dark",
      sq === selected ? "is-selected" : "",
      sq === focus ? "is-focus" : "",
      tint ? `tint-${tint}` : "",
    ].filter(Boolean).join(" ");
    return (
      <button
        key={sq} type="button" className={cls} disabled={locked} data-testid={`sq-${sq}`}
        data-sq={sq} data-go={dots?.includes(sq) ? "" : undefined}
        aria-label={squareLabel(board, sq, piece, stars?.includes(sq) ?? false)}
        aria-pressed={marks?.[sq] === "plain" || sq === selected ? true : undefined}
        onPointerDown={(event) => press(event, sq)} onClick={() => click(sq)}
      >
        <SquareMarks sq={sq} piece={Boolean(piece)} overlay={overlay} />
      </button>
    );
  });

  return (
    <div className={`ckr-board ${locked ? "is-locked" : ""} ${carry ? "is-carry" : ""} ${tray ? "has-tray" : ""} ${className}`} style={{ "--n": size } as CSSProperties}>
      <div className="ckr-field" ref={field}>
        <div className="ckr-grid">{squares}</div>
        {arrows && arrows.length > 0 && <BoardArrows arrows={arrows} size={size} />}
        {tray && <div className="ckr-tray" aria-hidden="true" />}
        <div className="bfx-layer" aria-hidden="true" />
        <div className="ckr-men" aria-hidden="true">
          {placed.map(({ key, piece }) => (
            <span
              key={key} data-piece={key} data-at={piece.sq} style={at(piece.sq, size)}
              className={`ckr-cell bfx-piece ${pieceClass(piece.sq, selected, focus, hints)}`}
            >
              <span className="bfx-shadow" />
              <span className="bfx-art ckr-man-art">
                <span className="bfx-body"><CheckerPiece kind={piece.kind} side={piece.side} fit /></span>
              </span>
            </span>
          ))}
          {bursts && <Bursts bursts={bursts} size={size} tray={tray} />}
        </div>
      </div>
    </div>
  );
}
