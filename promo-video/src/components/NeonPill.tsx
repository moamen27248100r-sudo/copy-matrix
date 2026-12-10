import React from "react";
import { useGlobalFrame } from "../lib/scene-context";
import { entrance } from "../lib/anim";
import { CAIRO, COLORS, FPS, WIDTH, HEIGHT } from "../lib/theme";

/** Rounded outlined pill, light-blue border with a blue outer glow. */
export const NeonPill: React.FC<{
  text: string;
  at: number;
  y: number;
  x?: number;
  size?: number;
}> = ({ text, at, x = 0, y, size = 66 }) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(at * FPS) + 1;
  if (local < 0) {
    return null;
  }
  const e = entrance(local);
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        left: WIDTH / 2 + x,
        top: HEIGHT / 2 + y,
        translate: `-50% ${-50 + (1 - e.opacity) * 40}%`,
        scale: e.scale,
        opacity: e.opacity,
        filter: e.blur > 0.2 ? `blur(${e.blur.toFixed(2)}px)` : undefined,
        padding: `${size * 0.32}px ${size * 0.8}px`,
        borderRadius: 999,
        border: `2px solid ${COLORS.pillBorder}`,
        boxShadow: `0 0 28px rgba(47,107,255,0.75), inset 0 0 18px rgba(47,107,255,0.35)`,
        fontFamily: CAIRO,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.2,
        color: COLORS.white,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};
