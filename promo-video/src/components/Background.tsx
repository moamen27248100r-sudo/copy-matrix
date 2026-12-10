import React from "react";
import { AbsoluteFill } from "remotion";
import { Bg, COLORS } from "../lib/theme";

/** The only three allowed backgrounds. */
export const Background: React.FC<{ bg: Bg }> = ({ bg }) => {
  if (bg === "A") {
    return (
      <AbsoluteFill style={{ backgroundColor: COLORS.beige }}>
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 75% 65% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.08) 100%)",
          }}
        />
      </AbsoluteFill>
    );
  }
  if (bg === "B") {
    return (
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, ${COLORS.blueCenter} 0%, ${COLORS.blueEdge} 85%)`,
        }}
      />
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.dark }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 46%, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 55%)",
        }}
      />
    </AbsoluteFill>
  );
};
