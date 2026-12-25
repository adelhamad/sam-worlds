import type { SignId, SpyCipherPayload } from "../../../../engine/mech/spy-cipher/code";
import { SPYCIPHER } from "../../../../strings/mech/spy-cipher";

/** How a coded token is called aloud: the sign's name, or the number / letter itself. */
export const codeName = (kind: SpyCipherPayload["kind"], token: string): string =>
  kind === "signs" ? SPYCIPHER.signs[token as SignId] : token;
