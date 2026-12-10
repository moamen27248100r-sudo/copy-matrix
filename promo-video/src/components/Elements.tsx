import React from "react";
import { interpolate } from "remotion";
import type {
  ArrowItem, BarsItem, CardItem, CounterItem, GaugeItem, LineChartItem, PillItem, PulseItem,
  RatioItem, ScanItem, StrikeItem, TileItem,
} from "../types";
import { useGlobalFrame } from "../lib/scene-context";
import { clamp, entrance, popSpring, smoothSpring, velocityBlur } from "../lib/anim";
import { countText } from "../lib/count";
import { fitSize } from "../lib/text";
import { CAIRO, COLORS, FPS, glassStyle, HEIGHT, toneColor, WIDTH } from "../lib/theme";
import { Icon } from "./Icons";
import { LineDraw } from "./LineDraw";

/** Spring pop (0 -> 1.1 -> 1) with a velocity-based motion blur. */
const usePop = (at: number, distance = 300) => {
  const frame = useGlobalFrame();
  const start = Math.round(at * FPS);
  const local = frame - start;
  const p = local < 0 ? 0 : popSpring(local);
  const blur = local < 0 ? 0 : velocityBlur((f) => popSpring(f - start), frame, distance, 16);
  return { visible: local >= 0, p, blur, local, frame };
};

const blurCss = (b: number) => (b > 0.3 ? `blur(${b.toFixed(2)}px)` : undefined);

export const GlassCard: React.FC<CardItem> = ({ icon, x, y, size = 200, at, tone = "blue" }) => {
  const { visible, p, blur } = usePop(at, size * 1.4);
  if (!visible) {
    return null;
  }
  const c = toneColor(tone);
  return (
    <div
      style={{
        ...glassStyle,
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: 28,
        scale: p,
        filter: blurCss(blur),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: `${glassStyle.boxShadow}, 0 0 40px ${c}33`,
      }}
    >
      <Icon name={icon} size={size * 0.5} color={c} />
    </div>
  );
};

export const Tile: React.FC<TileItem> = ({ x, y, w, h, at, tone = "blue", text, num, size = 96 }) => {
  const { visible, p, blur, frame } = usePop(at, w);
  if (!visible) {
    return null;
  }
  const c = toneColor(tone);
  const label = num ? countText(num, frame) : text ?? "";
  const fs = fitSize(num ? `${num.prefix ?? ""}${num.to}${num.suffix ?? ""}` : label, size, w - 40);
  return (
    <div
      dir="ltr"
      style={{
        ...glassStyle,
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: 28,
        scale: p,
        filter: blurCss(blur),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: CAIRO,
        fontWeight: 900,
        fontSize: fs,
        color: c,
        textShadow: `0 0 18px ${c}AA`,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {label}
    </div>
  );
};

/** One circle per trade: empty first, then filled green ✓ (win) or red ✗ (loss) one by one. RTL. */
export const Ratio: React.FC<RatioItem> = ({ x, y, gap, size, at, marks }) => {
  const frame = useGlobalFrame();
  const n = marks.length;
  const width = (n - 1) * gap;
  return (
    <>
      {marks.map((m, i) => {
        const cx = x + width / 2 - i * gap; // first circle on the right
        const appear = frame - Math.round((at + i * 0.05) * FPS);
        if (appear < 0) {
          return null;
        }
        const fillLocal = frame - Math.round(m.at * FPS);
        const filled = fillLocal >= 0;
        const fp = filled ? popSpring(fillLocal) : 0;
        const c = m.win ? COLORS.green : COLORS.red;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx - size / 2,
              top: y - size / 2,
              width: size,
              height: size,
              borderRadius: "50%",
              scale: interpolate(popSpring(appear), [0, 1], [0, 1]) * (filled ? interpolate(fp, [0, 1], [0.6, 1]) : 1),
              border: filled ? `2px solid ${c}` : "2px solid rgba(255,255,255,0.22)",
              background: filled ? `${c}2E` : "rgba(16,37,82,0.6)",
              boxShadow: filled ? `0 0 26px ${c}88` : undefined,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {filled ? <Icon name={m.win ? "check" : "x"} size={size * 0.55} color={c} /> : null}
          </div>
        );
      })}
    </>
  );
};

export const NeonPill: React.FC<PillItem> = ({ x = WIDTH / 2, y, at, text, num }) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(at * FPS) + 1;
  if (local < 0) {
    return null;
  }
  const e = entrance(local);
  const numText = num ? countText(num, frame) : "";
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: "-50% -50%",
        scale: e.scale,
        opacity: e.opacity,
        filter: blurCss(e.blur),
        padding: "18px 54px",
        borderRadius: 999,
        border: `2px solid ${COLORS.blue}`,
        background: "rgba(16,37,82,0.55)",
        boxShadow: `0 0 30px ${COLORS.blue}99, inset 0 0 22px ${COLORS.blue}44`,
        fontFamily: CAIRO,
        fontWeight: 800,
        fontSize: 64,
        lineHeight: 1.25,
        color: COLORS.white,
        whiteSpace: "nowrap",
        display: "flex",
        gap: 22,
        alignItems: "center",
      }}
    >
      {num ? (
        <span dir="ltr" style={{ unicodeBidi: "isolate", color: COLORS.blue, fontWeight: 900, textShadow: `0 0 16px ${COLORS.blue}` }}>
          {numText}
        </span>
      ) : null}
      <span>{text}</span>
    </div>
  );
};

