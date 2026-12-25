// "Be my driver!": every arrow tap moves Pogo at once and joins the child's own
// little program. A bump is only a bump: it does not go into the program.
import { useState } from "react";
import { stepFrom } from "../../../engine/code/judge";
import type { CodeGrid, Dir } from "../../../engine/code/types";
import { codeSound } from "./codeSound";
import type { PogoPose } from "./useRun";

/** The track is full: Pogo starts again from the beginning. */
const MAX = 10;

interface Drive {
  pose: PogoPose;
  program: Dir[];
  stars: number[];
  won: boolean;
}

export function useSteer(grid: CodeGrid, onWin: (program: Dir[]) => void): Drive & { tap: (dir: Dir) => void } {
  const begin = (hop: number): Drive => (
    { pose: { at: grid.start, dir: null, hop, bonk: false, mood: "idle" }, program: [], stars: grid.stars, won: false }
  );
  const [drive, setDrive] = useState<Drive>(() => begin(0));
  const tap = (dir: Dir) => {
    if (drive.won) return;
    const now = drive.program.length >= MAX ? begin(drive.pose.hop) : drive;
    const to = stepFrom(grid, now.pose.at, dir);
    const hop = now.pose.hop + 1;
    if (to === null) {
      codeSound.bonk();
      setDrive({ ...now, pose: { ...now.pose, dir, hop, bonk: true } });
      return;
    }
    const stars = now.stars.filter((sq) => sq !== to);
    const program = [...now.program, dir];
    const won = to === grid.goal && stars.length === 0;
    codeSound.step(program.length);
    if (stars.length < now.stars.length) codeSound.star(grid.stars.length - stars.length);
    setDrive({ pose: { at: to, dir, hop, bonk: false, mood: won ? "happy" : "idle" }, program, stars, won });
    if (won) onWin(program);
  };
  return { ...drive, tap };
}
