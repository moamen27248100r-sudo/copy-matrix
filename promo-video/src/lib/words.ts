import data from "../data/words.json";

type Word = { text: string; start: number; end: number };
type Segment = { start: number; end: number; text: string; words: Word[] };

const segments = data as Segment[];

/** Start time (seconds) of word `i` in voice segment `seg`. */
export const w = (seg: number, i: number): number => {
  const word = segments[seg]?.words[i];
  if (!word) {
    throw new Error(`No word ${i} in segment ${seg}`);
  }
  return word.start;
};

export const segEnd = (seg: number): number => segments[seg].end;
