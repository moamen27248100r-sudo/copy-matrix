import React, { useContext } from "react";
import { Video } from "@remotion/media";
import { Img, interpolate, Sequence, staticFile } from "remotion";
import type { Badge, CameraKey, ClipItem, Focus } from "../types";
import { SceneContext, useGlobalFrame } from "../lib/scene-context";
import { clamp, inOutCubic, popSpring } from "../lib/anim";
import { COLORS, FPS, SHADOW, SHADOW_DEEP } from "../lib/theme";
import { Icon } from "./Icons";

export const SRC_W = 880;
export const SRC_H = 1920;
/** Zoom in / out duration (s). */
export const ZOOM_S = 0.6;
const PULSE_S = 0.36;
/** Crossfade between two sources (frames). */
const FADE = 6;

type Cam = { cx: number; cy: number; z: number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Resting camera, eased (in-out cubic, 0.6 s) between keys. z in "fit" units. */
const baseAt = (keys: CameraKey[], s: number): Cam => {
  let idx = 0;
  keys.forEach((k, i) => {
    if (k.at <= s) idx = i;
  });
  const k = keys[idx];
  if (idx === 0) return k;
  const prev = keys[idx - 1];
  const t = inOutCubic((s - k.at) / ZOOM_S);
  return { cx: lerp(prev.cx, k.cx, t), cy: lerp(prev.cy, k.cy, t), z: lerp(prev.z, k.z, t) };
};

/** Weight 0..1 of a focus at time s (ease in, hold, ease out). */
const focusWeight = (f: Focus, s: number) => {
  if (s < f.at || s > f.until + ZOOM_S) return 0;
  if (s < f.at + ZOOM_S) return inOutCubic((s - f.at) / ZOOM_S);
  if (s > f.until) return 1 - inOutCubic((s - f.until) / ZOOM_S);
  return 1;
};

const focusPoint = (f: Focus, s: number) => {
  if (!f.to) return { cx: f.cx, cy: f.cy };
  const t = inOutCubic((s - f.to.at) / f.to.dur);
  return { cx: lerp(f.cx, f.to.cx, t), cy: lerp(f.cy, f.to.cy, t) };
};

/** Camera (source px centre + absolute scale) at time s, kept inside the source. */
export const cameraAt = (clip: Pick<ClipItem, "base" | "focus" | "w" | "h">, s: number): Cam => {
  const fit = clip.w / SRC_W;
  const b = baseAt(clip.base, s);
  let cam: Cam = { cx: b.cx, cy: b.cy, z: b.z * fit };
  for (const f of clip.focus) {
    const wgt = focusWeight(f, s);
    if (wgt > 0) {
      const p = focusPoint(f, s);
      cam = { cx: lerp(cam.cx, p.cx, wgt), cy: lerp(cam.cy, p.cy, wgt), z: lerp(cam.z, (f.z ?? 2.2) * fit, wgt) };
      for (const pt of f.pulses ?? []) {
        const d = s - pt;
        if (d >= 0 && d <= PULSE_S) cam.z *= 1 + 0.08 * Math.sin((Math.PI * d) / PULSE_S);
      }
    }
  }
  // Keep the view inside the clip (no black edges) whenever the clip is bigger than the view.
  const halfW = clip.w / 2 / cam.z;
  const halfH = clip.h / 2 / cam.z;
  const cx = halfW * 2 >= SRC_W ? SRC_W / 2 : Math.min(SRC_W - halfW, Math.max(halfW, cam.cx));
  const cy = halfH * 2 >= SRC_H ? SRC_H / 2 : Math.min(SRC_H - halfH, Math.max(halfH, cam.cy));
  return { cx, cy, z: cam.z };
};

const BadgeView: React.FC<{ badge: Badge; z: number }> = ({ badge, z }) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(badge.at * FPS);
  if (local < 0) return null;
  const p = popSpring(local);
  const r = 30 / z;
  return (
    <div
      style={{
        position: "absolute",
        left: badge.x - r,
        top: badge.y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background: COLORS.card,
        boxShadow: SHADOW,
        scale: p,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={badge.win ? "check" : "x"} size={r * 1.25} color={badge.win ? COLORS.green : COLORS.red} />
    </div>
  );
};

/**
 * One of the user's clips as a clean dark card floating on the paper: radius 40, no border,
 * long soft navy shadow, 3D entrance (rotateX 10 -> 0). Focus = real camera zoom with motion blur.
 */
export const ClipFrame: React.FC<ClipItem & { sceneEnd: number }> = (clip) => {
  const { x, y, w, h, at, sources, badges, sceneEnd } = clip;
  const frame = useGlobalFrame();
  const { from } = useContext(SceneContext);
  const start = Math.round(at * FPS);
  const p = frame < start ? 0 : popSpring(frame - start);
  const s = frame / FPS;
  const cam = cameraAt(clip, s);
  const prev = cameraAt(clip, (frame - 1) / FPS);
  // Motion blur while the camera moves (screen px per frame -> blur px).
  const speed = Math.hypot((cam.cx - prev.cx) * cam.z, (cam.cy - prev.cy) * cam.z) + Math.abs(cam.z - prev.z) * 450;
  const blur = Math.min(5, speed * 0.05);
  const tx = w / 2 - cam.cx * cam.z;
  const ty = h / 2 - cam.cy * cam.z;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 1800 }}>
      <div
        style={{
          width: w,
          height: h,
          borderRadius: 40,
          overflow: "hidden",
          background: COLORS.clipBg,
          boxShadow: SHADOW_DEEP,
          transformOrigin: "50% 100%",
          transform: `translateY(${(1 - p) * 140}px) rotateX(${10 * (1 - p)}deg) scale(${interpolate(p, [0, 1], [0.94, 1])})`,
          opacity: interpolate(frame - start, [0, 5], [0, 1], clamp),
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
            transform: `translate(${tx}px, ${ty}px) scale(${cam.z})`,
            filter: blur > 0.25 ? `blur(${(blur / cam.z).toFixed(2)}px)` : undefined,
          }}
        >
          {sources.map((src, i) => {
            const sF = Math.round(src.from * FPS);
            const next = sources[i + 1];
            const eF = next ? Math.round(next.from * FPS) + FADE : Math.round((sceneEnd + 1) * FPS);
            const fade = i === 0 ? 1 : interpolate(frame, [sF, sF + FADE], [0, 1], clamp);
            return (
              <Sequence key={i} from={sF - from} durationInFrames={Math.max(1, eF - sF)} premountFor={FPS} style={{ opacity: fade }}>
                {src.video ? (
                  <Video
                    src={staticFile(src.src)}
                    muted
                    trimBefore={Math.round(src.video.clipFrom * FPS)}
                    style={{ position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H }}
                  />
                ) : (
                  <Img src={staticFile(src.src)} style={{ position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H }} />
                )}
              </Sequence>
            );
          })}
          {badges.map((b, i) => (
            <BadgeView key={i} badge={b} z={cam.z} />
          ))}
        </div>
      </div>
    </div>
  );
};
