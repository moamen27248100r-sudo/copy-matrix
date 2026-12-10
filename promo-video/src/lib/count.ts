import type { NumSpec } from "../types";
import { countProgress } from "./anim";

export const formatNum = (n: NumSpec, value: number) => `${n.prefix ?? ""}${value}${n.suffix ?? ""}`;
export const finalNum = (n: NumSpec) => formatNum(n, n.to);

/** Current count-up string at a global frame. */
export const countText = (n: NumSpec, frame: number) => {
  const from = n.from ?? 0;
  const p = countProgress(frame, n.at);
  return formatNum(n, Math.round(from + (n.to - from) * p));
};
