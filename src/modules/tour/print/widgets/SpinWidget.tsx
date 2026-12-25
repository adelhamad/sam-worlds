// STUB — print-spin: replaced by the widget work.
import type { SpinPayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function SpinWidget({ payload }: WidgetProps<SpinPayload>) {
  return <div data-testid="print-spin">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function SpinTeach({ payload }: PrintTeachProps<SpinPayload>) {
  return <div>{payload.explain}</div>;
}
