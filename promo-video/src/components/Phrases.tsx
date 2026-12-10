import React, { useContext } from "react";
import type { Page, Phrase, Token } from "../types";
import { SceneContext, useGlobalFrame } from "../lib/scene-context";
import { entrance, exitUp } from "../lib/anim";
import { countText, finalNum } from "../lib/count";
import { estimateWidth, fitSize, isLatin } from "../lib/text";
import { CAIRO, COLORS, FPS, SAFE, SAFE_W } from "../lib/theme";

/** Words of a phrase appear one after another, this far apart (s). */
const STAGGER = 0.07;
const MAX_W = SAFE_W - 40;
const GAP = 0.3;

const isBig = (t: Token) => Boolean(t.hero || t.num || t.accent);
const weightOf = (t: Token): 700 | 900 => (isBig(t) ? 900 : 700);
const finalText = (t: Token) => (t.num ? finalNum(t.num) : t.text);

type Laid = { token: Token; size: number; width: number };
type Line = Laid[];

/** Greedy RTL line breaking of one phrase (keeps phrase order). */
const breakLines = (tokens: Laid[]): Line[] => {
  const lines: Line[] = [[]];
  let w = 0;
  for (const t of tokens) {
    const add = t.width + (lines[lines.length - 1].length ? t.size * GAP : 0);
    if (w + add > MAX_W && lines[lines.length - 1].length) {
      lines.push([t]);
      w = t.width;
    } else {
      lines[lines.length - 1].push(t);
      w += add;
    }
  }
  return lines;
};

const layout = (phrase: Phrase, small: number, hero: number, k: number): Line[] =>
  breakLines(
    phrase.map((token) => {
      const wanted = Math.max(56, Math.round((isBig(token) ? hero : small) * k));
      const size = fitSize(finalText(token), wanted, MAX_W, 56, weightOf(token));
      return { token, size, width: estimateWidth(finalText(token), size, weightOf(token)) };
    }),
  );

const lineHeight = (l: Line) => Math.max(...l.map((t) => t.size)) * 1.25;

const Word: React.FC<{ laid: Laid; showAt: number }> = ({ laid, showAt }) => {
  const frame = useGlobalFrame();
  const { token, size } = laid;
  // A number appears only when it is spoken (never a lonely "0" waiting on screen).
  const appearAt = token.num ? Math.max(showAt, token.num.at - 0.05) : showAt;
  const local = frame - Math.round(appearAt * FPS);
  const visible = local >= 0;
  const e = entrance(Math.max(0, local));
  // Emphasis when the word is actually spoken (if it appeared earlier with its phrase).
  const spoken = frame / FPS - token.at;
  const bump = token.at - appearAt > 0.12 && spoken >= 0 && spoken < 0.3 ? Math.sin((Math.PI * spoken) / 0.3) * 0.06 : 0;
  const text = token.num ? countText(token.num, frame) : token.text;
  const color = token.num || token.accent ? COLORS.blue : token.hero ? COLORS.ink : COLORS.taupe;
  return (
    <span
      dir={token.num || isLatin(text) ? "ltr" : "rtl"}
      style={{
        display: "inline-block",
        unicodeBidi: "isolate",
        opacity: visible ? e.opacity : 0,
        scale: (visible ? e.scale : 0.8) + bump,
        filter: visible && e.blur > 0.2 ? `blur(${e.blur.toFixed(2)}px)` : undefined,
        fontWeight: weightOf(token),
        fontSize: size,
        color,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {text}
    </span>
  );
};

/**
 * Pages of meaningful 2-4 word phrases inside a vertical band, centred, RTL.
 * A phrase appears complete (fast word stagger) when its first word is spoken; the key word
 * pulses when it is spoken. Pages leave with a quick blur-out upward.
 */
export const Phrases: React.FC<{
  pages: Page[];
  region: { top: number; bottom: number };
  small: number;
  hero: number;
}> = ({ pages, region, small, hero }) => {
  const frame = useGlobalFrame();
  const { textHold } = useContext(SceneContext);
  const height = region.bottom - region.top;
  return (
    <>
      {pages.map((page, i) => {
        const next = pages[i + 1];
        const inF = Math.round(page.at * FPS) - 2;
        const outF = next ? Math.round(next.at * FPS) - Math.round(0.25 * FPS) : Infinity;
        if (frame < inF || frame >= outF + Math.round(0.25 * FPS)) {
          return null;
        }
        const ex = frame >= outF ? exitUp(frame - outF) : { opacity: 1, blur: 0, dy: 0 };
        // Auto-fit: shrink until all lines of all phrases fit the band.
        let k = 1;
        let laid = page.phrases.map((p) => layout(p, small, hero, k));
        const total = () => laid.flat().reduce((s, l) => s + lineHeight(l), 0) + (laid.length - 1) * 16;
        while (total() > height && k > 0.4) {
          k -= 0.05;
          laid = page.phrases.map((p) => layout(p, small, hero, k));
        }
        let idx = 0;
        return (
          <div
            key={i}
            dir="rtl"
            lang="ar"
            style={{
              position: "absolute",
              left: SAFE.left,
              width: SAFE_W,
              top: region.top,
              height,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: 16,
              fontFamily: CAIRO,
              opacity: ex.opacity * (textHold?.opacity ?? 1),
              translate: `0 ${ex.dy - (textHold?.ty ?? 0)}px`,
              filter: ex.blur > 0.2 ? `blur(${ex.blur.toFixed(2)}px)` : undefined,
            }}
          >
            {laid.map((lines, pi) => (
              <div key={pi} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                {lines.map((line, li) => (
                  <div
                    key={li}
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      alignItems: "baseline",
                      justifyContent: "center",
                      gap: Math.min(...line.map((t) => t.size)) * GAP,
                      lineHeight: 1.25,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {line.map((t, ti) => {
                      const showAt = page.at + STAGGER * idx++;
                      return <Word key={ti} laid={t} showAt={showAt} />;
                    })}
                  </div>
                ))}
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
};

