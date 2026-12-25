// What a stage may want to know beyond its props: has Pogo finished the line?
// (A stage with a voice of its own — the language shows — waits for that.)
import { createContext, useContext } from "react";

export const ShowTold = createContext(true);

/** True once Pogo has said the present beat's line. */
export function useShowTold(): boolean {
  return useContext(ShowTold);
}
