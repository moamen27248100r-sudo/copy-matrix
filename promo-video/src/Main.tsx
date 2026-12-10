import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { SCENES } from "./scenes";
import { buildSfx } from "./sfx";
import { OVERLAP, SceneShell } from "./components/SceneShell";
import { SceneContent } from "./components/SceneContent";
import { Background } from "./components/Background";
import segments from "./data/words.json";

const SFX = buildSfx();
const SPEECH = (segments as { start: number; end: number }[]).map((s) => [s.start, s.end] as const);

/** Music ducks under the voice and rises slightly in the pauses. */
const musicVolume = (sec: number, total: number) => {
  const speaking = SPEECH.some(([s, e]) => sec >= s - 0.15 && sec <= e + 0.15);
  const base = speaking ? 0.045 : 0.085;
  const fadeIn = interpolate(sec, [0, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(sec, [total - 1.5, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return base * fadeIn * fadeOut;
};

export const Main: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const total = durationInFrames / fps;
  return (
    <AbsoluteFill>
      <Background />
      {SCENES.map((scene, i) => {
        const startF = Math.round(scene.start * fps);
        const next = SCENES[i + 1];
        const endF = next ? Math.round(next.start * fps) : durationInFrames;
        const from = Math.max(0, startF - (i === 0 ? 0 : OVERLAP));
        const to = next ? endF + OVERLAP : durationInFrames;
        return (
          <Sequence key={scene.name} name={scene.name} from={from} durationInFrames={to - from} premountFor={fps}>
            <SceneShell
              from={from}
              startF={startF}
              endF={endF}
              enterKind={i === 0 ? null : scene.enter}
              exitKind={next ? (scene.items.some((it) => it.kind === "clip") ? "phone" : next.enter) : null}
            >
              <SceneContent scene={scene} end={endF / fps} />
            </SceneShell>
          </Sequence>
        );
      })}

      <Audio src={staticFile("voiceover/voiceover.mp3")} volume={1} />
      <Audio src={staticFile("sfx/music.mp3")} volume={(f) => musicVolume(f / fps, total)} />
      {SFX.map((e, i) => (
        <Sequence key={`${e.name}-${i}`} name={`sfx ${e.name}`} from={Math.round(e.at * fps)} durationInFrames={Math.round(2.2 * fps)} layout="none">
          <Audio src={staticFile(`sfx/${e.name}.mp3`)} volume={e.volume} playbackRate={e.rate} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
