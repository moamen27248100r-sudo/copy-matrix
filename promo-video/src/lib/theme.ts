import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadTajawal } from "@remotion/google-fonts/Tajawal";

export const { fontFamily: CAIRO } = loadCairo("normal", {
  weights: ["600", "800", "900"],
  subsets: ["arabic", "latin"],
});

export const { fontFamily: TAJAWAL } = loadTajawal("normal", {
  weights: ["500", "700", "800"],
  subsets: ["arabic", "latin"],
});

export const COLORS = {
  blue: "#1E5BFF",
  red: "#8B1E2D",
  white: "#FFFFFF",
  ink: "#15151A",
  beige: "#EDE6DA",
  blueCenter: "#2F6BFF",
  blueEdge: "#0B3FD9",
  dark: "#0E0E12",
  pillBorder: "#8FB0FF",
} as const;

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
/** Voiceover length in seconds (master timeline). */
export const VO_SECONDS = 78.524;

export type Bg = "A" | "B" | "C";

/** Default text color for a background. */
export const textOn = (bg: Bg) => (bg === "A" ? COLORS.ink : COLORS.white);
/** Hero (key word) color for a background: blue, except on the blue background. */
export const heroOn = (bg: Bg) => (bg === "B" ? COLORS.white : COLORS.blue);
