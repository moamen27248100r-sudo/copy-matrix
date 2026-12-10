import React, { useContext } from "react";
import { Video } from "@remotion/media";
import { Img, interpolate, Sequence, staticFile, spring } from "remotion";
import type { Badge, ClipItem, Focus } from "../types";
import { SceneContext, useGlobalFrame } from "../lib/scene-context";
import { clamp, inOutCubic, popSpring } from "../lib/anim";
import { COLORS, FPS, SHADOW, SHADOW_DEEP } from "../lib/theme";
import { Icon } from "./Icons";

/** Source size of the user's recordings (portrait 880 x 1920). */
export const SRC_W = 880;
export const SRC_H = 1920;
export const ZOOM_S = 0.6;
const PULSE_S = 0.36;
const FADE = 6;

/* ---------- phone geometry (screen keeps the recording's exact aspect ratio) ---------- */
const BEZEL = 14;
export const PHONE_TOP = 415;
const PHONE_H = 1150;
const SCREEN_H = PHONE_H - BEZEL * 2;
const SCREEN_W = Math.round((SCREEN_H * SRC_W) / SRC_H);
const PHONE_W = SCREEN_W + BEZEL * 2;
const PHONE_LEFT = Math.round(540 - PHONE_W / 2);
/** Source px -> screen px at rest. */
export const K = SCREEN_W / SRC_W;
const SCREEN_LEFT = PHONE_LEFT + BEZEL;
const SCREEN_TOP = PHONE_TOP + BEZEL;
/** Where a zoom target lands on screen (centre of the phone area). */
const VIEW = { x: 540, y: PHONE_TOP + PHONE_H / 2 };
/** Visible band for the zoomed phone (soft-masked so it never runs under the text). */
const MASK_TOP = 372;
const MASK_BOTTOM = 1720;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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

/** Camera at time s: scale Z about the target, which slides to the view centre. */
export const phoneCamera = (clip: Pick<ClipItem, "focus">, s: number) => {
  let Z = 1;
  let tx = 0;
  let ty = 0;
  for (const f of clip.focus) {
    const w = focusWeight(f, s);
    if (w <= 0) continue;
    const p = focusPoint(f, s);
    const px = SCREEN_LEFT + p.cx * K;
    const py = SCREEN_TOP + p.cy * K;
    let z = lerp(1, Math.min(2.5, f.z ?? 2.2), w);
    for (const pt of f.pulses ?? []) {
      const d = s - pt;
      if (d >= 0 && d <= PULSE_S)
        z *= 1 + 0.08 * Math.sin((Math.PI * d) / PULSE_S);
    }
    // x -> C + z (x - P), with C sliding from P to the view centre.
    const cx = lerp(px, VIEW.x, w);
    const cy = lerp(py, VIEW.y, w);
    Z = z;
    tx = cx - z * px;
    ty = cy - z * py;
  }
  return { Z, tx, ty };
};

/** Source-y range visible in the phone area at time s (used to time the badges). */
export const visibleSrcY = (clip: Pick<ClipItem, "focus">, s: number) => {
  const { Z, ty } = phoneCamera(clip, s);
  const toSrc = (screenY: number) => ((screenY - ty) / Z - SCREEN_TOP) / K;
  return [toSrc(PHONE_TOP + 40), toSrc(PHONE_TOP + PHONE_H - 40)] as const;
};

const BadgeView: React.FC<{ badge: Badge }> = ({ badge }) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(badge.at * FPS);
  if (local < 0) return null;
  const p = popSpring(local);
  const r = 26;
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
      <Icon
        name={badge.win ? "check" : "x"}
        size={r * 1.25}
        color={badge.win ? COLORS.green : COLORS.red}
      />
    </div>
  );
};

/**
 * A clean generic phone (black body, thin bezel, top pill, side buttons, long soft shadow).
 * The recording plays inside the screen at its original aspect ratio, never cropped.
 * Entrance: slide up with a 3D tilt (rotateX 12 -> 0). Idle: gentle float.
 * Focus: the camera zooms into the phone (up to 2.5x, ease-in-out 0.6 s, light motion blur).
 */
