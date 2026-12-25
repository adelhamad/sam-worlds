// STUB — print-slice: replaced by the widget work.
import type { SlicePayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function SliceWidget({ payload }: WidgetProps<SlicePayload>) {
  return <div data-testid="print-slice">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function SliceTeach({ payload }: PrintTeachProps<SlicePayload>) {
  return <div>{payload.explain}</div>;
}
