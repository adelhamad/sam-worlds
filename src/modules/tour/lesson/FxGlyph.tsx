import type { ConfettiShape } from "../../../ui/tour/Confetti";

/** One themed piece as a still drawing, sized by the text around it. */
export function FxGlyph({ shapes, i }: { shapes: readonly ConfettiShape[]; i: number }) {
  const shape = shapes[i % shapes.length];
  return (
    <svg className="lfx-glyph" viewBox="-1 -1 26 26" width="1em" height="1em">
      <path d={shape.d} fill={shape.colors[i % shape.colors.length]} stroke="#16123a" strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}
