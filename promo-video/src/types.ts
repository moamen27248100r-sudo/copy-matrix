import type React from "react";
import type { TransitionKind } from "./components/SceneShell";

/** A number that counts up from `from` (default 0) to `to` over 0.8 s starting at `at`. */
export type NumSpec = { to: number; from?: number; prefix?: string; suffix?: string; at: number; sfx?: SfxName };

/** One word (or number) of a phrase, shown exactly when spoken. */
/** hero = key word (charcoal 900); accent = the one key word in muted navy-blue; num = counting number (accent). */
export type Token = { text: string; at: number; hero?: boolean; accent?: boolean; num?: NumSpec };
export type Phrase = Token[];
/** Up to 2 phrases shown together; the next page replaces them (blur-out upward). */
export type Page = { at: number; phrases: Phrase[] };

export type SfxName =
  | "whoosh_1" | "whoosh_2" | "whoosh_3" | "swipe" | "swoosh_fast"
  | "pop_1" | "pop_2" | "click" | "ding" | "cash" | "notification" | "camera" | "typing"
  | "riser" | "impact";
/** [sound, time (s), volume multiplier] */
export type Cue = [SfxName, number, number?];

/** A custom animated illustration (screen coordinates), with the sounds it makes. */
export type IlloItem = {
  kind: "illo";
  name: string;
  C: React.FC;
  cues: Cue[];
  nums?: NumSpec[];
};

/* ---------- clip played inside a phone (positions in SOURCE pixels, 880x1920) ---------- */
export type ClipSource = { from: number; src: string; video?: { clipFrom: number } };
/**
 * Camera zoom into the phone: ease in over 0.6 s at `at` (scale z, max 2.5), hold (optionally pan to `to`),
 * ease out over 0.6 s at `until`. `pulses`: tiny 1 -> 1.08 -> 1 pulses on the target.
 */
export type Focus = {
  at: number;
  until: number;
  cx: number;
  cy: number;
  z?: number;
  to?: { at: number; dur: number; cx: number; cy: number };
  /** Moments the number in focus is spoken (a sound plays; the camera stays still and sharp). */
  pulses?: number[];
  /** Sound for those moments (default: ding). */
  cue?: SfxName;
};
/** Small white circle with a green check / red X, drawn on the screen next to a row. */
export type Badge = { x: number; y: number; win: boolean; at: number };
/** After the marks: the phone shrinks a little (about its top) and a wins / losses counter appears under it. */
export type Tally = { at: number; wins: number };
export type ClipItem = {
  kind: "clip";
  at: number;
  sources: ClipSource[];
  focus: Focus[];
  badges: Badge[];
  tally?: Tally;
};

export type SoundItem = { kind: "impact" | "riser"; at: number };

export type Item = IlloItem | ClipItem | SoundItem;

export type SceneDef = {
  name: string;
  /** Cut-in (s). */
  start: number;
  enter: TransitionKind;
  /** Vertical band for the phrases. */
  region: { top: number; bottom: number };
  small: number;
  hero: number;
  pages: Page[];
  items: Item[];
};
