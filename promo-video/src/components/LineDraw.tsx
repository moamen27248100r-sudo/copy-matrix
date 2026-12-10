import React from "react";
import { interpolate } from "remotion";
import { useGlobalFrame } from "../lib/scene-context";
import { smoothSpring } from "../lib/anim";
import { FPS, WIDTH, HEIGHT, COLORS } from "../lib/theme";

/** Thin blue line drawn with stroke-dashoffset (0.6s, spring). Coordinates are frame pixels. */
export const LineDraw: React.FC<{
  d: string;
  at: number;
  length: number;
  width?: number;
  color?: string;
  glow?: boolean;
}> = ({ d, at, length, width = 3, color = COLORS.blue, glow = false }) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(at * FPS);
  if (local < 0) {
    return null;
  }
  const p = smoothSpring(local, Math.round(0.6 * FPS));
  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={length}
        strokeDashoffset={interpolate(p, [0, 1], [length, 0])}
        style={glow ? { filter: `drop-shadow(0 0 10px ${color})` } : undefined}
      />
    </svg>
  );
};
