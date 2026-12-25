// STUB — print-support: replaced by the widget work.
import type { SupportPayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function SupportWidget({ payload }: WidgetProps<SupportPayload>) {
  return <div data-testid="print-support">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function SupportTeach({ payload }: PrintTeachProps<SupportPayload>) {
  return <div>{payload.explain}</div>;
}
