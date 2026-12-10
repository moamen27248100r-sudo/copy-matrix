import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";

export const { fontFamily: CAIRO } = loadCairo("normal", {
  weights: ["700", "900"],
  subsets: ["arabic", "latin"],
});

/** Colour system designed for the warm beige paper background. */
export const COLORS = {
  ink: "#0F1B3D", // main text, outlines
  inkSoft: "rgba(15,27,61,0.65)", // secondary words
  inkFaint: "rgba(15,27,61,0.10)", // tracks, placeholders, grid
  blue: "#1E4FD8", // hero words, brand shapes
  blueSoft: "rgba(30,79,216,0.12)",
  green: "#16A34A", // profit only
  red: "#DC2626", // loss only
  card: "#FFFFFF",
  paperCenter: "#F2EDE4",
  paperEdge: "#E6DFD3",
  clipBg: "#000000",
} as const;

export type Tone = "blue" | "green" | "red" | "ink";
export const toneColor = (t: Tone) => COLORS[t];

/** Soft long shadow used by every card and shape (no glow anywhere). */
export const SHADOW = "0 20px 40px rgba(15,27,61,0.12)";
export const SHADOW_DEEP = "0 30px 60px rgba(15,27,61,0.22), 0 60px 120px rgba(15,27,61,0.16)";

/** One line width for every illustration. */
export const STROKE = 4;

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
/** Voiceover length in seconds (master timeline). */
export const VO_SECONDS = 78.524;

/** Safe area: nothing is ever placed outside it. */
export const SAFE = { left: 90, right: 990, top: 250, bottom: 1570 } as const;
export const SAFE_W = SAFE.right - SAFE.left;