export const LineChart: React.FC<LineChartItem> = ({ x, y, w, h, at, dur }) => {
  const frame = useGlobalFrame();
  const pts = [0, 0.12, 0.08, 0.3, 0.24, 0.46, 0.4, 0.62, 0.7, 0.66, 0.86, 1].map((v, i, arr) => [
    x + (w * i) / (arr.length - 1),
    y + h - v * h,
  ]);
  const d = pts.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const length = pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
  const prog = interpolate(frame, [at * FPS, (at + dur) * FPS], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  if (prog <= 0) {
    return null;
  }
  const headIdx = prog * (pts.length - 1);
  const i0 = Math.floor(headIdx);
  const i1 = Math.min(pts.length - 1, i0 + 1);
  const f = headIdx - i0;
  const hx = pts[i0][0] + (pts[i1][0] - pts[i0][0]) * f;
  const hy = pts[i0][1] + (pts[i1][1] - pts[i0][1]) * f;
  const area = `${d} L ${x + w} ${y + h} L ${x} ${y + h} Z`;
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="lc-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={COLORS.blue} stopOpacity="0.35" />
          <stop offset="1" stopColor={COLORS.blue} stopOpacity="0" />
        </linearGradient>
        <clipPath id="lc-clip">
          <rect x={x} y={y - 40} width={hx - x} height={h + 80} />
        </clipPath>
      </defs>
      <path d={area} fill="url(#lc-fill)" clipPath="url(#lc-clip)" />
      <path
        d={d}
        fill="none"
        stroke={COLORS.blue}
        strokeWidth={6}
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeDasharray={length}
        strokeDashoffset={length * (1 - prog)}
        style={{ filter: `drop-shadow(0 0 12px ${COLORS.blue})` }}
      />
      <circle cx={hx} cy={hy} r={14 + Math.sin(frame / 4) * 3} fill={COLORS.white} style={{ filter: `drop-shadow(0 0 16px ${COLORS.blue})` }} />
    </svg>
  );
};

