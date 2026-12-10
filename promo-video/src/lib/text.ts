import { SAFE_W } from "./theme";

const MARKS = /[ً-ٰٟ]/g;

/** Conservative width estimate for Cairo (bold) at a given font size. */
export const estimateWidth = (text: string, size: number) => {
  const plain = text.replace(MARKS, "");
  let units = 0;
  for (const ch of plain) {
    units += ch === " " ? 0.3 : /[0-9]/.test(ch) ? 0.62 : /[%×+−–]/.test(ch) ? 0.75 : 0.62;
  }
  return units * size;
};

/** Largest size <= wanted that fits inside maxWidth (auto-fit). */
export const fitSize = (text: string, wanted: number, maxWidth = SAFE_W, min = 56) => {
  const w = estimateWidth(text, wanted);
  if (w <= maxWidth) {
    return wanted;
  }
  return Math.max(min, Math.floor((wanted * maxWidth) / w));
};

export const isLatin = (text: string) => !/[؀-ۿ]/.test(text);
