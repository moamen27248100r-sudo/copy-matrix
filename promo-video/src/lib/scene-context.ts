import { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";

/** textHold: while a phone slides out, the phrases stay in place (undo the slide) and fade quickly. */
export const SceneContext = createContext<{ from: number; textHold?: { ty: number; opacity: number } }>({ from: 0 });

/** Frame on the global (voiceover) timeline, usable inside any scene. */
export const useGlobalFrame = (): number => {
  const frame = useCurrentFrame();
  const { from } = useContext(SceneContext);
  return frame + from;
};
