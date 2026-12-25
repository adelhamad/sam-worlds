// The opening shows of Print Lab. The words and the asks are data
// (content/print/shows.ts); each show has one stage component that acts every
// beat out. Units 1–4 are in ./early, units 5–9 in ./late.
import type { ComponentType } from "react";
import { PRINT_SHOWS } from "../../../../content/print/shows";
import type { PrintIntroKey } from "../../../../engine/print/types";
import { ShowPlayer } from "../../show/ShowPlayer";
import type { OpeningProps, ShowStageProps } from "../../show/types";
import { EARLY_STAGES } from "./early";
import { LATE_STAGES } from "./late";

const STAGES: Partial<Record<PrintIntroKey, ComponentType<ShowStageProps>>> = { ...EARLY_STAGES, ...LATE_STAGES };

export function PrintShow({ intro, ...rest }: OpeningProps & { intro: PrintIntroKey }) {
  const script = PRINT_SHOWS[intro];
  const Stage = STAGES[intro];
  return (
    <ShowPlayer
      title={script.title} beats={script.beats} testId={`print-show-${intro}`} {...rest}
      stage={(props) => (Stage ? <Stage {...props} /> : null)}
    />
  );
}
