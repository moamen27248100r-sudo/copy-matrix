import { interpolate, spring, Easing } from "remotion";
import { FPS } from "./theme";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** Spring with a slight overshoot (used for pops and word entrances). */
export const popSpring = (frame: number) =>
  spring({
    frame,
    fps: FPS,
    config: { damping: 11, stiffness: 190, mass: 0.7 },
  });

/** Critically damped spring, no overshoot (used for camera/transition moves). */
export const smoothSpring = (frame: number, durationInFrames?: number) =>
  spring({
    frame,
    fps: FPS,
    config: { damping: 200 },
    durationInFrames,
  });

/** Blur (px) proportional to how fast a 0..1 progress is changing. */
export const velocityBlur = (
  progressAt: (f: number) => number,
  frame: number,
  distancePx: number,
  max = 60,
) => {
  const v = Math.abs(progressAt(frame) - progressAt(frame - 1));
  return Math.min(max, v * distancePx * 0.45);
};

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/** Entrance values shared by words/cards: blur 20->0, scale .6->1 (overshoot), opacity. */
export const entrance = (localFrame: number) => {
  const p = popSpring(localFrame);
  const t = interpolate(localFrame, [0, 0.35 * FPS], [0, 1], {
    ...clamp,
    easing: easeOut,
  });
  return {
    opacity: t,
    blur: 20 * (1 - t),
    scale: 0.6 + 0.4 * p,
  };
};
