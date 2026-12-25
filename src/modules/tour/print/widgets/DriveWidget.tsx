// STUB — print-drive: replaced by the widget work.
import type { DrivePayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function DriveWidget({ payload }: WidgetProps<DrivePayload>) {
  return <div data-testid="print-drive">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function DriveTeach({ payload }: PrintTeachProps<DrivePayload>) {
  return <div>{payload.explain}</div>;
}
