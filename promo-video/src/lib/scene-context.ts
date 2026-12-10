import { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";

export const SceneContext = createContext<{ from: number }>({ from: 0 });

/** Frame on the global (voiceover) timeline, usable inside any scene. */
export const useGlobalFrame = (): number => {
  const frame = useCurrentFrame();
  const { from } = useContext(SceneContext);
  return frame + from;
};
