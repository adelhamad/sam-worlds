// The one chess board every widget, teach card and demo draws on. Purely a
// view: it shows a Position plus overlays and reports taps and drops — rules
// and judging live in engine/chess. Each square is a real button; pieces sit in
// a layer above and SLIDE between squares (a knight hops in its L). A piece
// listed in `draggable` can also be picked up and carried like a real one.
// Motion and effects are shared with the checkers board: boardMotion.ts,
// boardFx.ts, boardFx.css.
import type { CSSProperties } from "react";
import { colOf, isLightSquare, pieceAt, rowOf, squareName } from "../../engine/chess/rules";
import type { Piece, Position } from "../../engine/chess/types";
import { CHESS } from "../../strings/chess";
import { BoardArrows } from "./BoardArrows";
import type { BoardArrow, BoardBurst, MarkTone, PieceKeys, SquareTint } from "./boardTypes";
import { ChessPiece } from "./ChessPiece";
import { CrossGlyph, CrownGlyph, StarGlyph, TickGlyph } from "./Glyphs";
import { usePieceMotion, type PlacedPiece } from "./pieceMotion";
import { usePieceDrag } from "./usePieceDrag";
import "./boardFx.css";
import "./chessBoard.css";

export interface ChessBoardProps {
  position: Position;
  /** Square → stable key, so a moved piece glides (see startKeys / moveKeys). */
  pieceKeys?: PieceKeys;
  /** Square of the picked-up piece (lifted, its square lit). */
  selected?: number | null;
  /** Square of the piece the question is about (glows, bobs gently). */
  focus?: number | null;
  /** Legal destinations: a dot on an empty square, a ring around a piece. */
  dots?: number[];
  /** Squares the child marked (or the solved view's verdicts), by tone. */
  marks?: Record<number, MarkTone>;
  /** Squares of pieces that gently bob: "you can pick me". */
  hints?: number[];
  /** Squares holding a star to collect. */
  stars?: number[];
  /** Squares of pieces to capture (pulsing ring). */
  targets?: number[];
  /** Colour washes: danger halo, line of fire, goal row, flash, last-move trail. */
  tints?: Record<number, SquareTint>;
  /** Numbered arrows (a solution). */
  arrows?: BoardArrow[];
  /** One-shot effects (capture puff, star sparkle, crowning). */
  bursts?: BoardBurst[];
  /** Square of a checkmated king: he topples over. */
  fallen?: number | null;
  /** Change `n` to give the piece on `sq` a tiny "not there" wobble. */
  wobble?: { sq: number; n: number } | null;
  /** Called with the tapped square. Without it the board is a picture. */
  onSquare?: (sq: number) => void;
  /** Squares whose piece can be picked up and carried (drag and drop). */
  draggable?: number[];
  /** A draggable piece was pressed: put it in hand, so `dots` shows where it may go. */
  onGrab?: (sq: number) => void;
  /** A carried piece was set down on `to` — only ever a square listed in `dots`. */
  onDrop?: (from: number, to: number) => void;
  /** Ignore taps (feedback showing, input locked). */
  disabled?: boolean;
  className?: string;
}

function at(sq: number, size: number): CSSProperties {
  return { "--c": colOf(sq, size), "--r": rowOf(sq, size) } as CSSProperties;
}

function Mark({ tone, ring }: { tone: MarkTone; ring: boolean }) {
  return (
    <span className={`cb-mark is-${tone} ${ring ? "is-ring" : ""}`}>
      {tone === "good" && !ring && <TickGlyph />}
      {(tone === "extra" || tone === "no") && !ring && <CrossGlyph />}
    </span>
  );
}

const RAYS = [0, 1, 2, 3, 4, 5, 6, 7];

/** Which way something falls or flies: toward the middle (1 = right, -1 = left). */
function inward(sq: number, size: number): number {
  return colOf(sq, size) < size / 2 ? 1 : -1;
}

function Burst({ burst, size }: { burst: BoardBurst; size: number }) {
  const style = { ...at(burst.sq, size), "--out": -inward(burst.sq, size) } as CSSProperties;
  return (
    <span className={`cb-cell bfx-burst is-${burst.kind}`} style={style}>
      {burst.kind === "crown" && <span className="bfx-beam" />}
      {burst.piece && (
        <span className="cb-knocked"><span><ChessPiece type={burst.piece.type} side={burst.piece.side} fit /></span></span>
      )}
      <span className="bfx-ring" />
      {RAYS.map((i) => <i key={i} style={{ "--a": `${i * 45}deg` } as CSSProperties} />)}
      {burst.kind === "crown" && <CrownGlyph className="bfx-crown" />}
    </span>
  );
}

interface Looks {
  selected: number | null;
  focus: number | null;
  hints?: number[];
  tints?: Record<number, SquareTint>;
  fallen: number | null;
}

/** The piece's state as classes; `bfx-calm` pieces may fidget now and then. */
function pieceClass({ sq, type }: Piece, looks: Looks): string {
  if (sq === looks.fallen) return "is-fallen";
  const check = type === "K" && looks.tints?.[sq] === "danger" ? "is-check" : "";
  if (sq === looks.selected) return `is-selected ${check}`;
  if (sq === looks.focus) return `is-focus ${check}`;
  if (looks.hints?.includes(sq)) return `is-hint ${check}`;
  return check || "bfx-calm";
}

