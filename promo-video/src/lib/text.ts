import { SAFE_W } from "./theme";

const MARKS = /[ً-ٰٟ]/g;

/** Conservative width estimate for Cairo at a given size (900 is wider than 700). */
export const estimateWidth = (text: string, size: number, weight: 700 | 900 = 900) => {
  const plain = text.replace(MARKS, "");
  const k = weight === 900 ? 1.08 : 1;
  let units = 0;
  for (const ch of plain) {
    units += ch === " " ? 0.3 : /[0-9]/.test(ch) ? 0.62 : /[%×+−–]/.test(ch) ? 0.78 : 0.66;
  }
  return units * size * k;
};

/** Largest size <= wanted that fits inside maxWidth (auto-fit). */
export const fitSize = (text: string, wanted: number, maxWidth = SAFE_W, min = 56, weight: 700 | 900 = 900) => {
  const w = estimateWidth(text, wanted, weight);
  if (w <= maxWidth) {
    return wanted;
  }
  return Math.max(min, Math.floor((wanted * maxWidth) / w));
};

export const isLatin = (text: string) => !/[؀-ۿ]/.test(text);
