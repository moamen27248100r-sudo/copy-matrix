import type { IconName } from "./components/Icons";
import type { Tone } from "./lib/theme";
import type { TransitionKind } from "./components/SceneShell";

/** A number that counts up from `from` (default 0) to `to` over 0.8 s starting at `at`. */
export type NumSpec = { to: number; from?: number; prefix?: string; suffix?: string; at: number };

/** One word (or number) of a phrase, shown exactly when spoken. */
export type Token = { text: string; at: number; hero?: boolean; num?: NumSpec };
export type Phrase = Token[];
/** Up to 2 phrases shown together; the next page replaces them (blur-out upward). */
export type Page = { at: number; phrases: Phrase[] };

export type Point = [number, number];

/* ---------- elements in screen coordinates ---------- */
export type CardItem = { kind: "card"; icon: IconName; x: number; y: number; size?: number; at: number; tone?: Tone };
export type TileItem = { kind: "tile"; x: number; y: number; w: number; h: number; at: number; tone?: Tone; text?: string; num?: NumSpec; size?: number };
export type LineItem = { kind: "line"; d: string; length: number; at: number; tone?: Tone; width?: number };
export type RatioItem = { kind: "ratio"; x: number; y: number; gap: number; size: number; at: number; marks: { win: boolean; at: number }[] };
export type PillItem = { kind: "pill"; x?: number; y: number; at: number; text: string; num?: NumSpec };
export type LineChartItem = { kind: "lineChart"; x: number; y: number; w: number; h: number; at: number; dur: number };
export type BarsItem = { kind: "bars"; x: number; y: number; w: number; h: number; at: number; values: number[] };
export type GaugeItem = { kind: "gauge"; cx: number; cy: number; r: number; pct: number; at: number };
export type PulseItem = { kind: "pulse"; from: Point; to: Point; at: number; dur: number; tone?: Tone };
export type ScanItem = { kind: "scan"; x: number; w: number; y1: number; y2: number; at: number; until: number };
export type StrikeItem = { kind: "strike"; x1: number; x2: number; y: number; at: number };
export type CounterItem = { kind: "counter"; x: number; y: number; at: number; wins: number[]; losses: number[] };
export type ArrowItem = { kind: "arrow"; x: number; y1: number; y2: number; at: number; until?: number };
export type SoundItem = { kind: "impact" | "riser"; at: number };

/* ---------- clip with camera + annotations (annotations in SOURCE pixels, 880x1920) ---------- */
export type ClipSource = { from: number; src: string; video?: { clipFrom: number } };
export type CameraKey = { at: number; cx: number; cy: number; z: number };
export type Note =
  | { kind: "box"; x: number; y: number; w: number; h: number; tone: Tone; at: number; until?: number }
  | { kind: "circle"; cx: number; cy: number; rx: number; ry: number; at: number; until?: number }
  | { kind: "badge"; x: number; y: number; win: boolean; at: number; until?: number }
  | { kind: "label"; x: number; y: number; tone: Tone; at: number; until?: number; text?: string; num?: NumSpec; size?: number }
  | { kind: "bracket"; x: number; y1: number; y2: number; tone: Tone; at: number; until?: number }
  | { kind: "path"; d: string; length: number; tone: Tone; at: number; until?: number };
export type ClipItem = {
  kind: "clip";
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  sources: ClipSource[];
  camera: CameraKey[];
  notes: Note[];
};

export type Item =
  | CardItem
  | TileItem
  | LineItem
  | RatioItem
  | PillItem
  | LineChartItem
  | BarsItem
  | GaugeItem
  | PulseItem
  | ScanItem
  | StrikeItem
  | CounterItem
  | ArrowItem
  | SoundItem
  | ClipItem;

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