function BoardPiece({ id, piece, size, looks }: { id: string; piece: Piece; size: number; looks: Looks }) {
  const state = pieceClass(piece, looks);
  return (
    <span
      data-piece={id} data-at={piece.sq} className={`cb-cell bfx-piece ${state}`}
      style={{ ...at(piece.sq, size), "--in": inward(piece.sq, size) } as CSSProperties}
    >
      {state.includes("is-check") && <span className="cb-alarm" />}
      <span className="bfx-shadow" />
      <span className="bfx-art cb-piece-art">
        <span className="bfx-body"><ChessPiece type={piece.type} side={piece.side} fit /></span>
      </span>
      {state === "is-fallen" && <CrownGlyph className="cb-loose-crown" />}
    </span>
  );
}

/** Dots pop up one after the other, away from the piece in hand. */
function ripple(from: number | null, sq: number, size: number): CSSProperties | undefined {
  if (from === null) return undefined;
  const far = Math.max(Math.abs(colOf(sq, size) - colOf(from, size)), Math.abs(rowOf(sq, size) - rowOf(from, size)));
  return { "--far": far } as CSSProperties;
}

function squareLabel(position: Position, sq: number, piece: Piece | undefined, star: boolean): string {
  const name = squareName(sq, position.size);
  if (piece) return CHESS.exercise.squarePiece(name, CHESS.exercise.side[piece.side], CHESS.piece[piece.type]);
  return star ? CHESS.exercise.squareStar(name) : name;
}

export function ChessBoard({
  position, pieceKeys, selected = null, focus = null, hints, dots, marks, stars, targets, tints, arrows, bursts,
  fallen = null, wobble = null, onSquare, draggable, onGrab, onDrop, disabled = false, className = "",
}: ChessBoardProps) {
  const { size } = position;
  const placed: PlacedPiece[] = position.pieces.map((piece) => ({
    key: pieceKeys?.[piece.sq] ?? `${piece.side}${piece.type}${piece.sq}`,
    piece,
  }));
  const { field, setDown } = usePieceMotion(placed, size, wobble);
  const locked = disabled || !onSquare;
  const carry = !locked && Boolean(draggable?.length);
  const drag = usePieceDrag<number>({
    enabled: carry,
    target: "data-sq",
    // a square of THIS board that the piece in hand may go to
    accepts: (el) => el.hasAttribute("data-go") && Boolean(field.current?.contains(el)),
    onDrop: (from, el) => {
      setDown(); // a squash on arrival instead of the slide / hop
      onDrop?.(from, Number(el.getAttribute("data-sq")));
    },
  });

  const press = (event: React.PointerEvent<HTMLButtonElement>, sq: number) => {
    if (!carry || !draggable?.includes(sq)) return;
    const ghost = field.current?.querySelector<HTMLElement>(`[data-at="${sq}"]`) ?? null;
    if (drag.start(event, sq, ghost)) onGrab?.(sq);
  };
  const click = (sq: number) => {
    // The press on a draggable piece already picked it up (onGrab).
    if (!drag.clickHandled(sq, "press")) onSquare?.(sq);
  };

  const squares = Array.from({ length: size * size }, (_, sq) => {
    const piece = pieceAt(position, sq);
    const tint = tints?.[sq];
    const mark = marks?.[sq];
    const star = stars?.includes(sq) ?? false;
    const cls = [
      "cb-sq",
      isLightSquare(sq, size) ? "is-light" : "is-dark",
      sq === selected ? "is-selected" : "",
      sq === focus ? "is-focus" : "",
      tint ? `tint-${tint}` : "",
    ].filter(Boolean).join(" ");
    return (
      <button
        key={sq} type="button" className={cls} disabled={locked} data-testid={`sq-${sq}`}
        data-sq={sq} data-go={dots?.includes(sq) ? "" : undefined}
        aria-label={squareLabel(position, sq, piece, star)}
        aria-pressed={mark === "plain" || sq === selected ? true : undefined}
        onPointerDown={(event) => press(event, sq)} onClick={() => click(sq)}
      >
        {star && <><span className="bfx-twinkle" /><StarGlyph className="cb-star" /></>}
        {targets?.includes(sq) && <span className="cb-target" />}
        {dots?.includes(sq) && <span className={`cb-dot ${piece || star ? "is-ring" : ""}`} style={ripple(selected, sq, size)} data-testid={`dot-${sq}`} />}
        {mark && <Mark tone={mark} ring={Boolean(piece)} />}
      </button>
    );
  });

  return (
    <div className={`cb ${locked ? "is-locked" : ""} ${carry ? "is-carry" : ""} ${className}`} style={{ "--n": size } as CSSProperties}>
      <div className="cb-field" ref={field}>
        <div className="cb-grid">{squares}</div>
        {arrows && arrows.length > 0 && <BoardArrows arrows={arrows} size={size} />}
        <div className="bfx-layer" aria-hidden="true" />
        <div className="cb-pieces" aria-hidden="true">
          {placed.map(({ key, piece }) => (
            <BoardPiece key={key} id={key} piece={piece} size={size} looks={{ selected, focus, hints, tints, fallen }} />
          ))}
          {bursts?.map((burst) => <Burst key={burst.id} burst={burst} size={size} />)}
        </div>
      </div>
    </div>
  );
}