export const Bars: React.FC<BarsItem> = ({ x, y, w, h, at, values }) => {
  const frame = useGlobalFrame();
  const n = values.length;
  const gap = 34;
  const bw = (w - gap * (n - 1)) / n;
  const tops: [number, number][] = [];
  const bars = values.map((v, i) => {
    const local = frame - Math.round((at + i * 0.12) * FPS);
    const p = local < 0 ? 0 : popSpring(local);
    const bh = v * h * p;
    // Time axis reads left to right like every price chart: growth goes up to the right.
    const bx = x + i * (bw + gap);
    tops.push([bx + bw / 2, y + h - v * h]);
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: bx,
          top: y + h - bh,
          width: bw,
          height: Math.max(0, bh),
          borderRadius: "18px 18px 6px 6px",
          background: `linear-gradient(180deg, ${COLORS.blue} 0%, ${COLORS.blue}33 100%)`,
          boxShadow: `0 0 30px ${COLORS.blue}66`,
          border: `1px solid ${COLORS.glassBorder}`,
        }}
      />
    );
  });
  const ordered = tops;
  const d = ordered.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${(p[1] - 40).toFixed(1)}`).join(" ");
  const length = ordered.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - ordered[i - 1][0], p[1] - ordered[i - 1][1]) : 0), 0);
  return (
    <>
      {bars}
      <LineDraw d={d} length={length} at={at + n * 0.12 + 0.1} width={5} />
    </>
  );
};

export const Gauge: React.FC<GaugeItem> = ({ cx, cy, r, pct, at }) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(at * FPS);
  if (local < -10) {
    return null;
  }
  const appear = popSpring(Math.max(0, local + 10));
  const p = interpolate(frame, [at * FPS, (at + 0.8) * FPS], [0, pct], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const circ = 2 * Math.PI * r;
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", left: 0, top: 0, opacity: appear }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth={26} />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={COLORS.blue}
        strokeWidth={26}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - p)}
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ filter: `drop-shadow(0 0 18px ${COLORS.blue})` }}
      />
      {Array.from({ length: 40 }).map((_, i) => {
        const a = (i / 40) * Math.PI * 2;
        const on = i / 40 <= p;
        return (
          <line
            key={i}
            x1={cx + Math.cos(a) * (r - 46)}
            y1={cy + Math.sin(a) * (r - 46)}
            x2={cx + Math.cos(a) * (r - 30)}
            y2={cy + Math.sin(a) * (r - 30)}
            stroke={on ? COLORS.blue : "rgba(255,255,255,0.15)"}
            strokeWidth={4}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

/** A glowing dot travelling along a straight line, looping while visible. */
export const Pulse: React.FC<PulseItem> = ({ from, to, at, dur, tone = "blue" }) => {
  const frame = useGlobalFrame();
  const local = frame / FPS - at;
  if (local < 0) {
    return null;
  }
  const t = (local % dur) / dur;
  const e = t * t * (3 - 2 * t);
  const c = toneColor(tone);
  return (
    <div
      style={{
        position: "absolute",
        left: from[0] + (to[0] - from[0]) * e - 12,
        top: from[1] + (to[1] - from[1]) * e - 12,
        width: 24,
        height: 24,
        borderRadius: "50%",
        background: COLORS.white,
        boxShadow: `0 0 18px 6px ${c}`,
        opacity: Math.sin(Math.PI * t),
      }}
    />
  );
};

/** Horizontal scan line sweeping down a region (screen coordinates). */
export const Scan: React.FC<ScanItem> = ({ x, w, y1, y2, at, until }) => {
  const frame = useGlobalFrame();
  const s = frame / FPS;
  if (s < at || s > until) {
    return null;
  }
  const t = ((s - at) % 1.4) / 1.4;
  const e = t * t * (3 - 2 * t);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        width: w,
        top: y1 + (y2 - y1) * e,
        height: 4,
        borderRadius: 2,
        background: `linear-gradient(90deg, transparent, ${COLORS.blue}, transparent)`,
        boxShadow: `0 0 24px ${COLORS.blue}`,
        opacity: Math.sin(Math.PI * t),
      }}
    />
  );
};

export const Strike: React.FC<StrikeItem> = ({ x1, x2, y, at }) => (
  <LineDraw d={`M ${x2} ${y} L ${x1} ${y}`} length={Math.abs(x2 - x1)} at={at} width={10} />
);

/** "✓ n | ✗ m" counter that adds up wins / losses as they are marked. */
export const Counter: React.FC<CounterItem> = ({ x, y, at, wins, losses }) => {
  const { visible, p, frame } = usePop(at);
  if (!visible) {
    return null;
  }
  const s = frame / FPS;
  const w = wins.filter((t) => t <= s).length;
  const l = losses.filter((t) => t <= s).length;
  const bump = (times: number[]) => {
    const last = [...times].reverse().find((t) => t <= s);
    if (last === undefined) {
      return 1;
    }
    return interpolate(frame - last * FPS, [0, 4, 10], [1, 1.25, 1], clamp);
  };
  const part = (n: number, ok: boolean, sc: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 14, scale: sc }}>
      <div
        style={{
          width: 54,
          height: 54,
          borderRadius: "50%",
          background: ok ? COLORS.green : COLORS.red,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 18px ${ok ? COLORS.green : COLORS.red}`,
        }}
      >
        <Icon name={ok ? "check" : "x"} size={32} color={COLORS.white} />
      </div>
      <span style={{ fontSize: 64, fontWeight: 900, color: ok ? COLORS.green : COLORS.red, fontVariantNumeric: "tabular-nums" }}>{n}</span>
    </div>
  );
  return (
    <div
      dir="rtl"
      style={{
        ...glassStyle,
        position: "absolute",
        left: x,
        top: y,
        translate: "-50% -50%",
        scale: p,
        borderRadius: 999,
        padding: "8px 40px",
        display: "flex",
        gap: 46,
        alignItems: "center",
        fontFamily: CAIRO,
        zIndex: 5,
      }}
    >
      {part(w, true, bump(wins))}
      <div style={{ width: 2, height: 56, background: COLORS.glassBorder }} />
      {part(l, false, bump(losses))}
    </div>
  );
};

/** Down arrow that draws itself and then bobs. */
export const ArrowDown: React.FC<ArrowItem> = ({ x, y1, y2, at, until }) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(at * FPS);
  const out = until === undefined ? 1 : interpolate(frame, [until * FPS, (until + 0.2) * FPS], [1, 0], clamp);
  if (local < 0 || out <= 0) {
    return null;
  }
  const p = smoothSpring(local, 14);
  const bob = Math.sin(local / 6) * 10 * p;
  const end = y1 + (y2 - y1) * p;
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", left: 0, top: bob, overflow: "visible", opacity: out }}>
      <g style={{ filter: `drop-shadow(0 0 12px ${COLORS.blue})` }} stroke={COLORS.blue} strokeWidth={10} strokeLinecap="round" fill="none">
        <path d={`M ${x} ${y1} L ${x} ${end}`} />
        {p > 0.6 ? <path d={`M ${x - 40} ${end - 40} L ${x} ${end} L ${x + 40} ${end - 40}`} /> : null}
      </g>
    </svg>
  );
};
