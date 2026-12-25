// STUB — print-stack: replaced by the widget work.
import type { StackPayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function StackWidget({ payload }: WidgetProps<StackPayload>) {
  return <div data-testid="print-stack">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function StackTeach({ payload }: PrintTeachProps<StackPayload>) {
  return <div>{payload.explain}</div>;
}
