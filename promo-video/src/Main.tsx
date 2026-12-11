import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { SCENES } from "./scenes";
import { buildSfx } from "./sfx";
import { OVERLAP, SceneShell } from "./components/SceneShell";
import { SceneContent } from "./components/SceneContent";
import { Background } from "./components/Background";
import { ChannelBadge } from "./components/ChannelBadge";
import segments from "./data/words.json";

const SFX = buildSfx();
const SPEECH = (segments as { start: number; end: number }[]).map((s) => [s.start, s.end] as const);

/** music.mp3 measures about -18.6 dB; the voice about -18 dB. */
const MUSIC_DB = -18.6;
const VOICE_DB = -18;
const gain = (underVoiceDb: number) => 10 ** ((VOICE_DB - underVoiceDb - MUSIC_DB) / 20);
/** About 24 dB under the voice: 26 dB under while speaking, 21 dB under in the pauses. */
const SPEAKING = gain(26);
const PAUSE = gain(21);
const RAMP = 0.3;

/** 0 = pause, 1 = speaking, with smooth 0.3 s ramps (no sudden jumps). */
const speakingAmount = (sec: number) => {
  let best = 0;
  for (const [s, e] of SPEECH) {
    const d = sec < s ? s - sec : sec > e ? sec - e : 0;
    best = Math.max(best, 1 - Math.min(1, d / RAMP));
  }
  return best;
};

const musicVolume = (sec: number, total: number) => {
  const base = PAUSE + (SPEAKING - PAUSE) * speakingAmount(sec);
  const fadeIn = interpolate(sec, [0, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(sec, [total - 2, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return base * fadeIn * fadeOut;
};

/** branded: adds the fixed channel badge on top (the approved video is Main without it). */
export const Main: React.FC<{ branded?: boolean }> = ({ branded = false }) => {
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
              exitKind={
                next ? (scene.items.some((it) => it.kind === "clip") ? "phone" : next.enter === "phone" ? "blur" : next.enter) : null
              }
              still={scene.items.some((it) => it.kind === "clip")}
            >
              <SceneContent scene={scene} end={endF / fps} />
            </SceneShell>
          </Sequence>
        );
      })}

      {branded ? <ChannelBadge /> : null}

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
