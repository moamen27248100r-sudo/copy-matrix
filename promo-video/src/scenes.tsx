import React from "react";
import type { Badge, ClipItem, Cue, IlloItem, Item, NumSpec, Page, Phrase, SceneDef, Token } from "./types";
import { w } from "./lib/words";
import { cameraAt } from "./components/ClipFrame";
import {
  BarsBreakout, CalendarFlip, ChecklistLock, CopyFlow, DipRecover, EquationBlocks, GearsPower, GrowthChart,
  LinkChip, Magnifier, MarkGrid, NetDonut, PeopleDoubt, RuleFlip, StackColumn, TheoryProof, ValueChip,
} from "./components/Illustrations";
import { COLORS } from "./lib/theme";
import { MarkBadge } from "./components/kit";

/* ---------- helpers ---------- */
const LEAD = 0.13;
const cut = (seg: number, i: number) => Math.max(0, w(seg, i) - LEAD);
const T = (text: string, at: number): Token => ({ text, at });
const H = (text: string, at: number): Token => ({ text, at, hero: true });
const num = (at: number, to: number, opts: Partial<NumSpec> = {}): NumSpec => ({ to, at, ...opts });
const N = (at: number, to: number, opts: Partial<NumSpec> = {}): Token => ({ text: "", at, hero: true, num: num(at, to, opts) });
const page = (...phrases: Phrase[]): Page => ({ at: Math.min(...phrases.flat().map((t) => t.at)), phrases });
const illo = (name: string, C: React.FC, cues: Cue[], nums?: NumSpec[]): IlloItem => ({ kind: "illo", name, C, cues, nums });
const pct = { suffix: "%" };

/* ---------- layouts ---------- */
const TEXT = { top: 250, bottom: 720 };
const CLIP_TEXT = { top: 250, bottom: 600 };
const TEXT_SIZES = { small: 80, hero: 240 };
const CLIP_SIZES = { small: 66, hero: 198 };
const FRAME = { x: 90, y: 640, w: 900, h: 930 };

/* ---------- scene starts ---------- */
const S = {
  s1: 0,
  s2: cut(1, 0),
  s3: cut(2, 0),
  s4: cut(3, 0),
  s5: cut(3, 5),
  s6: cut(3, 8),
  s7: cut(4, 0),
  s8: cut(8, 0),
  s9: cut(9, 0),
  s10: cut(11, 0),
  s11: cut(12, 0),
  s12: cut(13, 0),
  s13: cut(14, 0),
  s14: cut(15, 0),
  s15: cut(15, 10),
  s16: cut(15, 14),
  s17: cut(16, 0),
  s18: cut(17, 0),
  s19: cut(19, 0),
  s20: cut(20, 0),
};

/* ---------- clip 2 trade list (still at 11.4 s): 10 trades, rows 0 & 8 are the losses ---------- */
const rowY = (i: number) => 291 + 118.4 * i;
const WIN_ROWS = [1, 2, 3, 4, 5, 6, 7, 9];
const LOSS_ROWS = [0, 8];
const BADGE_X = 640;

const listClip: ClipItem = {
  kind: "clip",
  ...FRAME,
  at: S.s9,
  sources: [
    { from: S.s9, src: "clips/clip-2.mp4", video: { clipFrom: 8.4 } },
    { from: S.s9 + 2.95, src: "clips/stills/c2-list10.png" },
  ],
  base: [{ at: S.s9, cx: 440, cy: 820, z: 0.78 }],
  // "8 winners": zoom into the rows and pan down across them while the checks pop.
  focus: [{ at: 32.75, until: 34.05, cx: 676, cy: 528, z: 2.2, to: { at: 33.35, dur: 0.7, cx: 676, cy: 1180 } }],
  badges: [],
};
/** Each win badge pops the first moment its row is well inside the zoomed view. */
const winBadges: Badge[] = (() => {
  let last = 33.1;
  return WIN_ROWS.map((r) => {
    let t = last + 0.12;
    for (; t < 34.05; t += 1 / 30) {
      const cam = cameraAt(listClip, t);
      const half = FRAME.h / 2 / cam.z;
      if (rowY(r) < cam.cy + half - 70 && rowY(r) > cam.cy - half + 40) break;
    }
    last = t;
    return { x: BADGE_X, y: rowY(r) + 2, win: true, at: t };
  });
})();
const lossBadges: Badge[] = LOSS_ROWS.map((r, k) => ({ x: BADGE_X, y: rowY(r) + 2, win: false, at: [34.7, 34.95][k] }));
listClip.badges = [...winBadges, ...lossBadges];

