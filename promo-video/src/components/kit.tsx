import React from "react";
import { interpolate } from "remotion";
import { useGlobalFrame } from "../lib/scene-context";
import { clamp, easeOut, entrance, popSpring, span } from "../lib/anim";
import { countText } from "../lib/count";
import type { NumSpec, PillItem } from "../types";
import { CAIRO, COLORS, FPS, SHADOW, STROKE, WIDTH } from "../lib/theme";
import { Icon } from "./Icons";

/** Entrance of any illustration part: spring scale 0.85 -> 1, blur 12 -> 0, rise 30 px. */
export const usePop = (at: number) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(at * FPS);
  const p = local < 0 ? 0 : popSpring(local);
  const t = interpolate(local, [0, 0.3 * FPS], [0, 1], { ...clamp, easing: easeOut });
  return { visible: local >= 0, p, t, frame, local };
};

const popStyle = (p: number, t: number): React.CSSProperties => ({
  opacity: t,
  scale: 0.85 + 0.15 * p,
  translate: `0 ${(1 - t) * 30}px`,
  filter: t < 0.98 ? `blur(${(12 * (1 - t)).toFixed(2)}px)` : undefined,
});

/** Absolutely positioned group, centred on (x, y), that pops in at `at`. */
export const Pop: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ x, y, w, h, at, style, children }) => {
  const { visible, p, t } = usePop(at);
  if (!visible) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, ...popStyle(p, t), ...style }}>
      {children}
    </div>
  );
};

/** White card, radius 28, soft long shadow. */
export const Card: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  radius?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ radius = 28, style, children, ...rest }) => (
  <Pop {...rest} style={{ background: COLORS.card, borderRadius: radius, boxShadow: SHADOW, ...style }}>
    {children}
  </Pop>
);

/** Full-size SVG layer inside a card / group. */
export const Svg: React.FC<{ w: number; h: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({
  w,
  h,
  children,
  style,
}) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

/** 0..1 drawing progress (in-out cubic) for a path that starts at `at` and lasts `dur` s. */
export const useDraw = (at: number, dur: number) => span(useGlobalFrame(), at, dur);

/** Path that draws itself (stroke-dashoffset). */
export const DrawPath: React.FC<{
  d: string;
  length: number;
  progress: number;
  color?: string;
  width?: number;
  dash?: string;
}> = ({ d, length, progress, color = COLORS.ink, width = STROKE, dash }) =>
  progress <= 0 ? null : (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dash ?? `${length} ${length}`}
      strokeDashoffset={dash ? undefined : length * (1 - progress)}
      opacity={dash ? progress : 1}
    />
  );

/** Total length of a polyline. */
export const polyLength = (pts: number[][]) =>
  pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
export const polyD = (pts: number[][]) => pts.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");

/** Point at progress 0..1 along a polyline (for moving heads / pulses). */
export const pointAt = (pts: number[][], progress: number) => {
  const total = polyLength(pts);
  let dist = total * Math.min(1, Math.max(0, progress));
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (dist <= seg) {
      const f = seg ? dist / seg : 0;
      return {
        x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f,
        y: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f,
        angle: Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]),
      };
    }
    dist -= seg;
  }
  const n = pts.length - 1;
  return { x: pts[n][0], y: pts[n][1], angle: Math.atan2(pts[n][1] - pts[n - 1][1], pts[n][0] - pts[n - 1][0]) };
};

/** Gear outline centred on 0,0. */
export const gearPath = (r: number, teeth: number, tooth = r * 0.2) => {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const corners = [
      [a - step * 0.5, r - tooth * 0.35],
      [a - step * 0.22, r - tooth * 0.35],
      [a - step * 0.14, r + tooth * 0.65],
      [a + step * 0.14, r + tooth * 0.65],
      [a + step * 0.22, r - tooth * 0.35],
    ];
    for (const [ang, rad] of corners) {
      pts.push(`${(Math.cos(ang) * rad).toFixed(1)} ${(Math.sin(ang) * rad).toFixed(1)}`);
    }
  }
  return `M ${pts.join(" L ")} Z`;
};

/** Gear graphic (blue or ink) rotating by `angle` degrees. */
export const Gear: React.FC<{ x: number; y: number; r: number; teeth: number; angle: number; color: string }> = ({
  x,
  y,
  r,
  teeth,
  angle,
  color,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <path d={gearPath(r, teeth)} fill={color} />
    <circle r={r * 0.42} fill={COLORS.card} />
    <circle r={r * 0.18} fill={color} />
  </g>
);

/** White circle with a green check or red X (wins / losses). */
export const MarkBadge: React.FC<{ x: number; y: number; size: number; at: number; win: boolean }> = ({ x, y, size, at, win }) => {
  const { visible, p } = usePop(at);
  if (!visible) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: "50%",
        background: COLORS.card,
        boxShadow: SHADOW,
        scale: p,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={win ? "check" : "x"} size={size * 0.55} color={win ? COLORS.green : COLORS.red} />
    </div>
  );
};

/** Simple flat person: head + shoulders. */
export const Person: React.FC<{ x: number; y: number; s: number; color: string; tilt?: number }> = ({ x, y, s, color, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -80 120 C -80 50 -45 22 0 22 C 45 22 80 50 80 120 Z" fill={color} />
    <g transform={`rotate(${tilt} 0 -10)`}>
      <circle cx={0} cy={-38} r={44} fill={color} />
    </g>
  </g>
);

/** Text inside an illustration (never below 56 px). */
export const Label: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  weight?: 700 | 900;
  style?: React.CSSProperties;
}> = ({ children, size = 64, color = COLORS.ink, weight = 900, style }) => (
  <span
    dir="ltr"
    style={{
      fontFamily: CAIRO,
      fontWeight: weight,
      fontSize: Math.max(56, size),
      color,
      lineHeight: 1.1,
      whiteSpace: "nowrap",
      fontVariantNumeric: "tabular-nums",
      unicodeBidi: "isolate",
      ...style,
    }}
  >
    {children}
  </span>
);

export const Count: React.FC<{ num: NumSpec }> = ({ num }) => <>{countText(num, useGlobalFrame())}</>;

/** Centred white pill with a counting blue number, used over clips. */
export const Pill: React.FC<PillItem> = ({ y, at, text, num }) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(at * FPS) + 1;
  if (local < 0) return null;
  const e = entrance(local);
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        left: WIDTH / 2,
        top: y,
        translate: "-50% -50%",
        scale: e.scale,
        opacity: e.opacity,
        filter: e.blur > 0.3 ? `blur(${e.blur.toFixed(2)}px)` : undefined,
        padding: "16px 52px",
        borderRadius: 999,
        background: COLORS.card,
        boxShadow: SHADOW,
        fontFamily: CAIRO,
        fontWeight: 700,
        fontSize: 64,
        lineHeight: 1.25,
        color: COLORS.ink,
        whiteSpace: "nowrap",
        display: "flex",
        gap: 22,
        alignItems: "center",
      }}
    >
      {num ? (
        <span dir="ltr" style={{ unicodeBidi: "isolate", color: COLORS.blue, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>
          {countText(num, frame)}
        </span>
      ) : null}
      <span>{text}</span>
    </div>
  );
};
