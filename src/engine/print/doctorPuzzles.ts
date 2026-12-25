// "Print doctor": a sick print and a small panel of knobs. Exactly one knob is
// off. A knob that an experienced printer person could ALSO blame for the fault
// never shares the panel (RIVALS), so there is one defensible cure.
import type { Question } from "../generators/types";
import { pick, shuffle } from "../rng";
import { PRINT_TASKS as S } from "../../strings/print/tasks";
import { grow, printQuestion, type PrintEnv, type Recipe } from "./env";
import { doctorAnswer, FAULT_KNOB, KNOB_LEVELS } from "./judge";
import type { DoctorPayload, FaultId, KnobId } from "./types";

type Patient = DoctorPayload["patient"];

/** Knobs that can play a part in the fault besides the real cause. */
export const RIVALS: Record<FaultId, KnobId[]> = {
  strings: ["speed"], // slow travel oozes more
  splits: ["speed", "bed"], // racing or a cold start also weakens layers
  curl: ["gap", "speed"], // anything that weakens the first layer's grip
  loose: ["bed", "speed", "heat"], // the usual suspects for a first layer that lets go
  squashed: ["bed"], // a bed that is too hot flattens the first layers, too
  ripples: ["fill"], // the grid inside can show through as a pattern
  droop: ["heat", "speed"], // cooler and slower helps an overhang a little
  sunken: ["support", "heat"], // "something must hold the top up"
};

/** Models on which the fault can really happen (hairs need two towers, corners need corners…). */
export const PATIENTS: Record<FaultId, Patient[]> = {
  strings: ["tower", "arch", "rook", "boat"],
  splits: ["tower", "box", "rook", "arch"],
  curl: ["box", "star", "boat", "tower"],
  loose: ["box", "star", "tower", "rook", "boat"],
  squashed: ["box", "star", "tower", "rook", "boat"],
  ripples: ["tower", "box", "rook", "boat"],
  droop: ["arch", "boat"],
  sunken: ["box", "tower", "star"],
};

const KNOBS = Object.keys(KNOB_LEVELS) as KnobId[];
/** One fault per knob: no "too much or too little?" yet. */
const FIRST: FaultId[] = ["droop", "strings", "curl", "loose", "ripples", "sunken"];
const ALL = Object.keys(FAULT_KNOB) as FaultId[];

function doctorQuestion(env: PrintEnv, fault: FaultId, others: number): Question {
  const { knob, bad } = FAULT_KNOB[fault];
  const calm = shuffle(env.rng, KNOBS.filter((id) => id !== knob && !RIVALS[fault].includes(id))).slice(0, others);
  const knobs = shuffle(env.rng, [knob, ...calm]).map((id) => ({ id, level: id === knob ? bad : KNOB_LEVELS[id].ok }));
  const patient = pick(env.rng, PATIENTS[fault]);
  const words = S.doctor[fault];
  const payload: DoctorPayload = { tour: "print-doctor", task: "doctor", explain: words.explain, guessable: true, fault, patient, knobs };
  return printQuestion(words, doctorAnswer(knob, KNOB_LEVELS[knob].ok), payload, `${fault}:${patient}:${[...calm].sort().join(",")}`);
}

export const DOCTOR_RECIPE: Recipe = {
  attempt: (env) => doctorQuestion(env, pick(env.rng, env.easier || env.level < 0.25 ? FIRST : ALL), env.easier ? 1 : grow(env, 1, 3)),
  floor: (env) => doctorQuestion(env, "droop", 1),
};
