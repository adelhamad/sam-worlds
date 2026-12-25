// Stages of the shows, by intro key.
import type { ComponentType } from "react";
import type { PrintIntroKey } from "../../../../../engine/print/types";
import type { ShowStageProps } from "../../../show/types";

export const EARLY_STAGES: Partial<Record<PrintIntroKey, ComponentType<ShowStageProps>>> = {};
