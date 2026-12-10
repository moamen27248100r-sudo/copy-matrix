import React from "react";
import { interpolate } from "remotion";
import { useGlobalFrame } from "../lib/scene-context";
import { smoothSpring } from "../lib/anim";
import { COLORS, FPS, HEIGHT, WIDTH } from "../lib/theme";

/** Thin glowing line that draws itself (stroke-dashoffset, 0.6 s spring). Screen coordinates. */
export const LineDraw: React.FC<{ d: string; at: number; length: number; color?: string; width?: number }> = ({
  d,
  at,
  length,
  color = COLORS.blue,
  width = 3,
}) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(at * FPS);
  if (local < 0) {
    return null;
  }
  const p = smoothSpring(local, Math.round(0.6 * FPS));
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={length}
        strokeDashoffset={interpolate(p, [0, 1], [length, 0])}
        style={{ filter: `drop-shadow(0 0 8px ${color})` }}
      />
    </svg>
  );
};
