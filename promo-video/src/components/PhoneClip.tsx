import React, { useContext } from "react";
import { Img, OffthreadVideo, interpolate, Sequence, staticFile, spring } from "remotion";
import type { Badge, ClipItem, Focus, Tally } from "../types";
import { SceneContext, useGlobalFrame } from "../lib/scene-context";
import { clamp, inOutCubic, popSpring } from "../lib/anim";
import { CAIRO, COLORS, FPS, SHADOW, SHADOW_DEEP } from "../lib/theme";
import { Icon } from "./Icons";

/** Source size of the user's recordings (portrait 880 x 1920). */
export const SRC_W = 880;
export const SRC_H = 1920;
export const ZOOM_S = 0.6;
const FADE = 6;

/* ---------- phone geometry: ~80% of the frame height, screen keeps the recording's exact aspect ratio ---------- */
const BEZEL = 14;
export const PHONE_TOP = 345;
const PHONE_H = 1540;
const SCREEN_H = PHONE_H - BEZEL * 2;
const SCREEN_W = Math.round((SCREEN_H * SRC_W) / SRC_H);
const PHONE_W = SCREEN_W + BEZEL * 2;
const PHONE_LEFT = Math.round(540 - PHONE_W / 2);
/** Source px -> screen px at rest. */
export const K = SCREEN_W / SRC_W;
const SCREEN_LEFT = PHONE_LEFT + BEZEL;
const SCREEN_TOP = PHONE_TOP + BEZEL;
/** At zoom peak the target lands exactly in the centre of the frame. */
const VIEW = { x: 540, y: 960 };
/** While zoomed, nothing of the phone is drawn above this line (the text band stays clean). */
const CLIP_TOP = 335;
/** Tally: the phone shrinks to this scale (about its top centre) to make room for the counter. */
const TALLY_SCALE = 0.84;
const TALLY_S = 0.45;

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

const tallyScale = (t: Tally | undefined, s: number) => (t ? lerp(1, TALLY_SCALE, inOutCubic((s - t.at) / TALLY_S)) : 1);

/**
 * Camera at time s, as a map from frame coordinates at rest to the final composition:
 * X = Z * x + tx, Y = Z * y + ty. Zoom targets slide to the frame centre.
 * Translations are whole pixels, so a still phone is never resampled at sub-pixel offsets.
 */
export const phoneCamera = (clip: Pick<ClipItem, "focus" | "tally">, s: number) => {
  let Z = 1;
  let tx = 0;
  let ty = 0;
  let w = 0;
  for (const f of clip.focus) {
    const fw = focusWeight(f, s);
    if (fw <= 0) continue;
    const p = focusPoint(f, s);
    const px = SCREEN_LEFT + p.cx * K;
    const py = SCREEN_TOP + p.cy * K;
    const z = lerp(1, Math.min(2.5, f.z ?? 2.2), fw);
    Z = z;
    tx = lerp(px, VIEW.x, fw) - z * px;
    ty = lerp(py, VIEW.y, fw) - z * py;
    w = fw;
  }
  const k = tallyScale(clip.tally, s);
  if (k !== 1) {
    // shrink about (540, PHONE_TOP)
    tx = 540 + k * (tx - 540);
    ty = PHONE_TOP + k * (ty - PHONE_TOP);
    Z *= k;
  }
  return { Z, tx: Math.round(tx), ty: Math.round(ty), w };
};

/** Source-y range visible in the phone area at time s (used to time the badges). */
export const visibleSrcY = (clip: Pick<ClipItem, "focus" | "tally">, s: number) => {
  const { Z, ty } = phoneCamera(clip, s);
  const toSrc = (screenY: number) => ((screenY - ty) / Z - SCREEN_TOP) / K;
  return [toSrc(Math.max(CLIP_TOP, PHONE_TOP) + 40), toSrc(1920 - 40)] as const;
};

/** Badge radius in source px: 54 -> 85 px on screen at rest (never under 70 px). */
const BADGE_R = 54;

const BadgeView: React.FC<{ badge: Badge }> = ({ badge }) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(badge.at * FPS);
  if (local < 0) return null;
  const p = popSpring(local);
  const r = BADGE_R;
  return (
    <div
      style={{
        position: "absolute",
        left: badge.x - r,
        top: badge.y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background: badge.win ? COLORS.green : COLORS.red,
        border: "7px solid #FFFFFF",
        boxSizing: "border-box",
        boxShadow: SHADOW,
        scale: p,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={badge.win ? "check" : "x"} size={r * 1.15} color="#FFFFFF" />
    </div>
  );
};

/** Wins / losses counter under the (slightly smaller) phone. */
const TallyView: React.FC<{ tally: Tally; badges: Badge[] }> = ({ tally, badges }) => {
  const frame = useGlobalFrame();
  const s = frame / FPS;
  const local = frame - Math.round((tally.at + 0.15) * FPS);
  if (local < 0) return null;
  const p = popSpring(local);
  const wins = Math.round(tally.wins * interpolate(local, [0, 0.5 * FPS], [0, 1], clamp));
  const losses = badges.filter((b) => !b.win && b.at <= s).length;
  const chip = (color: string, icon: "check" | "x", value: number, show: boolean) => (
    <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: show ? 1 : 0.25 }}>
      <div style={{ width: 76, height: 76, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name={icon} size={46} color="#FFFFFF" />
      </div>
      <span dir="ltr" style={{ unicodeBidi: "isolate", fontFamily: CAIRO, fontWeight: 900, fontSize: 84, color, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
        {value}
      </span>
    </div>
  );
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - 260,
        top: PHONE_TOP + PHONE_H * TALLY_SCALE + 40,
        width: 520,
        height: 140,
        borderRadius: 70,
        background: COLORS.card,
        boxShadow: SHADOW,
        scale: p,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-evenly",
        direction: "ltr",
      }}
    >
      {chip(COLORS.green, "check", wins, true)}
      {chip(COLORS.red, "x", losses, losses > 0)}
    </div>
  );
};

