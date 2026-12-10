import type { NumSpec } from "../types";
import { countProgress } from "./anim";

export const formatNum = (n: NumSpec, value: number) => `${n.prefix ?? ""}${value}${n.suffix ?? ""}`;
export const finalNum = (n: NumSpec) => formatNum(n, n.to);

/** Current count-up string at a global frame. */
export const countText = (n: NumSpec, frame: number) => {
  // Small counts (1-10) start from 1; percentages start from 30% so a lonely "0" never shows.
  const from = n.from ?? (n.to <= 10 ? Math.min(1, n.to) : Math.round(n.to * 0.3));
  const p = countProgress(frame, n.at);
  return formatNum(n, Math.round(from + (n.to - from) * p));
};
