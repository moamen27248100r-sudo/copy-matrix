import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS, FPS, HEIGHT, WIDTH } from "../lib/theme";

const GRID = 80;

/** The one and only background: navy gradient, faint grid, two drifting soft glows. */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const g1x = WIDTH * 0.25 + Math.sin(t * 0.21) * 140;
  const g1y = HEIGHT * 0.3 + Math.cos(t * 0.17) * 180;
  const g2x = WIDTH * 0.78 + Math.cos(t * 0.19) * 150;
  const g2y = HEIGHT * 0.72 + Math.sin(t * 0.23) * 200;
  const glow = (x: number, y: number) => (
    <div
      style={{
        position: "absolute",
        left: x - 450,
        top: y - 450,
        width: 900,
        height: 900,
        borderRadius: "50%",
        background: COLORS.glow,
        opacity: 0.15,
        filter: "blur(200px)",
      }}
    />
  );
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${COLORS.navyTop} 0%, ${COLORS.navyBottom} 100%)`,
        overflow: "hidden",
      }}
    >
      {glow(g1x, g1y)}
      {glow(g2x, g2y)}
      <AbsoluteFill
        style={{
          backgroundImage:
            `linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),` +
            `linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)`,
          backgroundSize: `${GRID}px ${GRID}px`,
          backgroundPosition: "-1px -1px",
        }}
      />
    </AbsoluteFill>
  );
};