/**
 * A clean generic phone (black body, thin bezel, top pill, side buttons, long soft shadow).
 * The recording plays inside the screen at its original aspect ratio, never cropped.
 * Entrance: slides up from below the frame with a tilt (12 -> 0 deg, drawn flat as scaleY = cos so it never drops a frame). Idle: gentle 3 px float.
 * Focus: the camera zooms into the phone (ease-in-out 0.6 s), holds still and sharp, then zooms back out.
 * No blur filter is ever applied to the phone.
 */
export const PhoneClip: React.FC<ClipItem & { sceneEnd: number }> = (clip) => {
  const { at, sources, badges, sceneEnd, tally } = clip;
  const frame = useGlobalFrame();
  const { from } = useContext(SceneContext);
  const local = frame - Math.round(at * FPS);
  const p = local < 0 ? 0 : spring({ frame: local, fps: FPS, config: { damping: 15, stiffness: 120, mass: 0.9 } });
  const s = frame / FPS;
  const cam = phoneCamera(clip, s);
  const zoomed = cam.Z > 1.001;
  // Float only while the camera is at rest, in whole pixels.
  const float = Math.round(Math.sin((s - at) * 2.4) * 3 * (1 - cam.w));
  const enterY = Math.round((1 - p) * 1650);
  // Map frame coords at rest -> phone element: X = PHONE_LEFT + ox + Z * xLocal.
  const ox = cam.tx + (cam.Z - 1) * PHONE_LEFT;
  const oy = cam.ty + (cam.Z - 1) * PHONE_TOP + enterY + float;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, clipPath: zoomed ? `inset(${CLIP_TOP}px 0 0 0)` : undefined }}>
        <div
          style={{
            position: "absolute",
            left: PHONE_LEFT,
            top: PHONE_TOP,
            width: PHONE_W,
            height: PHONE_H,
            transformOrigin: "0 0",
            transform: `translate(${ox}px, ${oy}px) scale(${cam.Z})${p < 0.999 ? ` scaleY(${Math.cos((12 * (1 - p) * Math.PI) / 180).toFixed(4)})` : ""}`,
          }}
        >
          {/* side buttons */}
          <div style={{ position: "absolute", left: -6, top: 250, width: 6, height: 90, borderRadius: 3, background: "#1C1C22" }} />
          <div style={{ position: "absolute", left: -6, top: 370, width: 6, height: 150, borderRadius: 3, background: "#1C1C22" }} />
          <div style={{ position: "absolute", right: -6, top: 330, width: 6, height: 200, borderRadius: 3, background: "#1C1C22" }} />
          {/* body */}
          <div style={{ position: "absolute", inset: 0, borderRadius: 96, background: "#0B0B0F", boxShadow: SHADOW_DEEP }} />
          {/* screen: exact recording aspect ratio, nothing cut */}
          <div
            style={{
              position: "absolute",
              left: BEZEL,
              top: BEZEL,
              width: SCREEN_W,
              height: SCREEN_H,
              borderRadius: 82,
              overflow: "hidden",
              background: COLORS.clipBg,
            }}
          >
            <div style={{ position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H, transformOrigin: "0 0", transform: `scale(${K})` }}>
              {sources.map((src, i) => {
                const sF = Math.round(src.from * FPS);
                const next = sources[i + 1];
                const eF = next ? Math.round(next.from * FPS) + FADE : Math.round((sceneEnd + 1) * FPS);
                const fade = i === 0 ? 1 : interpolate(frame, [sF, sF + FADE], [0, 1], clamp);
                return (
                  <Sequence key={i} from={sF - from} durationInFrames={Math.max(1, eF - sF)} premountFor={45} style={{ opacity: fade }}>
                    {src.video ? (
                      <OffthreadVideo
                        src={staticFile(src.src)}
                        muted
                        trimBefore={Math.round(src.video.clipFrom * FPS)}
                        style={{ position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H, objectFit: "contain" }}
                      />
                    ) : (
                      <Img src={staticFile(src.src)} style={{ position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H, objectFit: "contain" }} />
                    )}
                  </Sequence>
                );
              })}
              {badges.map((b, i) => (
                <BadgeView key={i} badge={b} />
              ))}
            </div>
            {/* top pill */}
            <div style={{ position: "absolute", left: SCREEN_W / 2 - 70, top: 16, width: 140, height: 40, borderRadius: 20, background: "#000" }} />
          </div>
        </div>
      </div>
      {tally ? <TallyView tally={tally} badges={badges} /> : null}
    </>
  );
};
