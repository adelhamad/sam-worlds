// Stages of the shows, by intro key.
import type { ComponentType } from "react";
import type { PrintIntroKey } from "../../../../../engine/print/types";
import type { ShowStageProps } from "../../../show/types";
import { AxesStage } from "./axes";
import { DoctorStage } from "./doctor";
import { GravityStage } from "./gravity";
import { HeatStage } from "./heat";
import { LayersStage } from "./layers";
import { LineStage } from "./line";
import { MachineStage } from "./machine";
import { PostsStage } from "./posts";
import { SafetyStage } from "./safety";
import { SlicerStage } from "./slicer";
import { StickStage } from "./stick";
import { ThinStage } from "./thin";
import { TumbleStage } from "./tumble";

export const EARLY_STAGES: Partial<Record<PrintIntroKey, ComponentType<ShowStageProps>>> = {
  machine: MachineStage,
  axes: AxesStage,
  line: LineStage,
  safety: SafetyStage,
  layers: LayersStage,
  slicer: SlicerStage,
  thin: ThinStage,
  gravity: GravityStage,
  tumble: TumbleStage,
  posts: PostsStage,
  doctor: DoctorStage,
  stick: StickStage,
  heat: HeatStage,
};
