import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { SCENES } from "./scenes";
import { buildSfx, SFX_VOLUME } from "./sfx";
import { OVERLAP, SceneShell } from "./components/SceneShell";
import { SceneItems } from "./components/SceneItems";

const SFX = buildSfx();

export const Main: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {SCENES.map((scene, i) => {
        const startF = Math.round(scene.start * fps);
        const next = SCENES[i + 1];
        const endF = next ? Math.round(next.start * fps) : durationInFrames;
        const from = Math.max(0, startF - (i === 0 ? 0 : OVERLAP));
        const to = next ? endF + OVERLAP : durationInFrames;
        return (
          <Sequence
            key={scene.name}
            name={scene.name}
            from={from}
            durationInFrames={to - from}
            premountFor={fps}
          >
            <SceneShell
              from={from}
              startF={startF}
              endF={endF}
              bg={scene.bg}
              enterKind={i === 0 ? null : scene.enter}
              exitKind={next ? next.enter : null}
            >
              <SceneItems scene={scene} end={endF / fps} />
            </SceneShell>
          </Sequence>
        );
      })}

      {/* Voiceover = master timeline */}
      <Audio src={staticFile("voiceover/voiceover.mp3")} volume={1} />

      {/* Lo-fi bed, ducked under the voice */}
      <Audio
        src={staticFile("sfx/music.mp3")}
        volume={(f) =>
          interpolate(f, [0, fps, durationInFrames - 1.5 * fps, durationInFrames], [0, 0.09, 0.09, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {SFX.map((e, i) => (
        <Sequence key={`${e.name}-${i}`} name={`sfx ${e.name}`} from={Math.round(e.at * fps)} durationInFrames={2 * fps}>
          <Audio src={staticFile(`sfx/${e.name}.mp3`)} volume={SFX_VOLUME[e.name]} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
