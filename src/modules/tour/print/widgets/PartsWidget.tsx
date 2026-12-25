// STUB — print-parts: replaced by the widget work.
import type { PartsPayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function PartsWidget({ payload }: WidgetProps<PartsPayload>) {
  return <div data-testid="print-parts">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function PartsTeach({ payload }: PrintTeachProps<PartsPayload>) {
  return <div>{payload.explain}</div>;
}
