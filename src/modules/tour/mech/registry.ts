// Every mechanic's UI half, by id. One line per mechanic.
import type { ComponentType } from "react";
import type { MechBase, MechId } from "../../../engine/mech/types";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "./contract";
import { FossilMapDemo, FossilMapExercise, FossilMapTeach } from "./fossil-map/FossilMap";
import { FossilFindDemo, FossilFindExercise, FossilFindTeach } from "./fossil-find/FossilFind";
import { FossilBuildDemo, FossilBuildExercise, FossilBuildTeach } from "./fossil-build/FossilBuild";
import { FossilMeasureDemo, FossilMeasureExercise, FossilMeasureTeach } from "./fossil-measure/FossilMeasure";
import { FossilTracksDemo, FossilTracksExercise, FossilTracksTeach } from "./fossil-tracks/FossilTracks";
import { FossilBrushDemo, FossilBrushExercise, FossilBrushTeach } from "./fossil-brush/FossilBrush";
import { SpyCipherDemo, SpyCipherExercise, SpyCipherTeach } from "./spy-cipher/SpyCipher";
import { SpyRecallDemo, SpyRecallExercise, SpyRecallTeach } from "./spy-recall/SpyRecall";
import { SpyLaserDemo, SpyLaserExercise, SpyLaserTeach } from "./spy-laser/SpyLaser";
import { SpySuspectDemo, SpySuspectExercise, SpySuspectTeach } from "./spy-suspect/SpySuspect";
import { SpySafeDemo, SpySafeExercise, SpySafeTeach } from "./spy-safe/SpySafe";
import { SpySneakDemo, SpySneakExercise, SpySneakTeach } from "./spy-sneak/SpySneak";

export interface MechUi {
  Exercise: ComponentType<MechExerciseProps<MechBase>>;
  Teach: ComponentType<MechTeachProps<MechBase>>;
  Demo: ComponentType<MechDemoProps>;
}

// Each widget is typed by its own payload; the dispatcher only sees the shared shape.
export const MECH_UI = {
  "fossil-map": { Exercise: FossilMapExercise, Teach: FossilMapTeach, Demo: FossilMapDemo },
  "fossil-find": { Exercise: FossilFindExercise, Teach: FossilFindTeach, Demo: FossilFindDemo },
  "fossil-build": { Exercise: FossilBuildExercise, Teach: FossilBuildTeach, Demo: FossilBuildDemo },
  "fossil-measure": { Exercise: FossilMeasureExercise, Teach: FossilMeasureTeach, Demo: FossilMeasureDemo },
  "fossil-tracks": { Exercise: FossilTracksExercise, Teach: FossilTracksTeach, Demo: FossilTracksDemo },
  "fossil-brush": { Exercise: FossilBrushExercise, Teach: FossilBrushTeach, Demo: FossilBrushDemo },
  "spy-cipher": { Exercise: SpyCipherExercise, Teach: SpyCipherTeach, Demo: SpyCipherDemo },
  "spy-recall": { Exercise: SpyRecallExercise, Teach: SpyRecallTeach, Demo: SpyRecallDemo },
  "spy-laser": { Exercise: SpyLaserExercise, Teach: SpyLaserTeach, Demo: SpyLaserDemo },
  "spy-suspect": { Exercise: SpySuspectExercise, Teach: SpySuspectTeach, Demo: SpySuspectDemo },
  "spy-safe": { Exercise: SpySafeExercise, Teach: SpySafeTeach, Demo: SpySafeDemo },
  "spy-sneak": { Exercise: SpySneakExercise, Teach: SpySneakTeach, Demo: SpySneakDemo },
} as unknown as Record<MechId, MechUi>;
