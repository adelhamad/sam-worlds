// STUB — print-cubes: replaced by the widget work.
import type { CubesPayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function CubesWidget({ payload }: WidgetProps<CubesPayload>) {
  return <div data-testid="print-cubes">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function CubesTeach({ payload }: PrintTeachProps<CubesPayload>) {
  return <div>{payload.explain}</div>;
}
