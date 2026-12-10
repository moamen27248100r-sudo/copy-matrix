import React from "react";
import type { Page, Phrase, Token } from "../types";
import { useGlobalFrame } from "../lib/scene-context";
import { entrance, exitUp } from "../lib/anim";
import { countText, finalNum } from "../lib/count";
import { fitSize, isLatin } from "../lib/text";
import { CAIRO, COLORS, FPS, SAFE, SAFE_W } from "../lib/theme";

const tokenFinal = (t: Token) => (t.num ? finalNum(t.num) : t.text);

type Row = { tokens: Token[]; hero: boolean; size: number };

/** Split a phrase into rows: words before the hero, the hero, words after (natural RTL order). */
const layoutPhrase = (phrase: Phrase, small: number, hero: number): Row[] => {
  const hi = phrase.findIndex((t) => t.hero);
  const groups: { tokens: Token[]; hero: boolean }[] =
    hi < 0
      ? [{ tokens: phrase, hero: false }]
      : [
          { tokens: phrase.slice(0, hi), hero: false },
          { tokens: [phrase[hi]], hero: true },
          { tokens: phrase.slice(hi + 1), hero: false },
        ];
  return groups
    .filter((g) => g.tokens.length > 0)
    .map((g) => {
      const text = g.tokens.map(tokenFinal).join("  ");
      return { ...g, size: fitSize(text, g.hero ? hero : small, SAFE_W) };
    });
};

const rowHeight = (r: Row) => r.size * (r.hero ? 1.12 : 1.32);

const Word: React.FC<{ token: Token; size: number; hero: boolean }> = ({ token, size, hero }) => {
  const frame = useGlobalFrame();
  const local = frame - Math.round(token.at * FPS) + 1;
  const visible = local >= 0;
  const e = entrance(Math.max(0, local));
  const text = token.num ? countText(token.num, frame) : token.text;
  const latin = isLatin(text);
  const color = hero ? COLORS.blue : COLORS.white;
  return (
    <span
      dir={latin ? "ltr" : "rtl"}
      style={{
        display: "inline-block",
        unicodeBidi: "isolate",
        opacity: visible ? e.opacity : 0,
        scale: visible ? e.scale : 0.7,
        filter: visible && e.blur > 0.2 ? `blur(${e.blur.toFixed(2)}px)` : undefined,
        fontWeight: hero ? 900 : 700,
        fontSize: size,
        color,
        textShadow: hero ? `0 0 ${size * 0.1}px ${color}CC, 0 0 ${size * 0.3}px ${color}77` : "0 4px 18px rgba(0,0,0,0.35)",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {text}
    </span>
  );
};

/**
 * Shows the scene's pages inside a vertical band. Max 2 phrases at once, line under line,
 * centered vertically, RTL. Each page exits with a fast blur-out upward when the next arrives.
 */
export const Phrases: React.FC<{
  pages: Page[];
  region: { top: number; bottom: number };
  small: number;
  hero: number;
}> = ({ pages, region, small, hero }) => {
  const frame = useGlobalFrame();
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
        const height = region.bottom - region.top;
        let rows = page.phrases.map((p) => layoutPhrase(p, small, hero));
        const total = (rs: Row[][]) => rs.flat().reduce((s, r) => s + rowHeight(r), 0) + (rs.length - 1) * 30;
        const k = Math.min(1, height / total(rows));
        if (k < 1) {
          rows = rows.map((rs) => rs.map((r) => ({ ...r, size: Math.max(56, Math.floor(r.size * k)) })));
        }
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
              gap: 30,
              fontFamily: CAIRO,
              opacity: ex.opacity,
              translate: `0 ${ex.dy}px`,
              filter: ex.blur > 0.2 ? `blur(${ex.blur.toFixed(2)}px)` : undefined,
            }}
          >
            {rows.map((phraseRows, pi) => (
              <div key={pi} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                {phraseRows.map((r, ri) => (
                  <div
                    key={ri}
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      justifyContent: "center",
                      gap: r.size * 0.28,
                      lineHeight: r.hero ? 1.12 : 1.32,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {r.tokens.map((t, ti) => (
                      <Word key={ti} token={t} size={r.size} hero={r.hero} />
                    ))}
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
