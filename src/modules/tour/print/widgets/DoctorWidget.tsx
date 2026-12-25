// STUB — print-doctor: replaced by the widget work.
import type { DoctorPayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function DoctorWidget({ payload }: WidgetProps<DoctorPayload>) {
  return <div data-testid="print-doctor">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function DoctorTeach({ payload }: PrintTeachProps<DoctorPayload>) {
  return <div>{payload.explain}</div>;
}
