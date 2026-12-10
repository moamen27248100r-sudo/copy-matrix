import React from "react";
import { useGlobalFrame } from "../lib/scene-context";
import { entrance } from "../lib/anim";
import { CAIRO, FPS, WIDTH, HEIGHT } from "../lib/theme";

const LATIN = /[0-9%+×=−–A-Za-z]/;

export type WordProps = {
  text: string;
  /** Second (global timeline) the word is spoken. */
  at: number;
  /** Offset from the frame center, px. */
  x?: number;
  y?: number;
  size: number;
  color: string;
  weight?: number;
  glow?: boolean;
};

/** One kinetic word: appears exactly when spoken (blur/scale/opacity spring). */
export const Word: React.FC<WordProps> = ({
  text,
  at,
  x = 0,
  y = 0,
  size,
  color,
  weight = 900,
  glow = false,
}) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(at * FPS) + 1;
  if (local < 0) {
    return null;
  }
  const e = entrance(local);
  const isLatin = LATIN.test(text) && !/[؀-ۿ]/.test(text);
  return (
    <div
      dir={isLatin ? "ltr" : "rtl"}
      lang={isLatin ? undefined : "ar"}
      style={{
        position: "absolute",
        left: WIDTH / 2 + x,
        top: HEIGHT / 2 + y,
        translate: "-50% -50%",
        scale: e.scale,
        opacity: e.opacity,
        filter: e.blur > 0.2 ? `blur(${e.blur.toFixed(2)}px)` : undefined,
        fontFamily: CAIRO,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.15,
        color,
        whiteSpace: "nowrap",
        unicodeBidi: "isolate",
        textShadow: glow
          ? `0 0 ${size * 0.12}px ${color}AA, 0 0 ${size * 0.35}px ${color}66`
          : undefined,
      }}
    >
      {text}
    </div>
  );
};
