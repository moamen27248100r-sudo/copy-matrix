import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SceneContext } from "../lib/scene-context";
import { clamp, smoothSpring } from "../lib/anim";
import { WIDTH } from "../lib/theme";

/** Allowed transitions only: cross-fade, whip slide, zoom-through, phone slide up/down. */
export type TransitionKind = "whip" | "blur" | "zoom" | "phone";

/** Frames on each side of a cut that the transition takes (total = 2 * OVERLAP). */
export const OVERLAP = 7;

type Props = {
  from: number;
  startF: number;
  endF: number;
  enterKind: TransitionKind | null;
  exitKind: TransitionKind | null;
  /** Phone scenes: no slow push-in, so the recording is never resampled while still. */
  still: boolean;
  children: React.ReactNode;
};

const progressAt = (frame: number, cutF: number) => smoothSpring(frame - (cutF - OVERLAP), OVERLAP * 2);

/**
 * Element layer of one scene (the background is never part of it). Moves with transforms and
 * opacity only: no blur filter is ever put on a whole scene or on the phone.
 */
export const SceneShell: React.FC<Props> = ({ from, startF, endF, enterKind, exitKind, still, children }) => {
  const frame = useCurrentFrame() + from;
  const pin = enterKind ? progressAt(frame, startF) : 1;
  const pout = exitKind ? progressAt(frame, endF) : 0;

  let tx = 0;
  let ty = 0;
  let scale = 1;
  let opacity = 1;

  if (enterKind && pin < 1) {
    if (enterKind === "whip") {
      tx += (1 - pin) * WIDTH;
    } else if (enterKind === "blur") {
      opacity *= pin;
      scale *= interpolate(pin, [0, 1], [1.04, 1]);
    } else if (enterKind === "zoom") {
      scale *= interpolate(pin, [0, 1], [1.6, 1]);
      opacity *= interpolate(pin, [0, 0.45], [0, 1], clamp);
    }
    // phone: the phone slides itself up from below the frame
  }
  if (exitKind && pout > 0) {
    if (exitKind === "whip") {
      tx -= pout * WIDTH;
    } else if (exitKind === "blur") {
      opacity *= 1 - pout;
    } else if (exitKind === "zoom") {
      scale *= interpolate(pout, [0, 1], [1, 3.2]);
      opacity *= interpolate(pout, [0.15, 0.8], [1, 0], clamp);
    } else {
      // phone slides fully out of the frame (down); its text stays and fades
      ty += pout * pout * 1750;
    }
  }

  const push = still
    ? 1
    : interpolate(frame, [startF - OVERLAP, endF + OVERLAP], [1, 1.03], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 2) });

  return (
    <SceneContext.Provider
      value={{ from, textHold: exitKind === "phone" && pout > 0 ? { ty: Math.round(ty), opacity: Math.max(0, 1 - pout * 2.5) } : undefined }}
    >
      <AbsoluteFill style={{ transform: `translate(${Math.round(tx)}px, ${Math.round(ty)}px) scale(${scale})`, opacity }}>
        {push === 1 ? children : <AbsoluteFill style={{ scale: push }}>{children}</AbsoluteFill>}
      </AbsoluteFill>
    </SceneContext.Provider>
  );
};
