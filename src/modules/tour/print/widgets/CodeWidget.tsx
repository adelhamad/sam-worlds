// STUB — print-code: replaced by the widget work.
import type { CodePayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function CodeWidget({ payload }: WidgetProps<CodePayload>) {
  return <div data-testid="print-code">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function CodeTeach({ payload }: PrintTeachProps<CodePayload>) {
  return <div>{payload.explain}</div>;
}
