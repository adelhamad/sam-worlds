// STUB — print-path: replaced by the widget work.
import type { PathPayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function PathWidget({ payload }: WidgetProps<PathPayload>) {
  return <div data-testid="print-path">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function PathTeach({ payload }: PrintTeachProps<PathPayload>) {
  return <div>{payload.explain}</div>;
}
