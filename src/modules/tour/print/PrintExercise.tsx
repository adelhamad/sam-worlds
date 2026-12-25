// Print Lab widgets — the dispatcher. The course dispatcher
// (exercises/TourExercise.tsx) renders these for every print-* payload, keyed
// by the question id. Every widget works with the CHECK button: it reports a
// draft through `onDraft` (null = not ready), made by engine/print/judge.ts.
import { printPayload } from "../../../engine/print/types";
import type { ExerciseProps, TeachProps } from "../exercises/contract";
import { AskTeach, AskWidget } from "./widgets/AskWidget";
import { CodeTeach, CodeWidget } from "./widgets/CodeWidget";
import { CubesTeach, CubesWidget } from "./widgets/CubesWidget";
import { DoctorTeach, DoctorWidget } from "./widgets/DoctorWidget";
import { DriveTeach, DriveWidget } from "./widgets/DriveWidget";
import { FixTeach, FixWidget } from "./widgets/FixWidget";
import { PartsTeach, PartsWidget } from "./widgets/PartsWidget";
import { PathTeach, PathWidget } from "./widgets/PathWidget";
import { SliceTeach, SliceWidget } from "./widgets/SliceWidget";
import { SpinTeach, SpinWidget } from "./widgets/SpinWidget";
import { StackTeach, StackWidget } from "./widgets/StackWidget";
import { SupportTeach, SupportWidget } from "./widgets/SupportWidget";
import { TurnTeach, TurnWidget } from "./widgets/TurnWidget";
import "./print.css";

export function PrintExercise(props: ExerciseProps) {
  const payload = printPayload(props.question);
  switch (payload?.tour) {
    case "print-parts": return <PartsWidget {...props} payload={payload} />;
    case "print-drive": return <DriveWidget {...props} payload={payload} />;
    case "print-path": return <PathWidget {...props} payload={payload} />;
    case "print-stack": return <StackWidget {...props} payload={payload} />;
    case "print-slice": return <SliceWidget {...props} payload={payload} />;
    case "print-support": return <SupportWidget {...props} payload={payload} />;
    case "print-turn": return <TurnWidget {...props} payload={payload} />;
    case "print-doctor": return <DoctorWidget {...props} payload={payload} />;
    case "print-cubes": return <CubesWidget {...props} payload={payload} />;
    case "print-spin": return <SpinWidget {...props} payload={payload} />;
    case "print-code": return <CodeWidget {...props} payload={payload} />;
    case "print-ask": return <AskWidget {...props} payload={payload} />;
    case "print-fix": return <FixWidget {...props} payload={payload} />;
    default: return null;
  }
}

export function PrintTeach(props: TeachProps) {
  const payload = printPayload(props.question);
  switch (payload?.tour) {
    case "print-parts": return <PartsTeach {...props} payload={payload} />;
    case "print-drive": return <DriveTeach {...props} payload={payload} />;
    case "print-path": return <PathTeach {...props} payload={payload} />;
    case "print-stack": return <StackTeach {...props} payload={payload} />;
    case "print-slice": return <SliceTeach {...props} payload={payload} />;
    case "print-support": return <SupportTeach {...props} payload={payload} />;
    case "print-turn": return <TurnTeach {...props} payload={payload} />;
    case "print-doctor": return <DoctorTeach {...props} payload={payload} />;
    case "print-cubes": return <CubesTeach {...props} payload={payload} />;
    case "print-spin": return <SpinTeach {...props} payload={payload} />;
    case "print-code": return <CodeTeach {...props} payload={payload} />;
    case "print-ask": return <AskTeach {...props} payload={payload} />;
    case "print-fix": return <FixTeach {...props} payload={payload} />;
    default: return null;
  }
}
