import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";

export const { fontFamily: CAIRO } = loadCairo("normal", {
  weights: ["700", "800", "900"],
  subsets: ["arabic", "latin"],
});

export const COLORS = {
  white: "#FFFFFF",
  blue: "#2F7BFF",
  green: "#22C55E",
  red: "#EF4444",
  navyTop: "#0A1A3F",
  navyBottom: "#050B1E",
  glow: "#1E5BFF",
  glass: "#102552",
  glassBorder: "rgba(255,255,255,0.10)",
} as const;

export type Tone = "blue" | "green" | "red" | "white";
export const toneColor = (t: Tone) => COLORS[t];

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
/** Voiceover length in seconds (master timeline). */
export const VO_SECONDS = 78.524;

/** Safe area: nothing is ever placed outside it. */
export const SAFE = { left: 90, right: 990, top: 250, bottom: 1570 } as const;
export const SAFE_W = SAFE.right - SAFE.left;

export const glassStyle: React.CSSProperties = {
  background: COLORS.glass,
  border: `1px solid ${COLORS.glassBorder}`,
  boxShadow: "0 24px 48px rgba(0,0,0,0.35), 0 50px 90px rgba(0,0,0,0.25)",
};
