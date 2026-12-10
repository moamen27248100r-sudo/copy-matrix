import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SceneContext } from "../lib/scene-context";
import { clamp, smoothSpring } from "../lib/anim";
import { WIDTH } from "../lib/theme";
import { useDirectionalBlur } from "./MotionBlur";

export type TransitionKind = "whip" | "blur" | "zoom";

/** Frames on each side of a cut that the transition takes (total = 2 * OVERLAP). */
export const OVERLAP = 7;

type Props = {
  from: number; // global frame the Sequence starts at
  startF: number; // scene cut-in frame
  endF: number; // scene cut-out frame
  enterKind: TransitionKind | null;
  exitKind: TransitionKind | null;
  children: React.ReactNode;
};

const progressAt = (frame: number, cutF: number) =>
  smoothSpring(frame - (cutF - OVERLAP), OVERLAP * 2);

/** Element layer of one scene: constant push-in + blur / whip / zoom-through transitions.
 * The background is NOT part of it, so it never changes. */
export const SceneShell: React.FC<Props> = ({
  from,
  startF,
  endF,
  enterKind,
  exitKind,
  children,
}) => {
  const frame = useCurrentFrame() + from;

  const pin = enterKind ? progressAt(frame, startF) : 1;
  const pout = exitKind ? progressAt(frame, endF) : 0;
  const vin = enterKind ? Math.abs(pin - progressAt(frame - 1, startF)) : 0;
  const vout = exitKind ? Math.abs(pout - progressAt(frame - 1, endF)) : 0;

  let translateX = 0;
  let scale = 1;
  let opacity = 1;
  let blurX = 0;
  let blurY = 0;

  if (enterKind && pin < 1) {
    if (enterKind === "whip") {
      translateX += (1 - pin) * WIDTH;
      blurX += Math.min(140, vin * WIDTH * 0.5);
    } else if (enterKind === "blur") {
      opacity *= pin;
      const b = (1 - pin) * 40;
      blurX += b;
      blurY += b;
      scale *= interpolate(pin, [0, 1], [1.08, 1]);
    } else {
      // Zoom-through: the new scene arrives from "in front" (big, blurred) and settles.
      scale *= interpolate(pin, [0, 1], [1.7, 1]);
      opacity *= interpolate(pin, [0, 0.45], [0, 1], clamp);
      const b = Math.min(50, vin * 260);
      blurX += b;
      blurY += b;
    }
  }
  if (exitKind && pout > 0) {
    if (exitKind === "whip") {
      translateX -= pout * WIDTH;
      blurX += Math.min(140, vout * WIDTH * 0.5);
    } else if (exitKind === "blur") {
      opacity *= 1 - pout;
      const b = pout * 40;
      blurX += b;
      blurY += b;
    } else {
      // Camera flies into the center element of the outgoing scene.
      scale *= interpolate(pout, [0, 1], [1, 4.5]);
      opacity *= interpolate(pout, [0.2, 0.85], [1, 0], clamp);
      const b = Math.min(60, vout * 220);
      blurX += b;
      blurY += b;
    }
  }

  // Subtle constant camera push-in across the whole scene.
  const push = interpolate(frame, [startF - OVERLAP, endF + OVERLAP], [1, 1.04], {
    ...clamp,
    easing: (t) => 1 - Math.pow(1 - t, 2),
  });

  const { filter, defs } = useDirectionalBlur(blurX, blurY);

  return (
    <SceneContext.Provider value={{ from }}>
      {defs}
      <AbsoluteFill
        style={{
          translate: `${translateX}px 0px`,
          scale,
          opacity,
          filter,
          overflow: "hidden",
        }}
      >
        <AbsoluteFill style={{ scale: push }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    </SceneContext.Provider>
  );
};
