import React from "react";
import { useGlobalFrame } from "../lib/scene-context";
import { popSpring, velocityBlur, clamp } from "../lib/anim";
import { interpolate } from "remotion";
import { FPS, WIDTH, HEIGHT, COLORS } from "../lib/theme";
import { Icon, IconName } from "./Icons";

/** White rounded card with a flat blue icon; spring pop 0 -> 1.1 -> 1. */
export const IconCard: React.FC<{
  icon: IconName;
  at: number;
  x?: number;
  y?: number;
  size?: number;
  dim?: boolean;
}> = ({ icon, at, x = 0, y = 0, size = 220, dim = false }) => {
  const frame = useGlobalFrame();
  const start = Math.round(at * FPS);
  const local = frame - start;
  if (local < 0) {
    return null;
  }
  const p = popSpring(local);
  const blur = velocityBlur((f) => popSpring(f - start), frame, size * 1.4, 18);
  return (
    <div
      style={{
        position: "absolute",
        left: WIDTH / 2 + x,
        top: HEIGHT / 2 + y,
        width: size,
        height: size,
        translate: "-50% -50%",
        scale: p,
        opacity: interpolate(local, [0, 4], [0, dim ? 0.45 : 1], clamp),
        filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined,
        background: COLORS.white,
        borderRadius: 28 * (size / 220),
        boxShadow: "0 30px 40px rgba(0,0,0,0.15), 0 60px 80px rgba(0,0,0,0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={icon} size={size * 0.52} />
    </div>
  );
};
