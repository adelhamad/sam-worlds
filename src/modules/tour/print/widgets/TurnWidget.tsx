// STUB — print-turn: replaced by the widget work.
import type { TurnPayload } from "../../../../engine/print/types";
import type { WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";

export function TurnWidget({ payload }: WidgetProps<TurnPayload>) {
  return <div data-testid="print-turn">{payload.tour}</div>;
}

/** The solved view inside the "Almost — look at this." sheet. */
export function TurnTeach({ payload }: PrintTeachProps<TurnPayload>) {
  return <div>{payload.explain}</div>;
}
