import type { TeachProps } from "../exercises/contract";

/** What a teach view gets: the shell's props plus the narrowed payload. */
export type PrintTeachProps<P> = TeachProps & { payload: P };
