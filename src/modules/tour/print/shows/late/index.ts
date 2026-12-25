// Stages of the shows, by intro key.
import type { ComponentType } from "react";
import type { PrintIntroKey } from "../../../../../engine/print/types";
import type { ShowStageProps } from "../../../show/types";
import { AiFilm } from "./AiFilm";
import { CheckFilm } from "./CheckFilm";
import { CodeFilm } from "./CodeFilm";
import { Cubes } from "./Cubes";
import { ExactFilm } from "./ExactFilm";
import { Fit } from "./Fit";
import { Journey } from "./Journey";
import { Numbers } from "./Numbers";
import { Profile } from "./Profile";
import { Real } from "./Real";
import { Ruler } from "./Ruler";
import { Shadows } from "./Shadows";
import { SpinFilm } from "./Spin";

export const LATE_STAGES: Partial<Record<PrintIntroKey, ComponentType<ShowStageProps>>> = {
  cubes: Cubes, shadows: Shadows, ruler: Ruler,
  spin: SpinFilm, profile: Profile,
  code: CodeFilm, numbers: Numbers,
  ai: AiFilm, exact: ExactFilm, check: CheckFilm,
  journey: Journey, fit: Fit, real: Real,
};
