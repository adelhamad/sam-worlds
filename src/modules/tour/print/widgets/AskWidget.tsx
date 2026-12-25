// STUB — print-ask: replaced by the widget work.
import type { AskPayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function AskWidget({ payload }: WidgetProps<AskPayload>) {
  return <div data-testid="print-ask">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function AskTeach({ payload }: PrintTeachProps<AskPayload>) {
  return <div>{payload.explain}</div>;
}
