import React from "react";
import { Video } from "@remotion/media";
import { interpolate, staticFile } from "remotion";
import { useGlobalFrame } from "../lib/scene-context";
import { popSpring, velocityBlur, clamp, easeOut } from "../lib/anim";
import { FPS, WIDTH, HEIGHT } from "../lib/theme";
import { useDirectionalBlur } from "./MotionBlur";

/**
 * A muted clip inside a clean floating phone mockup with a long soft shadow.
 * Slide-up spring entrance with vertical motion blur, then slow push-in 1.0 -> 1.06.
 */
export const PhoneClip: React.FC<{
  src: string;
  at: number;
  /** Scene end (s), for the push-in. */
  until: number;
  /** Second inside the source clip to start from. */
  clipFrom: number;
  y?: number;
  width?: number;
}> = ({ src, at, until, clipFrom, y = 120, width = 560 }) => {
  const frame = useGlobalFrame();
  const start = Math.round(at * FPS);
  const local = frame - start;
  const height = width * (1920 / 880);
  const bezel = 16;
  const enter = (f: number) => popSpring(f - start);
  const p = local < 0 ? 0 : enter(frame);
  const blurY = local < 0 ? 0 : velocityBlur(enter, frame, 700, 40);
  const { filter, defs } = useDirectionalBlur(0, blurY);
  const push = interpolate(frame, [start, Math.round(until * FPS)], [1, 1.06], {
    ...clamp,
    easing: easeOut,
  });
  return (
    <>
      {defs}
      <div
        style={{
          position: "absolute",
          left: WIDTH / 2,
          top: HEIGHT / 2 + y,
          width: width + bezel * 2,
          height: height + bezel * 2,
          translate: `-50% calc(-50% + ${(1 - p) * 900}px)`,
          scale: push * interpolate(p, [0, 1], [0.92, 1]),
          opacity: interpolate(local, [0, 3], [0, 1], clamp),
          filter,
          borderRadius: 64,
          background: "#0A0A0D",
          padding: bezel,
          boxShadow:
            "0 50px 60px rgba(0,0,0,0.22), 0 110px 140px rgba(0,0,0,0.20), 0 0 0 2px rgba(255,255,255,0.08)",
        }}
      >
        <div
          style={{
            width,
            height,
            borderRadius: 48,
            overflow: "hidden",
            background: "#000",
          }}
        >
          <Video
            src={staticFile(src)}
            muted
            trimBefore={Math.round(clipFrom * FPS)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      </div>
    </>
  );
};
