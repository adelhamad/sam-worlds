// STUB — the opening shows of Print Lab: replaced by the show work.
import type { PrintIntroKey } from "../../../../engine/print/types";
import type { OpeningProps } from "../../show/types";

export function PrintShow({ intro, onEnd }: OpeningProps & { intro: PrintIntroKey }) {
  return <button type="button" className="tbtn tbtn-go" onClick={() => onEnd("seen")}>{intro}</button>;
}
