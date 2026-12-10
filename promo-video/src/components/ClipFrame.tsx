import React, { useContext } from "react";
import { Video } from "@remotion/media";
import { Img, interpolate, Sequence, staticFile } from "remotion";
import type { CameraKey, ClipItem, Note } from "../types";
import { SceneContext, useGlobalFrame } from "../lib/scene-context";
import { clamp, popSpring, smoothSpring, velocityBlur } from "../lib/anim";
import { countText } from "../lib/count";
import { CAIRO, COLORS, FPS, glassStyle, toneColor } from "../lib/theme";
import { Icon } from "./Icons";
import { useDirectionalBlur } from "./MotionBlur";

const SRC_W = 880;
const SRC_H = 1920;

const cameraAt = (keys: CameraKey[], frame: number) => {
  const s = frame / FPS;
  let idx = 0;
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].at <= s) {
      idx = i;
    }
  }
  const k = keys[idx];
  if (idx === 0) {
    return k;
  }
  const prev = keys[idx - 1];
  const p = smoothSpring(frame - Math.round(k.at * FPS), Math.round(0.7 * FPS));
  return {
    at: k.at,
    cx: prev.cx + (k.cx - prev.cx) * p,
    cy: prev.cy + (k.cy - prev.cy) * p,
    z: prev.z + (k.z - prev.z) * p,
  };
};

/** Draw progress 0..1 over `dur` s (spring) + fade out after `until`. */
const useNoteTiming = (at: number, until: number | undefined, dur = 0.4) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(at * FPS);
  const draw = local < 0 ? 0 : smoothSpring(local, Math.round(dur * FPS));
  const out = until === undefined ? 1 : interpolate(frame, [until * FPS, (until + 0.2) * FPS], [1, 0], clamp);
  return { visible: local >= 0 && out > 0, draw, out, local, frame };
};

