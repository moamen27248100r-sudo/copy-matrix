import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Background } from "./components/Background";
import { ChannelBadge } from "./components/ChannelBadge";
import { Icon } from "./components/Icons";
import { CAIRO, COLORS, SHADOW, SHADOW_DEEP } from "./lib/theme";

/** Everything important stays inside the centre 1080 x 1350 area (y 285 - 1635). */
const SAFE_TOP = 285;

const SRC_W = 880;
const SRC_H = 1920;
const LIST = "clips/stills/c2-list10.png";
const rowY = (i: number) => 291 + 118.4 * i;

type Mark = { y: number; win: boolean };

/** A still phone with one frame of the recording, uncropped at its original aspect ratio. */
const StaticPhone: React.FC<{ cx: number; top: number; h: number; rotate?: number; src: string; marks?: Mark[] }> = ({
  cx,
  top,
  h,
  rotate = 0,
  src,
  marks = [],
}) => {
  const bezel = Math.round(h * 0.009) + 6;
  const sh = h - bezel * 2;
  const sw = Math.round((sh * SRC_W) / SRC_H);
  const w = sw + bezel * 2;
  const k = sw / SRC_W;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top, width: w, height: h, rotate: `${rotate}deg` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.13, background: "#0B0B0F", boxShadow: SHADOW_DEEP }} />
      <div style={{ position: "absolute", left: bezel, top: bezel, width: sw, height: sh, borderRadius: w * 0.11, overflow: "hidden", background: "#000" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: SRC_W, height: SRC_H, transformOrigin: "0 0", transform: `scale(${k})` }}>
          <Img src={staticFile(src)} style={{ width: SRC_W, height: SRC_H, objectFit: "contain" }} />
          {marks.map((m, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 450 - 54,
                top: m.y - 54,
                width: 108,
                height: 108,
                borderRadius: "50%",
                background: m.win ? COLORS.green : COLORS.red,
                border: "7px solid #FFFFFF",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name={m.win ? "check" : "x"} size={62} color="#FFFFFF" />
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: sw / 2 - 60, top: 14, width: 120, height: 34, borderRadius: 17, background: "#000" }} />
      </div>
    </div>
  );
};

const Word: React.FC<{ size: number; color: string; weight?: 700 | 900; children: React.ReactNode; ltr?: boolean }> = ({
  size,
  color,
  weight = 900,
  children,
  ltr,
}) => (
  <span
    dir={ltr ? "ltr" : "rtl"}
    style={{ fontFamily: CAIRO, fontWeight: weight, fontSize: size, color, lineHeight: 1.05, unicodeBidi: "isolate", whiteSpace: "nowrap" }}
  >
    {children}
  </span>
);

const Centered: React.FC<{ top: number; children: React.ReactNode; gap?: number }> = ({ top, children, gap = 0 }) => (
  <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", gap }}>
    {children}
  </div>
);

/** Design 1: "أرباح 80% بالأسبوع" + phone with the real Profit row magnified. */
export const Thumbnail1: React.FC = () => {
  const ROW = 1568; // "Profit 176 165.68" in the recording
  const CARD_H = 64;
  return (
    <AbsoluteFill>
      <Background />
      <Centered top={SAFE_TOP + 20}>
        <ChannelBadge inline size={44} />
      </Centered>
      <Centered top={SAFE_TOP + 105}>
        <Word size={130} color={COLORS.ink}>أرباح</Word>
        <Word size={290} color={COLORS.blue} ltr>
          80%
        </Word>
        <Word size={130} color={COLORS.ink}>بالأسبوع</Word>
      </Centered>
      <StaticPhone cx={540} top={1040} h={980} rotate={-5} src={LIST} />
      {/* magnified real "Profit" row from the recording, sharp at 1:1 */}
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 1360,
          width: 900,
          height: CARD_H,
          borderRadius: 32,
          background: "#000",
          border: "5px solid #FFFFFF",
          boxSizing: "border-box",
          boxShadow: SHADOW_DEEP,
          overflow: "hidden",
        }}
      >
        <Img src={staticFile(LIST)} style={{ position: "absolute", left: 4, top: CARD_H / 2 - 5 - ROW - 2, width: SRC_W, height: SRC_H }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 990 - 70,
          top: 1330 - 58,
          width: 96,
          height: 96,
          borderRadius: "50%",
          background: COLORS.green,
          boxShadow: SHADOW,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name="up" size={58} color="#FFFFFF" />
      </div>
    </AbsoluteFill>
  );
};

/** Design 2: "نسبة نجاح 80%" + the real trade list marked 8 wins / 2 losses. */
export const Thumbnail2: React.FC = () => {
  const marks: Mark[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ({ y: rowY(i) + 2, win: i !== 0 && i !== 8 }));
  return (
    <AbsoluteFill>
      <Background />
      <Centered top={SAFE_TOP + 20}>
        <ChannelBadge inline size={44} />
      </Centered>
      <Centered top={SAFE_TOP + 115}>
        <Word size={140} color={COLORS.ink}>نسبة نجاح</Word>
        <Word size={300} color={COLORS.blue} ltr>
          80%
        </Word>
      </Centered>
      <StaticPhone cx={540} top={880} h={1000} src={LIST} marks={marks} />
      <div
        style={{
          position: "absolute",
          left: 540 - 280,
          top: 1490,
          width: 560,
          height: 140,
          borderRadius: 70,
          background: COLORS.card,
          boxShadow: SHADOW_DEEP,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-evenly",
          direction: "ltr",
        }}
      >
        {[
          { c: COLORS.green, i: "check" as const, n: 8 },
          { c: COLORS.red, i: "x" as const, n: 2 },
        ].map((t) => (
          <div key={t.i} style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 84, height: 84, borderRadius: "50%", background: t.c, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name={t.i} size={50} color="#FFFFFF" />
            </div>
            <Word size={92} color={t.c} ltr>
              {t.n}
            </Word>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
