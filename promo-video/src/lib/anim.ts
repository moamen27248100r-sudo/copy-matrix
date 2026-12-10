import { interpolate, spring, Easing } from "remotion";
import { FPS } from "./theme";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** Spring with a slight overshoot (pops and word entrances). */
export const popSpring = (frame: number) =>
  spring({ frame, fps: FPS, config: { damping: 11, stiffness: 190, mass: 0.7 } });

/** Critically damped spring (camera / transitions / line draws). */
export const smoothSpring = (frame: number, durationInFrames?: number) =>
  spring({ frame, fps: FPS, config: { damping: 200 }, durationInFrames });

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/** Blur in px proportional to how fast a 0..1 progress changes. */
export const velocityBlur = (
  progressAt: (f: number) => number,
  frame: number,
  distancePx: number,
  max = 40,
) => Math.min(max, Math.abs(progressAt(frame) - progressAt(frame - 1)) * distancePx * 0.45);

/** Word entrance: blur 16 -> 0, scale 0.8 -> 1 (spring), opacity 0 -> 1. */
export const entrance = (localFrame: number) => {
  const p = popSpring(localFrame);
  const t = interpolate(localFrame, [0, 0.35 * FPS], [0, 1], { ...clamp, easing: easeOut });
  return { opacity: t, blur: 16 * (1 - t), scale: 0.8 + 0.2 * p };
};

/** Ease-in-out cubic on 0..1. */
export const inOutCubic = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/** 0..1 progress between two times (seconds) at a global frame, eased in-out cubic. */
export const span = (frame: number, from: number, dur: number) => inOutCubic((frame / FPS - from) / dur);

/** Fast blur-out upward (0.25 s). */
export const exitUp = (localFrame: number) => {
  const t = interpolate(localFrame, [0, 0.25 * FPS], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return { opacity: 1 - t, blur: 20 * t, dy: -70 * t };
};

/** Count-up progress over 0.8 s from `at` (seconds). */
export const countProgress = (frame: number, at: number) =>
  interpolate(frame, [at * FPS, (at + 0.8) * FPS], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

export const COUNT_SECONDS = 0.8;