const NoteView: React.FC<{ note: Note; z: number }> = ({ note, z }) => {
  const t = useNoteTiming(note.at, note.until, note.kind === "circle" ? 0.5 : 0.35);
  if (!t.visible) {
    return null;
  }
  const sw = 5 / z;
  switch (note.kind) {
    case "box": {
      const c = toneColor(note.tone);
      const per = 2 * (note.w + note.h);
      return (
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: t.out }} width={SRC_W} height={SRC_H}>
          <rect
            x={note.x}
            y={note.y}
            width={note.w}
            height={note.h}
            rx={12 / z}
            fill={c}
            fillOpacity={0.16 * t.draw}
            stroke={c}
            strokeWidth={sw}
            strokeDasharray={per}
            strokeDashoffset={per * (1 - t.draw)}
            style={{ filter: `drop-shadow(0 0 ${10 / z}px ${c})` }}
          />
        </svg>
      );
    }
    case "circle": {
      const per = Math.PI * (3 * (note.rx + note.ry) - Math.sqrt((3 * note.rx + note.ry) * (note.rx + 3 * note.ry)));
      return (
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: t.out }} width={SRC_W} height={SRC_H}>
          <ellipse
            cx={note.cx}
            cy={note.cy}
            rx={note.rx}
            ry={note.ry}
            fill="none"
            stroke={COLORS.blue}
            strokeWidth={7 / z}
            strokeDasharray={per}
            strokeDashoffset={per * (1 - t.draw)}
            style={{ filter: `drop-shadow(0 0 ${14 / z}px ${COLORS.blue})` }}
          />
        </svg>
      );
    }
    case "bracket": {
      const c = toneColor(note.tone);
      const len = Math.abs(note.y2 - note.y1);
      const cap = 26 / z;
      const d = `M ${note.x - cap} ${note.y1} L ${note.x} ${note.y1} L ${note.x} ${note.y2} L ${note.x - cap} ${note.y2}`;
      const total = len + cap * 2;
      return (
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: t.out }} width={SRC_W} height={SRC_H}>
          <path
            d={d}
            fill="none"
            stroke={c}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={total}
            strokeDashoffset={total * (1 - t.draw)}
            style={{ filter: `drop-shadow(0 0 ${8 / z}px ${c})` }}
          />
        </svg>
      );
    }
    case "path": {
      const c = toneColor(note.tone);
      return (
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: t.out }} width={SRC_W} height={SRC_H}>
          <path
            d={note.d}
            fill="none"
            stroke={c}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={note.length}
            strokeDashoffset={note.length * (1 - t.draw)}
            style={{ filter: `drop-shadow(0 0 ${8 / z}px ${c})` }}
          />
        </svg>
      );
    }
    case "badge": {
      const p = popSpring(t.local);
      const r = 34 / z;
      const c = note.win ? COLORS.green : COLORS.red;
      return (
        <div
          style={{
            position: "absolute",
            left: note.x - r,
            top: note.y - r,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            background: c,
            scale: p,
            opacity: t.out,
            boxShadow: `0 0 ${18 / z}px ${c}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name={note.win ? "check" : "x"} size={r * 1.2} color={COLORS.white} />
        </div>
      );
    }
    case "label": {
      const p = popSpring(t.local);
      const c = toneColor(note.tone);
      const fs = (note.size ?? 72) / z;
      const text = note.num ? countText(note.num, t.frame) : note.text ?? "";
      return (
        <div
          dir="ltr"
          style={{
            ...glassStyle,
            position: "absolute",
            left: note.x,
            top: note.y,
            translate: "-50% -50%",
            scale: p,
            opacity: t.out,
            padding: `${6 / z}px ${30 / z}px`,
            borderRadius: 24 / z,
            border: `${2 / z}px solid ${c}`,
            boxShadow: `0 0 ${24 / z}px ${c}88`,
            fontFamily: CAIRO,
            fontWeight: 900,
            fontSize: fs,
            lineHeight: 1.2,
            color: c,
            textShadow: `0 0 ${14 / z}px ${c}`,
            whiteSpace: "nowrap",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {text}
        </div>
      );
    }
  }
};

/**
 * One of the user's clips inside a rounded frame with a glowing blue border.
 * Camera keys pan/zoom inside the clip; annotations live in source pixels so they stay on target.
 */
export const ClipFrame: React.FC<ClipItem & { sceneStart: number; sceneEnd: number }> = ({
  x, y, w, h, at, sources, camera, notes, sceneStart, sceneEnd,
}) => {
  const frame = useGlobalFrame();
  const { from } = useContext(SceneContext);
  const start = Math.round(at * FPS);
  const enter = (f: number) => popSpring(f - start);
  const p = frame < start ? 0 : enter(frame);
  const blurY = frame < start ? 0 : velocityBlur(enter, frame, 500, 30);
  const { filter, defs } = useDirectionalBlur(0, blurY);
  const cam = cameraAt(camera, frame);
  const push = interpolate(frame, [sceneStart * FPS, sceneEnd * FPS], [1, 1.04], clamp);
  const z = cam.z * push;
  const tx = w / 2 - cam.cx * z;
  const ty = h / 2 - cam.cy * z;
  return (
    <>
      {defs}
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: 40,
          overflow: "hidden",
          background: "#000",
          border: `1px solid ${COLORS.blue}`,
          boxShadow: `0 0 28px ${COLORS.blue}77, 0 40px 90px rgba(0,0,0,0.55)`,
          translate: `0 ${(1 - p) * 260}px`,
          scale: interpolate(p, [0, 1], [0.9, 1]),
          opacity: interpolate(frame - start, [0, 4], [0, 1], clamp),
          filter,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: SRC_W,
            height: SRC_H,
            transformOrigin: "0 0",
            transform: `translate(${tx}px, ${ty}px) scale(${z})`,
          }}
        >
          {sources.map((s, i) => {
            const sF = Math.round(s.from * FPS);
            const next = sources[i + 1];
            const eF = next ? Math.round(next.from * FPS) : Math.round((sceneEnd + 1) * FPS);
            return (
              <Sequence key={i} from={sF - from} durationInFrames={Math.max(1, eF - sF)} premountFor={FPS}>
                {s.video ? (
                  <Video
                    src={staticFile(s.src)}
                    muted
                    trimBefore={Math.round(s.video.clipFrom * FPS)}
                    style={{ position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H }}
                  />
                ) : (
                  <Img src={staticFile(s.src)} style={{ position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H }} />
                )}
              </Sequence>
            );
          })}
          {notes.map((n, i) => (
            <NoteView key={i} note={n} z={z} />
          ))}
        </div>
      </div>
    </>
  );
};
