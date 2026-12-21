// The one checkers board every widget, teach card and demo draws on. Purely a
// view: it shows a Board plus overlays and reports taps and drops — rules and
// judging live in engine/checkers. Each DARK square is a real button (the
// light ones are never used in checkers, so they are plain tiles); checkers sit
// in a layer above and SLIDE between squares, hopping when they jump. A checker
// listed in `draggable` can also be picked up and carried like a real one.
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

function Burst({ burst, size }: { burst: BoardBurst; size: number }) {
  return (
    <span className={`ckr-burst ckr-burst-${burst.kind}`} style={at(burst.sq, size)}>
      {burst.piece && <span className="ckr-burst-ghost"><CheckerPiece kind={burst.piece.kind} side={burst.piece.side} fit /></span>}
      <span className="ckr-burst-ring" />
      {RAYS.map((i) => <i key={i} style={{ "--a": `${i * 45}deg` } as CSSProperties} />)}
    </span>
  );
}

function pieceClass(sq: number, selected: number | null, focus: number | null, hints: number[] | undefined): string {
  if (sq === selected) return "ckr-man is-selected";
  if (sq === focus) return "ckr-man is-focus";
  return hints?.includes(sq) ? "ckr-man is-hint" : "ckr-man";
}

function squareLabel(board: Board, sq: number, piece: Checker | undefined, star: boolean): string {
  const name = squareName(sq, board.size);
  const E = CHECKERS.exercise;
  if (piece) return E.squarePiece(name, CHECKERS.side[piece.side], CHECKERS.piece[piece.kind]);
  return star ? E.squareStar(name) : name;
}

interface Overlay {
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
      {star && <StarGlyph className="ckr-star" />}
      {overlay.targets?.includes(sq) && <span className="ckr-target" />}
      {overlay.dots?.includes(sq) && <span className={`ckr-dot ${piece || star ? "is-ring" : ""}`} data-testid={`dot-${sq}`} />}
      {mark && <Mark tone={mark} ring={piece} />}
    </>
  );
}

export function CheckersBoard({
  board, pieceKeys, selected = null, focus = null, hints, dots, marks, stars, targets, tints, arrows, bursts,
  wobble = null, onSquare, draggable, onGrab, onDrop, disabled = false, className = "",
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

  const overlay: Overlay = { dots, marks, stars, targets };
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
    <div className={`ckr-board ${locked ? "is-locked" : ""} ${carry ? "is-carry" : ""} ${className}`} style={{ "--n": size } as CSSProperties}>
      <div className="ckr-field" ref={field}>
        <div className="ckr-grid">{squares}</div>
        {arrows && arrows.length > 0 && <BoardArrows arrows={arrows} size={size} />}
        <div className="ckr-men" aria-hidden="true">
          {placed.map(({ key, piece }) => (
            <span key={key} data-piece={key} data-at={piece.sq} style={at(piece.sq, size)} className={pieceClass(piece.sq, selected, focus, hints)}>
              <span className="ckr-man-art"><CheckerPiece kind={piece.kind} side={piece.side} fit /></span>
            </span>
          ))}
          {bursts?.map((burst) => <Burst key={burst.id} burst={burst} size={size} />)}
        </div>
      </div>
    </div>
  );
}
