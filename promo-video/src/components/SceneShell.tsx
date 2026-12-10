import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SceneContext } from "../lib/scene-context";
import { clamp, smoothSpring } from "../lib/anim";
import { WIDTH } from "../lib/theme";

/** Allowed element transitions only: blur cross-fade, whip slide, zoom-through, phone slide up/down. */
export type TransitionKind = "whip" | "blur" | "zoom" | "phone";

/** Frames on each side of a cut that the transition takes (total = 2 * OVERLAP). */
export const OVERLAP = 7;

type Props = {
  from: number;
  startF: number;
  endF: number;
  enterKind: TransitionKind | null;
  exitKind: TransitionKind | null;
  children: React.ReactNode;
};

const progressAt = (frame: number, cutF: number) => smoothSpring(frame - (cutF - OVERLAP), OVERLAP * 2);

/** Element layer of one scene (the background is never part of it, so it never changes). */
export const SceneShell: React.FC<Props> = ({ from, startF, endF, enterKind, exitKind, children }) => {
  const frame = useCurrentFrame() + from;
  const pin = enterKind ? progressAt(frame, startF) : 1;
  const pout = exitKind ? progressAt(frame, endF) : 0;
  const vin = enterKind ? Math.abs(pin - progressAt(frame - 1, startF)) : 0;
  const vout = exitKind ? Math.abs(pout - progressAt(frame - 1, endF)) : 0;

  let tx = 0;
  let ty = 0;
  let scale = 1;
  let opacity = 1;
  let blur = 0;

  if (enterKind && pin < 1) {
    if (enterKind === "whip") {
      tx += (1 - pin) * WIDTH;
      blur += Math.min(16, vin * 120);
    } else if (enterKind === "blur") {
      opacity *= pin;
      blur += (1 - pin) * 24;
      scale *= interpolate(pin, [0, 1], [1.05, 1]);
    } else if (enterKind === "zoom") {
      scale *= interpolate(pin, [0, 1], [1.6, 1]);
      opacity *= interpolate(pin, [0, 0.45], [0, 1], clamp);
      blur += Math.min(18, vin * 140);
    } else {
      // phone: the phone slides itself up; the layer only fades in
      opacity *= interpolate(pin, [0, 0.5], [0, 1], clamp);
    }
  }
  if (exitKind && pout > 0) {
    if (exitKind === "whip") {
      tx -= pout * WIDTH;
      blur += Math.min(16, vout * 120);
    } else if (exitKind === "blur") {
      opacity *= 1 - pout;
      blur += pout * 24;
    } else if (exitKind === "zoom") {
      scale *= interpolate(pout, [0, 1], [1, 3.2]);
      opacity *= interpolate(pout, [0.15, 0.8], [1, 0], clamp);
      blur += Math.min(18, vout * 140);
    } else {
      // phone slides down and away
      ty += pout * pout * 1300;
      opacity *= interpolate(pout, [0.5, 1], [1, 0], clamp);
    }
  }

  const push = interpolate(frame, [startF - OVERLAP, endF + OVERLAP], [1, 1.03], {
    ...clamp,
    easing: (t) => 1 - Math.pow(1 - t, 2),
  });

  return (
    <SceneContext.Provider value={{ from }}>
      <AbsoluteFill
        style={{
          translate: `${tx}px ${ty}px`,
          scale,
          opacity,
          filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined,
        }}
      >
        <AbsoluteFill style={{ scale: push }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    </SceneContext.Provider>
  );
};
