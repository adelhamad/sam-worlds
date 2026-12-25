// "Draw the outline, spin it into a chess piece" (spin).
import type { Question } from "../generators/types";
import { pick } from "../rng";
import { PRINT_TASKS as S } from "../../strings/print/tasks";
import { chance, grow, printQuestion, type PrintEnv, type Recipe } from "./env";
import { spinAnswer } from "./judge";
import { chessProfiles } from "./profiles";
import type { SpinPayload } from "./types";

function spinQuestion(rows: number[], maxR: number, flat: number, show: SpinPayload["show"]): Question {
  const words = show === "outline" ? S.spinOutline : S.spinPiece;
  const payload: SpinPayload = { tour: "print-spin", task: "spin", explain: words.explain, rows, maxR, start: rows.map(() => flat), show };
  return printQuestion(words, spinAnswer(rows), payload, `${maxR}:${rows.join("")}`);
}

function spinAttempt(env: PrintEnv): Question | null {
  const maxR = env.easier || env.level < 0.35 ? 3 : 4;
  const rows = pick(env.rng, chessProfiles(env.easier ? 4 : grow(env, 4, 7), maxR));
  // The flat column he starts from has to change in most rows.
  const flat = [2, 1, 3].find((r) => rows.filter((row) => row !== r).length >= Math.ceil(rows.length / 2) + 1);
  if (!flat) return null;
  // A long piece with only two widths is dull to draw.
  if (env.level > 0.4 && new Set(rows).size < 3) return null;
  return spinQuestion(rows, maxR, flat, !env.easier && env.level > 0.4 && chance(env, 0.8) ? "piece" : "outline");
}

export const SPIN_RECIPE: Recipe = {
  attempt: spinAttempt,
  floor: () => spinQuestion([3, 1, 1, 2], 3, 2, "outline"),
};