/* ---------- the 80% column ---------- */
const blockTimes = Array.from({ length: 8 }, (_, k) => w(12, 0) + 0.1 + k * 0.16);

export const SCENES: SceneDef[] = [
  {
    name: "01 أرباح 80% بالأسبوع",
    start: S.s1,
    enter: "blur",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [
      page([T("أرباح", w(0, 0)), T("بتوصل", w(0, 1)), N(w(0, 2), 80, pct)]),
      page([H("بالأسبوع", w(0, 4)), T("الواحد", w(0, 5))]),
    ],
    items: [
      illo(
        "growth chart",
        () => <GrowthChart at={-0.12} drawAt={0.05} dur={2.1} num={num(2.2, 80, pct)} />,
        [["pop", 0], ["whoosh", 0.1, 0.5], ["pop", 2.2]],
        [num(2.2, 80, pct)],
      ),
      { kind: "impact", at: w(0, 2) + 0.8 },
    ],
  },
  {
    name: "02 بعد الربح والخسارة",
    start: S.s2,
    enter: "whip",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("بعد", w(1, 0)), H("الربح", w(1, 1)), T("والخسارة", w(1, 2))])],
    items: [
      illo("dip and recover", () => <DipRecover at={S.s2} upAt={w(1, 1) - 0.15} dipAt={4.05} />, [
        ["pop", S.s2],
        ["click", w(1, 1) + 0.25],
        ["click", 4.4],
      ]),
    ],
  },
  {
    name: "03 مستحيل",
    start: S.s3,
    enter: "blur",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [
      page([T("أغلب", w(2, 0)), T("الناس", w(2, 1)), T("بتشوف", w(2, 2)), H("هالرقم", w(2, 3))]),
      page([T("وبتقول", w(2, 4)), H("مستحيل", w(2, 5))]),
    ],
    items: [
      illo(
        "people doubt",
        () => <PeopleDoubt at={S.s3} lookAt={w(2, 2)} num={num(S.s3 + 0.05, 80, pct)} shockAt={w(2, 5) + 0.04} />,
        [
          ["pop", S.s3],
          ["pop", S.s3 + 0.1, 0.6],
          ["pop", S.s3 + 0.22, 0.6],
          ["pop", S.s3 + 0.34, 0.6],
          ["whoosh", w(2, 2), 0.4],
          ["pop", w(2, 5) + 0.04],
          ["pop", w(2, 5) + 0.16],
          ["pop", w(2, 5) + 0.28],
        ],
        [num(S.s3 + 0.05, 80, pct)],
      ),
    ],
  },
  {
    name: "04 الحقيقة ورا الرقم",
    start: S.s4,
    enter: "whip",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("بس", w(3, 0)), H("الحقيقة", w(3, 1))]), page([T("إنو", w(3, 2)), T("ورا", w(3, 3)), H("هالرقم", w(3, 4))])],
    items: [
      illo("magnifier", () => <Magnifier at={S.s4} moveAt={w(3, 1)} pulseAt={w(3, 4)} />, [
        ["pop", S.s4],
        ["whoosh", w(3, 1), 0.5],
        ["click", w(3, 4)],
      ]),
    ],
  },
  {
    name: "05 معادلة واضحة",
    start: S.s5,
    enter: "zoom",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("في", w(3, 5)), H("معادلة", w(3, 6)), T("واضحة", w(3, 7))])],
    items: [
      illo(
        "equation blocks",
        () => <EquationBlocks at={S.s5} step={0.14} />,
        [0, 1, 2, 3, 4].map((k): Cue => ["pop", S.s5 + k * 0.14, 0.8]),
      ),
    ],
  },
  {
    name: "06 نظام ما منتنازل عنه",
    start: S.s6,
    enter: "blur",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([H("ونظام", w(3, 8)), T("ما منتنازل", w(3, 9))]), page([T("عنه", w(3, 11)), T("بأي", w(3, 12)), H("صفقة", w(3, 13))])],
    items: [
      illo("checklist + lock", () => <ChecklistLock at={S.s6} checks={[w(3, 9), w(3, 10), w(3, 12)]} lockAt={w(3, 13)} />, [
        ["pop", S.s6],
        ["pop", S.s6 + 0.25],
        ["click", w(3, 9)],
        ["click", w(3, 10)],
        ["click", w(3, 12)],
        ["click", w(3, 13), 1.2],
      ]),
    ],
  },
  {
    name: "07 CLIP 1 — 3% / 10% / صفقة رابحة بتغطي 3",
    start: S.s7,
    enter: "whip",
    region: CLIP_TEXT,
    ...CLIP_SIZES,
    pages: [
      page([T("القاعدة", w(4, 0)), H("الأولى", w(4, 1))]),
      page([T("ما منخاطر", w(5, 0)), T("بأكتر من", w(5, 2)), N(w(5, 4), 3, pct)]),
      page([T("بالصفقة", w(5, 6)), H("الواحدة", w(5, 7))]),
      page([T("وبالمقابل", w(6, 0)), H("الهدف", w(6, 1))]),
      page([T("بيوصل", w(6, 2)), N(w(6, 3), 10, pct), T("وأكتر", w(6, 5))]),
      page([T("صفقة", w(7, 1)), H("رابحة", w(7, 2)), T("وحدة", w(7, 3))]),
      page([T("بتغطي", w(7, 4)), N(w(7, 5), 3), T("صفقات خاسرة", w(7, 6))]),
    ],
    items: [
      {
        kind: "clip",
        ...FRAME,
        at: S.s7,
        sources: [
          { from: S.s7, src: "clips/clip-1.mp4", video: { clipFrom: 0 } },
          { from: S.s7 + 1.0, src: "clips/stills/c1-chart.png" },
          { from: 23.05, src: "clips/clip-1.mp4", video: { clipFrom: 2.55 } },
          { from: 23.9, src: "clips/stills/c1-trade.png" },
        ],
        base: [
          { at: S.s7, cx: 440, cy: 860, z: 1 },
          { at: 23.0, cx: 440, cy: 520, z: 1 },
        ],
        focus: [
          // risk: stop-loss line "SL -62.77 USD"
          { at: w(5, 1) - 0.1, until: 18.85, cx: 190, cy: 1297, z: 2.3, pulses: [w(5, 4)] },
          // target: take-profit line "TP +336.27 USD"
          { at: w(6, 1) - 0.1, until: 22.4, cx: 190, cy: 311, z: 2.3, pulses: [w(6, 3)] },
          // one winning trade: profit 332.19
          { at: w(7, 2) - 0.05, until: 26.3, cx: 700, cy: 590, z: 2.5, pulses: [w(7, 4), w(7, 5)] },
        ],
        badges: [],
      },
    ],
  },
  {
    name: "08 القاعدة التانية",
    start: S.s8,
    enter: "zoom",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("القاعدة", w(8, 0)), H("التانية", w(8, 1))])],
    items: [
      illo("rule flip 1 -> 2", () => <RuleFlip at={S.s8} flipAt={w(8, 1)} />, [
        ["pop", S.s8],
        ["whoosh", w(8, 1), 0.5],
        ["click", w(8, 1) + 0.25],
      ]),
    ],
  },
  {
    name: "09 CLIP 2 — 80% / 8 رابحين و2 خاسرين",
    start: S.s9,
    enter: "blur",
    region: CLIP_TEXT,
    ...CLIP_SIZES,
    pages: [
      page([T("نسبة", w(9, 0)), T("نجاح", w(9, 1)), T("صفقاتنا", w(9, 2)), N(w(9, 3), 80, pct)]),
      page([T("من كل", w(10, 1)), N(w(10, 3), 10), T("صفقات", w(10, 4))]),
      page([N(w(10, 5), 8), T("رابحين", w(10, 6))]),
      page([N(w(10, 7), 2), T("بس خاسرين", w(10, 8))]),
    ],
    items: [listClip],
  },
  {
    name: "10 قوة المعادلة",
    start: S.s10,
    enter: "whip",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("وهون", w(11, 0)), H("بتبين", w(11, 1))]), page([T("قوة", w(11, 2)), H("المعادلة", w(11, 3))])],
    items: [
      illo("gears", () => <GearsPower at={S.s10} fastAt={w(11, 2)} chipAt={w(11, 3)} />, [
        ["pop", S.s10],
        ["pop", S.s10 + 0.15, 0.7],
        ["whoosh", w(11, 2), 0.5],
        ["pop", w(11, 3)],
      ]),
    ],
  },
  {
    name: "11 8 صفقات × 10% = 80%",
    start: S.s11,
    enter: "zoom",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [
      page([N(w(12, 0), 8), T("صفقات", w(12, 1))]),
      page([N(w(12, 2), 10, { prefix: "×", suffix: "%" })]),
      page([T("بيعطوا", w(12, 4)), N(w(12, 5), 80, pct)]),
    ],
    items: [
      illo(
        "80% column fills",
        () => (
          <>
            <StackColumn at={S.s11} blocks={blockTimes} topLabel={{ at: w(12, 5), num: num(w(12, 5), 80, pct) }} />
            <MarkGrid marks={blockTimes.map((at) => ({ win: true, at }))} cols={[880, 720]} rows={[930, 1090, 1250, 1410]} size={110} />
          </>
        ),
        [["pop", S.s11], ...blockTimes.map((t): Cue => ["pop", t, 0.7]), ["click", w(12, 5) + 0.8]],
        [num(w(12, 5), 80, pct)],
      ),
    ],
  },
  {
    name: "12 صفقتين × 3% = 6%",
    start: S.s12,
    enter: "whip",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [
      page([N(w(13, 0), 2), T("خاسرين", w(13, 1))]),
      page([N(w(13, 2), 3, { prefix: "×", suffix: "%" })]),
      page([T("بياخدوا", w(13, 4)), N(w(13, 5), 6, pct), T("بس", w(13, 7))]),
    ],
    items: [
      illo(
        "2 losses take 6%",
        () => (
          <>
            <StackColumn at={S.s12} blocks={blockTimes.map(() => S.s12 - 2)} topLabel={{ at: S.s12, text: "80%" }} cutAt={w(13, 5)} />
            <MarkBadge x={880} y={960} size={110} at={w(13, 0) + 0.1} win={false} />
            <MarkBadge x={720} y={960} size={110} at={w(13, 1)} win={false} />
            <ValueChip x={800} y={1140} w={300} at={w(13, 2)} color={COLORS.red} text="2×3%" />
            <ValueChip x={800} y={1320} w={260} at={w(13, 5)} color={COLORS.red} num={num(w(13, 5), 6, { prefix: "−", suffix: "%" })} />
          </>
        ),
        [
          ["pop", S.s12],
          ["pop", w(13, 0) + 0.1],
          ["click", w(13, 0) + 0.12],
          ["pop", w(13, 1)],
          ["click", w(13, 1) + 0.02],
          ["pop", w(13, 2)],
          ["whoosh", w(13, 5), 0.5],
        ],
        [num(w(13, 5), 6, { prefix: "−", suffix: "%" })],
      ),
      { kind: "riser", at: w(14, 1) - 1.75 },
    ],
  },
  {
    name: "13 الصافي 74% (biggest reveal)",
    start: S.s13,
    enter: "zoom",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("والصافي", w(14, 0)), N(w(14, 1), 74, pct)]), page([T("من", w(14, 4)), N(w(14, 5), 10), T("صفقات", w(14, 6))])],
    items: [
      illo("net donut 74%", () => <NetDonut at={S.s13} lossAt={w(14, 1)} dotsAt={w(14, 5)} />, [
        ["pop", S.s13],
        ["whoosh", w(14, 1), 0.5],
        ...Array.from({ length: 10 }, (_, k): Cue => ["pop", w(14, 5) + k * 0.08, 0.45]),
      ]),
      { kind: "impact", at: w(14, 1) + 0.8 },
    ],
  },
  {
    name: "14 CLIP 2 — 5 أيام / 1–3 صفقات",
    start: S.s14,
    enter: "blur",
    region: CLIP_TEXT,
    ...CLIP_SIZES,
    pages: [],
    items: [
      { kind: "pill", y: 345, at: w(15, 1), text: "أيام تداول بالأسبوع", num: num(w(15, 1), 5) },
      { kind: "pill", y: 510, at: w(15, 6), text: "صفقات باليوم", num: { from: 1, to: 3, at: w(15, 7), prefix: "1–" } },
      {
        kind: "clip",
        ...FRAME,
        at: S.s14,
        sources: [{ from: S.s14, src: "clips/clip-2.mp4", video: { clipFrom: 2.0 } }],
        base: [{ at: S.s14, cx: 440, cy: 760, z: 1 }],
        focus: [],
        badges: [],
      },
    ],
  },
  {
    name: "15 بنهاية كل أسبوع",
    start: S.s15,
    enter: "whip",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("بنوصل", w(15, 10)), T("بنهاية", w(15, 11)), T("كل", w(15, 12)), H("أسبوع", w(15, 13))])],
    items: [
      illo("calendar flips", () => <CalendarFlip at={S.s15} flips={[54.3, 54.72, 55.14]} />, [
        ["pop", S.s15],
        ["whoosh", 54.3, 0.45],
        ["whoosh", 54.72, 0.45],
        ["whoosh", 55.14, 0.45],
      ]),
    ],
  },
  {
    name: "16 80% وأكتر",
    start: S.s16,
    enter: "zoom",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("لأرباح", w(15, 14)), T("بتوصل", w(15, 15)), N(w(15, 16), 80, pct)]), page([H("وأكتر", w(15, 18))])],
    items: [
      illo("bars breakout", () => <BarsBreakout at={S.s16} arrowAt={56.4} breakAt={w(15, 18)} />, [
        ["pop", S.s16],
        ["whoosh", 56.4, 0.5],
        ["whoosh", w(15, 18)],
      ]),
      { kind: "impact", at: w(15, 16) + 0.8 },
    ],
  },
  {
    name: "17 مو كلام نظري",
    start: S.s17,
    enter: "blur",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("وهاد", w(16, 0)), T("مو", w(16, 1)), T("كلام", w(16, 2)), H("نظري", w(16, 3))])],
    items: [
      illo("theory vs proof", () => <TheoryProof at={S.s17} strikeAt={w(16, 1)} proofAt={59.45} />, [
        ["pop", S.s17],
        ["whoosh", w(16, 1), 0.5],
        ["pop", 59.45],
        ["click", 59.62],
      ]),
    ],
  },
  {
    name: "18 CLIP 2 — نتائجنا موثقة / آخر سنة",
    start: S.s18,
    enter: "whip",
    region: CLIP_TEXT,
    ...CLIP_SIZES,
    pages: [
      page([T("نتائجنا", w(17, 1)), H("الحقيقية", w(17, 2))]),
      page([H("موثقة", w(17, 3)), T("يوم بيوم", w(17, 4))]),
      page([H("وأسبوع", w(17, 6)), T("بأسبوع", w(17, 7))]),
      page([T("ولآخر", w(18, 0)), H("سنة", w(18, 1)), T("كاملة", w(18, 2))]),
    ],
    items: [
      {
        kind: "clip",
        ...FRAME,
        at: S.s18,
        sources: [
          { from: S.s18, src: "clips/clip-2.mp4", video: { clipFrom: 8.57 } },
          { from: w(18, 0) - 0.05, src: "clips/stills/c2-lastyear.png" },
        ],
        base: [
          { at: S.s18, cx: 440, cy: 760, z: 1 },
          { at: 62.0, cx: 440, cy: 1180, z: 1 },
          { at: w(18, 0) - 0.05, cx: 440, cy: 800, z: 1 },
        ],
        focus: [
          // Profit 176,165.68
          { at: 62.85, until: 63.95, cx: 690, cy: 1568, z: 2.2, pulses: [w(17, 7)] },
          // "Last year" -> its check mark
          { at: 64.45, until: 65.75, cx: 150, cy: 891, z: 2.2, to: { at: 64.95, dur: 0.45, cx: 720, cy: 891 }, pulses: [w(18, 2) + 0.1] },
        ],
        badges: [],
      },
    ],
  },
  {
    name: "19 نسخ الصفقات تلقائياً لكل عميل",
    start: S.s19,
    enter: "zoom",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [
      page([T("وكل", w(19, 0)), H("صفقة", w(19, 1)), T("منفتحها", w(19, 2))]),
      page([T("على", w(19, 3)), H("حسابنا", w(19, 4))]),
      page([T("بتتنفذ", w(19, 5)), H("تلقائياً", w(19, 6))]),
      page([T("على حساب", w(19, 7)), T("كل", w(19, 9)), H("عميل", w(19, 10))]),
      page([T("عم", w(19, 11)), H("ينسخنا", w(19, 12))]),
      page([T("بنفس", w(19, 13)), H("النسبة", w(19, 14))]),
      page([T("ونفس", w(19, 15)), H("النتيجة", w(19, 16))]),
    ],
    items: [
      illo(
        "copy flow",
        () => (
          <CopyFlow
            at={S.s19}
            tradeAt={w(19, 1)}
            autoAt={w(19, 6)}
            clientsAt={w(19, 8)}
            pctAt={w(19, 14)}
            checkAt={w(19, 16)}
            end={S.s20}
          />
        ),
        [
          ["pop", S.s19],
          ["click", w(19, 1)],
          ["pop", w(19, 6) - 0.1],
          ["whoosh", w(19, 6), 0.5],
          ["pop", w(19, 8)],
          ["pop", w(19, 8) + 0.15],
          ["pop", w(19, 8) + 0.3],
          ["whoosh", w(19, 14), 0.4],
          ["pop", w(19, 16)],
          ["click", w(19, 16) + 0.02],
          ["pop", w(19, 16) + 0.12],
          ["pop", w(19, 16) + 0.24],
        ],
      ),
    ],
  },
  {
    name: "20 CLIP 2 — النتائج قدامك / الرابط / قرر بنفسك",
    start: S.s20,
    enter: "blur",
    region: CLIP_TEXT,
    ...CLIP_SIZES,
    pages: [
      page([T("النتائج كلها", w(20, 0)), H("قدامك", w(20, 2))]),
      page([H("بالرابط", w(20, 3)), T("تحت الفيديو", w(20, 4))]),
      page([T("شوفها", w(21, 0)), H("بعينك", w(21, 1))]),
      page([T("وقرر", w(21, 2)), H("بنفسك", w(21, 3))]),
    ],
    items: [
      {
        kind: "clip",
        x: 90,
        y: 640,
        w: 900,
        h: 760,
        at: S.s20,
        sources: [
          { from: S.s20, src: "clips/clip-2.mp4", video: { clipFrom: 22.6 } },
          { from: S.s20 + 0.7, src: "clips/stills/c2-acctB.png" },
          { from: 75.95, src: "clips/stills/c2-channel.png" },
        ],
        base: [
          { at: S.s20, cx: 440, cy: 900, z: 1 },
          { at: 75.98, cx: 440, cy: 480, z: 1 },
        ],
        focus: [
          // Profit row: "Profit" -> 3,530.52
          { at: 73.8, until: 75.4, cx: 150, cy: 1180, z: 2.2, to: { at: 74.45, dur: 0.5, cx: 720, cy: 1180 }, pulses: [75.0] },
          // channel avatar + name
          { at: w(21, 1) - 0.05, until: 77.85, cx: 443, cy: 320, z: 1.45, pulses: [w(21, 2)] },
        ],
        badges: [],
      },
      illo("link chip", () => <LinkChip x={540} y={1490} at={w(20, 3)} />, [["pop", w(20, 3)], ["whoosh", w(20, 3) + 0.25, 0.4]]),
    ],
  },
];

/** Total clip time (for the 40% rule). */
export const clipSeconds = SCENES.reduce((sum, s, i) => {
  const end = SCENES[i + 1]?.start ?? 78.524;
  return s.items.some((it: Item) => it.kind === "clip") ? sum + (end - s.start) : sum;
}, 0);
