import type React from "react";
import type { TransitionKind } from "./components/SceneShell";

/** A number that counts up from `from` (default 0) to `to` over 0.8 s starting at `at`. */
export type NumSpec = { to: number; from?: number; prefix?: string; suffix?: string; at: number };

/** One word (or number) of a phrase, shown exactly when spoken. */
export type Token = { text: string; at: number; hero?: boolean; num?: NumSpec };
export type Phrase = Token[];
/** Up to 2 phrases shown together; the next page replaces them (blur-out upward). */
export type Page = { at: number; phrases: Phrase[] };

export type SfxName = "whoosh" | "pop" | "tick" | "impact" | "click" | "riser";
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

/** Rounded pill with a counting number (screen coordinates). */
export type PillItem = { kind: "pill"; y: number; at: number; text: string; num?: NumSpec };

/* ---------- clip with a real camera (all positions in SOURCE pixels, 880x1920) ---------- */
export type ClipSource = { from: number; src: string; video?: { clipFrom: number } };
/** Resting camera. z is relative to "fit width" (1 = the clip fills the frame width). */
export type CameraKey = { at: number; cx: number; cy: number; z: number };
/**
 * Zoom focus: ease in over 0.6 s at `at`, hold (optionally pan to `to`), ease out over 0.6 s at `until`.
 * `pulses`: times at which the target does a tiny 1 -> 1.08 -> 1 pulse (with a click).
 */
export type Focus = {
  at: number;
  until: number;
  cx: number;
  cy: number;
  z?: number;
  to?: { at: number; dur: number; cx: number; cy: number };
  pulses?: number[];
};
/** Small white circle with a green check / red X that pops next to a row. */
export type Badge = { x: number; y: number; win: boolean; at: number };
export type ClipItem = {
  kind: "clip";
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  sources: ClipSource[];
  base: CameraKey[];
  focus: Focus[];
  badges: Badge[];
};

export type SoundItem = { kind: "impact" | "riser"; at: number };

export type Item = IlloItem | PillItem | ClipItem | SoundItem;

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