export const PhoneClip: React.FC<ClipItem & { sceneEnd: number }> = (clip) => {
  const { at, sources, badges, sceneEnd } = clip;
  const frame = useGlobalFrame();
  const { from } = useContext(SceneContext);
  const start = Math.round(at * FPS);
  const local = frame - start;
  const p =
    local < 0
      ? 0
      : spring({
          frame: local,
          fps: FPS,
          config: { damping: 15, stiffness: 120, mass: 0.9 },
        });
  const s = frame / FPS;
  const float = Math.sin((s - at) * 2.4) * 3;
  const cam = phoneCamera(clip, s);
  const prev = phoneCamera(clip, (frame - 1) / FPS);
  const speed =
    Math.hypot(cam.tx - prev.tx, cam.ty - prev.ty) +
    Math.abs(cam.Z - prev.Z) * 600;
  const blur = Math.min(4, speed * 0.04);
  const zoomed = cam.Z > 1.001;
  const mask = `linear-gradient(to bottom, transparent ${MASK_TOP}px, black ${MASK_TOP + 36}px, black ${MASK_BOTTOM - 80}px, transparent ${MASK_BOTTOM}px)`;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        maskImage: zoomed ? mask : undefined,
        WebkitMaskImage: zoomed ? mask : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "0 0",
          transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.Z})`,
          filter: blur > 0.25 ? `blur(${blur.toFixed(2)}px)` : undefined,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: PHONE_LEFT,
            top: PHONE_TOP,
            width: PHONE_W,
            height: PHONE_H,
            perspective: 2200,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `translateY(${(1 - p) * 760 + float}px) rotateX(${12 * (1 - p)}deg)`,
              opacity: interpolate(local, [0, 4], [0, 1], clamp),
            }}
          >
            {/* side buttons */}
            <div
              style={{
                position: "absolute",
                left: -6,
                top: 190,
                width: 6,
                height: 70,
                borderRadius: 3,
                background: "#1C1C22",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: -6,
                top: 280,
                width: 6,
                height: 110,
                borderRadius: 3,
                background: "#1C1C22",
              }}
            />
            <div
              style={{
                position: "absolute",
                right: -6,
                top: 250,
                width: 6,
                height: 150,
                borderRadius: 3,
                background: "#1C1C22",
              }}
            />
            {/* body */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 78,
                background: "#0B0B0F",
                boxShadow: SHADOW_DEEP,
              }}
            />
            {/* screen: exact recording aspect ratio, nothing cut */}
            <div
              style={{
                position: "absolute",
                left: BEZEL,
                top: BEZEL,
                width: SCREEN_W,
                height: SCREEN_H,
                borderRadius: 64,
                overflow: "hidden",
                background: COLORS.clipBg,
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
                  scale: K,
                }}
              >
                {sources.map((src, i) => {
                  const sF = Math.round(src.from * FPS);
                  const next = sources[i + 1];
                  const eF = next
                    ? Math.round(next.from * FPS) + FADE
                    : Math.round((sceneEnd + 1) * FPS);
                  const fade =
                    i === 0
                      ? 1
                      : interpolate(frame, [sF, sF + FADE], [0, 1], clamp);
                  return (
                    <Sequence
                      key={i}
                      from={sF - from}
                      durationInFrames={Math.max(1, eF - sF)}
                      premountFor={FPS}
                      style={{ opacity: fade }}
                    >
                      {src.video ? (
                        <Video
                          src={staticFile(src.src)}
                          muted
                          objectFit="contain"
                          trimBefore={Math.round(src.video.clipFrom * FPS)}
                          style={{
                            position: "absolute",
                            left: 0,
                            top: 0,
                            width: SRC_W,
                            height: SRC_H,
                          }}
                        />
                      ) : (
                        <Img
                          src={staticFile(src.src)}
                          style={{
                            position: "absolute",
                            left: 0,
                            top: 0,
                            width: SRC_W,
                            height: SRC_H,
                            objectFit: "contain",
                          }}
                        />
                      )}
                    </Sequence>
                  );
                })}
                {badges.map((b, i) => (
                  <BadgeView key={i} badge={b} />
                ))}
              </div>
              {/* top pill */}
              <div
                style={{
                  position: "absolute",
                  left: SCREEN_W / 2 - 58,
                  top: 12,
                  width: 116,
                  height: 32,
                  borderRadius: 16,
                  background: "#000",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
