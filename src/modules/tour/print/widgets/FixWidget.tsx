// STUB — print-fix: replaced by the widget work.
import type { FixPayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function FixWidget({ payload }: WidgetProps<FixPayload>) {
  return <div data-testid="print-fix">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function FixTeach({ payload }: PrintTeachProps<FixPayload>) {
  return <div>{payload.explain}</div>;
}
