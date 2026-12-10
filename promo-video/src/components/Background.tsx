import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS, FPS, HEIGHT, WIDTH } from "../lib/theme";

/** Static paper grain (SVG fractal noise), one full-frame image: never tiled or repeated. */
const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='1920'>
     <filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/>
       <feColorMatrix values='0 0 0 0 0.06  0 0 0 0 0.1  0 0 0 0 0.24  0 0 0 1 0'/></filter>
     <rect width='1080' height='1920' filter='url(#n)'/>
   </svg>`,
)}")`;

/**
 * The one and only background: warm beige paper (soft vignette), subtle grain,
 * one warm light slowly drifting. Identical in every frame except the drift.
 */
export const Background: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const lx = WIDTH * 0.5 + Math.sin(t * 0.18) * 260;
  const ly = HEIGHT * 0.42 + Math.cos(t * 0.13) * 340;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 85% 70% at 50% 48%, ${COLORS.paperCenter} 0%, ${COLORS.paperCenter} 45%, ${COLORS.paperEdge} 100%)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: lx - 520,
          top: ly - 520,
          width: 1040,
          height: 1040,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,247,232,0.75) 0%, rgba(255,247,232,0) 70%)",
        }}
      />
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundSize: "100% 100%", backgroundRepeat: "no-repeat", opacity: 0.025 }} />
    </AbsoluteFill>
  );
};
