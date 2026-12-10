import React from "react";
import { interpolate } from "remotion";
import { useGlobalFrame } from "../lib/scene-context";
import { clamp, easeOut, popSpring, smoothSpring } from "../lib/anim";
import { COLORS, FPS, HEIGHT, TAJAWAL, WIDTH } from "../lib/theme";

const QUERY = "XAUUSD";
const ROWS = [
  { sym: "XAUUSD", name: "Gold vs US Dollar" },
  { sym: "XAUEUR", name: "Gold vs Euro" },
  { sym: "XAGUSD", name: "Silver vs US Dollar" },
];

/**
 * Generic dark trading interface (no real brand): types a symbol, results appear
 * one by one, a cursor moves and clicks "شراء". Slow 3D tilt rotateX 8 -> 0 + push-in.
 */
export const UIMockup: React.FC<{
  at: number;
  until: number;
  typeAt: number;
  clickAt: number;
  y?: number;
}> = ({ at, until, typeAt, clickAt, y = 170 }) => {
  const frame = useGlobalFrame();
  const s = Math.round(at * FPS);
  const enter = popSpring(frame - s);
  const tilt = smoothSpring(frame - s, Math.round((until - at) * FPS));
  const typed = Math.max(
    0,
    Math.min(QUERY.length, Math.floor((frame - typeAt * FPS) / 3) + 1),
  );
  const resultsAt = typeAt + (QUERY.length * 3) / FPS;
  const clickF = Math.round(clickAt * FPS);

  // Cursor path: from bottom-right to the first result, then to the buy button.
  const toRow = smoothSpring(frame - Math.round((resultsAt + 0.05) * FPS), 12);
  const toBtn = smoothSpring(frame - (clickF - 12), 12);
  const cx = interpolate(toBtn, [0, 1], [interpolate(toRow, [0, 1], [380, 120]), 230]);
  const cy = interpolate(toBtn, [0, 1], [interpolate(toRow, [0, 1], [620, -70]), 380]);
  const press = interpolate(frame - clickF, [0, 3, 8], [1, 0.82, 1], clamp);
  const ripple = interpolate(frame - clickF, [0, 12], [0, 1], clamp);

  const W = 900;
  const H = 1080;
  return (
    <div
      style={{
        position: "absolute",
        left: WIDTH / 2,
        top: HEIGHT / 2 + y,
        width: W,
        height: H,
        translate: `-50% calc(-50% + ${(1 - enter) * 600}px)`,
        transform: `perspective(1800px) rotateX(${interpolate(tilt, [0, 1], [8, 0])}deg) scale(${interpolate(tilt, [0, 1], [1, 1.05])})`,
        opacity: interpolate(frame - s, [0, 4], [0, 1], clamp),
        borderRadius: 40,
        background: "#17171D",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 60px 120px rgba(0,0,0,0.55)",
        fontFamily: TAJAWAL,
        color: COLORS.white,
        overflow: "hidden",
      }}
    >
      {/* top bar */}
      <div style={{ display: "flex", gap: 14, padding: "34px 40px" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 18, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.18)" }} />
        ))}
      </div>
      {/* search box */}
      <div
        style={{
          margin: "0 40px",
          height: 110,
          borderRadius: 26,
          background: "#202029",
          border: `2px solid ${typed > 0 ? COLORS.blue : "rgba(255,255,255,0.1)"}`,
          boxShadow: typed > 0 ? "0 0 30px rgba(30,91,255,0.35)" : undefined,
          display: "flex",
          alignItems: "center",
          padding: "0 36px",
          gap: 24,
          direction: "ltr",
        }}
      >
        <svg width={46} height={46} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={2.4} strokeLinecap="round">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5 L21 21" />
        </svg>
        <span style={{ fontSize: 54, fontWeight: 700, letterSpacing: 2 }}>
          {QUERY.slice(0, typed)}
          <span style={{ opacity: Math.floor(frame / 8) % 2 === 0 ? 1 : 0, color: COLORS.blue }}>|</span>
        </span>
      </div>
      {/* results */}
      <div style={{ padding: "30px 40px 0", direction: "ltr" }}>
        {ROWS.map((r, i) => {
          const rf = frame - Math.round((resultsAt + i * 0.15) * FPS);
          if (rf < 0) {
            return null;
          }
          const rp = popSpring(rf);
          const selected = i === 0 && frame >= clickF - 14;
          return (
            <div
              key={r.sym}
              style={{
                height: 130,
                marginBottom: 18,
                borderRadius: 24,
                background: selected ? "rgba(30,91,255,0.16)" : "#1E1E26",
                border: selected ? `2px solid ${COLORS.blue}` : "2px solid transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 34px",
                opacity: interpolate(rf, [0, 5], [0, 1], clamp),
                translate: `${(1 - rp) * 60}px 0`,
                filter: rf < 6 ? `blur(${(6 - rf) * 1.5}px)` : undefined,
              }}
            >
              <div>
                <div style={{ fontSize: 46, fontWeight: 800 }}>{r.sym}</div>
                <div style={{ fontSize: 30, opacity: 0.55 }}>{r.name}</div>
              </div>
              <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="#8FB0FF" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 5 L16 12 L9 19" />
              </svg>
            </div>
          );
        })}
      </div>
      {/* buy button */}
      <div
        dir="rtl"
        lang="ar"
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          bottom: 60,
          height: 150,
          borderRadius: 30,
          background: COLORS.blue,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 64,
          fontWeight: 800,
          scale: press,
          opacity: interpolate(frame - Math.round(resultsAt * FPS), [0, 8], [0, 1], { ...clamp, easing: easeOut }),
          boxShadow: `0 0 ${40 + ripple * 40}px rgba(30,91,255,${0.6 - ripple * 0.4})`,
        }}
      >
        شراء
      </div>
      {/* cursor */}
      {frame >= Math.round(typeAt * FPS) ? (
        <svg
          width={70}
          height={70}
          viewBox="0 0 24 24"
          style={{
            position: "absolute",
            left: W / 2 + cx,
            top: H / 2 + cy,
            scale: frame >= clickF && frame < clickF + 6 ? 0.85 : 1,
            filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.5))",
          }}
        >
          <path d="M3 2 L20 12 L12.5 13.5 L16.5 21 L13.5 22.5 L9.5 15 L4 20 Z" fill="#fff" stroke="#111" strokeWidth={1} />
        </svg>
      ) : null}
    </div>
  );
};
