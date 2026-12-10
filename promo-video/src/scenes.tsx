import React from "react";
import type { Badge, ClipItem, Cue, IlloItem, NumSpec, Page, Phrase, SceneDef, Token } from "./types";
import { w } from "./lib/words";
import { visibleSrcY } from "./components/PhoneClip";
import {
  BarsBreakout, CalendarFlip, CallToAction, CopyFlow, DipRecover, EquationStack, GearsPower, HookGrowth, LossBar,
  NetDonut, PeopleDoubt, RuleFlip, RulesLock, TheoryProof, TruthEngine, WinColumn,
} from "./components/Illustrations";

/* ---------- helpers ---------- */
const LEAD = 0.13;
const cut = (seg: number, i: number) => Math.max(0, w(seg, i) - LEAD);
const T = (text: string, at: number): Token => ({ text, at });
const H = (text: string, at: number): Token => ({ text, at, hero: true });
const A = (text: string, at: number): Token => ({ text, at, hero: true, accent: true });
const num = (at: number, to: number, opts: Partial<NumSpec> = {}): NumSpec => ({ to, at, ...opts });
const N = (at: number, to: number, opts: Partial<NumSpec> = {}): Token => ({ text: "", at, num: num(at, to, opts) });
const page = (...phrases: Phrase[]): Page => ({ at: Math.min(...phrases.flat().map((t) => t.at)), phrases });
const illo = (name: string, C: React.FC, cues: Cue[]): IlloItem => ({ kind: "illo", name, C, cues });
const pct = { suffix: "%" };

/* ---------- layouts ---------- */
const TEXT = { top: 250, bottom: 560 };
const TEXT_SIZES = { small: 76, hero: 150 };
const PHONE_TEXT = { top: 250, bottom: 372 };
const PHONE_SIZES = { small: 62, hero: 100 };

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
  s21: cut(21, 0),
};

/* ---------- clip 2 trade list (still at 11.4 s): 10 trades, rows 0 and 8 are the losses ---------- */
const rowY = (i: number) => 291 + 118.4 * i;
const WIN_ROWS = [1, 2, 3, 4, 5, 6, 7, 9];
const LOSS_ROWS = [0, 8];
const BADGE_X = 640;

const listClip: ClipItem = {
  kind: "clip",
  at: S.s9,
  sources: [
    { from: S.s9, src: "clips/clip-2.mp4", video: { clipFrom: 8.4 } },
    { from: S.s9 + 2.95, src: "clips/stills/c2-list10.png" },
  ],
  // "8 winners": zoom into the rows, then pan down across them while each check pops.
  focus: [{ at: 32.75, until: 34.05, cx: 640, cy: 560, z: 2.4, to: { at: 33.35, dur: 0.7, cx: 640, cy: 1130 } }],
  badges: [],
};
const winBadges: Badge[] = (() => {
  let last = 33.12;
  return WIN_ROWS.map((r) => {
    let t = last + 0.11;
    for (; t < 34.05; t += 1 / 30) {
      const [y0, y1] = visibleSrcY(listClip, t);
      if (rowY(r) > y0 + 60 && rowY(r) < y1 - 60) break;
    }
    last = t;
    return { x: BADGE_X, y: rowY(r) + 2, win: true, at: t };
  });
})();
listClip.badges = [...winBadges, ...LOSS_ROWS.map((r, k): Badge => ({ x: BADGE_X, y: rowY(r) + 2, win: false, at: [34.72, 34.97][k] }))];

const blockTimes = Array.from({ length: 8 }, (_, k) => w(12, 0) + 0.1 + k * 0.16);

export const SCENES: SceneDef[] = [
  {
    name: "01 HOOK — أرباح 80% بالأسبوع",
    start: S.s1,
    enter: "blur",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([H("أرباح", -0.2), T("بتوصل", w(0, 1))]), page([H("بالأسبوع", w(0, 4)), T("الواحد", w(0, 5))])],
    items: [
      illo("hook: giant 80% + weekly chart", () => <HookGrowth num={num(0, 80, pct)} drawAt={0.45} dur={1.9} chipAt={2.35} />, [["pop", 2.35]]),
      { kind: "impact", at: 0.8 },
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
      illo("profit then loss, net up", () => <DipRecover at={S.s2} upAt={w(1, 1) - 0.15} dipAt={4.05} />, [
        ["pop", w(1, 1) + 0.2],
        ["click", 4.35],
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
      illo("people doubt 80%", () => <PeopleDoubt at={S.s3} lookAt={w(2, 2)} num={num(S.s3 + 0.05, 80, { ...pct, from: 80 })} shockAt={w(2, 5) + 0.04} />, [
        ["pop", w(2, 5) + 0.04],
      ]),
    ],
  },
  {
    name: "04 الحقيقة ورا الرقم",
    start: S.s4,
    enter: "zoom",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("بس", w(3, 0)), H("الحقيقة", w(3, 1))]), page([T("إنو", w(3, 2)), T("ورا", w(3, 3)), H("هالرقم", w(3, 4))])],
    items: [
      illo("engine behind 80% under a magnifier", () => <TruthEngine at={S.s4} moveAt={w(3, 1)} pulseAt={w(3, 4)} />, [
        ["pop", w(3, 1) + 0.85],
        ["tick", w(3, 4)],
      ]),
    ],
  },
  {
    name: "05 معادلة واضحة",
    start: S.s5,
    enter: "whip",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("في", w(3, 5)), A("معادلة", w(3, 6)), T("واضحة", w(3, 7))])],
    items: [illo("equation written line by line", () => <EquationStack at={S.s5} step={0.16} />, [["pop", S.s5 + 0.48]])],
  },
  {
    name: "06 نظام ما منتنازل عنه",
    start: S.s6,
    enter: "blur",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [
      page([A("ونظام", w(3, 8)), T("ما", w(3, 9)), T("منتنازل", w(3, 10)), T("عنه", w(3, 11))]),
      page([T("بأي", w(3, 12)), H("صفقة", w(3, 13))]),
    ],
    items: [
      illo("rules ticked + lock", () => <RulesLock at={S.s6} checks={[w(3, 9), w(3, 10), w(3, 12)]} lockAt={w(3, 13)} />, [
        ["tick", w(3, 9)],
        ["tick", w(3, 10)],
        ["tick", w(3, 12)],
        ["click", w(3, 13), 3],
      ]),
    ],
  },
  {
    name: "07 PHONE 1 — 3% / 10% / صفقة رابحة بتغطي 3",
    start: S.s7,
    enter: "phone",
    region: PHONE_TEXT,
    ...PHONE_SIZES,
    pages: [
      page([T("القاعدة", w(4, 0)), H("الأولى", w(4, 1))]),
      page([T("ما", w(5, 0)), H("منخاطر", w(5, 1))]),
      page([T("بأكتر من", w(5, 2)), N(w(5, 4), 3, pct)]),
      page([T("بالصفقة", w(5, 6)), H("الواحدة", w(5, 7))]),
      page([T("وبالمقابل", w(6, 0)), H("الهدف", w(6, 1))]),
      page([T("بيوصل", w(6, 2)), N(w(6, 3), 10, pct), T("وأكتر", w(6, 5))]),
      page([T("يعني", w(7, 0)), T("صفقة", w(7, 1)), H("رابحة", w(7, 2)), T("وحدة", w(7, 3))]),
      page([T("بتغطي", w(7, 4)), N(w(7, 5), 3), T("صفقات خاسرة", w(7, 6))]),
    ],
    items: [
      {
        kind: "clip",
        at: S.s7,
        sources: [
          { from: S.s7, src: "clips/clip-1.mp4", video: { clipFrom: 0 } },
          { from: S.s7 + 1.0, src: "clips/stills/c1-chart.png" },
          { from: 23.05, src: "clips/clip-1.mp4", video: { clipFrom: 2.55 } },
          { from: 23.9, src: "clips/stills/c1-trade.png" },
        ],
        focus: [
          // risk: stop-loss line "SL -62.77 USD"
          { at: w(5, 1) - 0.1, until: 18.85, cx: 196, cy: 1297, z: 2.5, pulses: [w(5, 4)] },
          // target: take-profit line "TP +336.27 USD"
          { at: w(6, 1) - 0.1, until: 22.4, cx: 196, cy: 311, z: 2.5, pulses: [w(6, 3)] },
          // one winning trade: profit 332.19
          { at: w(7, 2) - 0.05, until: 26.3, cx: 775, cy: 589, z: 2.5, pulses: [w(7, 4), w(7, 5)] },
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
    items: [illo("rule card flips 1 -> 2", () => <RuleFlip at={S.s8} flipAt={w(8, 1)} />, [["pop", w(8, 1) + 0.25]])],
  },
  {
    name: "09 PHONE 2 — 80% / 8 رابحين و2 خاسرين",
    start: S.s9,
    enter: "phone",
    region: PHONE_TEXT,
    ...PHONE_SIZES,
    pages: [
      page([T("نسبة نجاح", w(9, 0)), T("صفقاتنا", w(9, 2)), N(w(9, 3), 80, pct)]),
      page([T("من كل", w(10, 1)), N(w(10, 3), 10), T("صفقات", w(10, 4))]),
      page([N(w(10, 5), 8), H("رابحين", w(10, 6))]),
      page([N(w(10, 7), 2), T("بس", w(10, 8)), H("خاسرين", w(10, 9))]),
    ],
    items: [listClip],
  },
  {
    name: "10 قوة المعادلة",
    start: S.s10,
    enter: "whip",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("وهون", w(11, 0)), H("بتبين", w(11, 1))]), page([T("قوة", w(11, 2)), A("المعادلة", w(11, 3))])],
    items: [illo("gears drive the formula", () => <GearsPower at={S.s10} fastAt={w(11, 2)} chipAt={w(11, 3)} />, [["pop", w(11, 3)]])],
  },
  {
    name: "11 8 صفقات × 10% = 80%",
    start: S.s11,
    enter: "blur",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [
      page([N(w(12, 0), 8), T("صفقات", w(12, 1)), N(w(12, 2), 10, { prefix: "×", suffix: "%" })]),
      page([T("بيعطوا", w(12, 4)), N(w(12, 5), 80, pct)]),
    ],
    items: [
      illo("8 wins fill the column to 80%", () => <WinColumn at={S.s11} blocks={blockTimes} labelNum={num(w(12, 5), 80, pct)} />, [
        ...blockTimes.map((t): Cue => ["pop", t]),
      ]),
    ],
  },
  {
    name: "12 صفقتين × 3% = 6%",
    start: S.s12,
    enter: "zoom",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [
      page([T("وصفقتين", w(13, 0)), H("خاسرين", w(13, 1))]),
      page([T("بتلاتة", w(13, 2)), T("بالمية", w(13, 3))]),
      page([T("بياخدوا", w(13, 4)), N(w(13, 5), 6, pct), T("بس", w(13, 7))]),
    ],
    items: [
      illo(
        "2 losses take 6% off the 80% bar",
        () => <LossBar at={S.s12} losses={[w(13, 0) + 0.1, w(13, 1)]} pctAt={w(13, 2)} cutAt={w(13, 5)} />,
        [
          ["click", w(13, 0) + 0.1],
          ["click", w(13, 1)],
        ],
      ),
      { kind: "riser", at: w(14, 1) - 1.75 },
    ],
  },
  {
    name: "13 الصافي 74% (biggest reveal)",
    start: S.s13,
    enter: "whip",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("والصافي", w(14, 0)), N(w(14, 1), 74, pct)]), page([T("من", w(14, 4)), N(w(14, 5), 10), T("صفقات", w(14, 6))])],
    items: [
      illo("ring lands on 74%, 10 trades", () => <NetDonut at={S.s13} lossAt={w(14, 1)} dotsAt={w(14, 5)} />, []),
      { kind: "impact", at: w(14, 1) + 0.8 },
    ],
  },
  {
    name: "14 PHONE — 5 أيام / 1–3 صفقات",
    start: S.s14,
    enter: "phone",
    region: PHONE_TEXT,
    ...PHONE_SIZES,
    pages: [
      page([N(w(15, 1), 5), T("أيام تداول", w(15, 2)), H("بالأسبوع", w(15, 4))]),
      page([T("من صفقة لـ", w(15, 5)), N(w(15, 7), 3), T("صفقات باليوم", w(15, 8))]),
    ],
    items: [
      {
        kind: "clip",
        at: S.s14,
        sources: [{ from: S.s14, src: "clips/clip-2.mp4", video: { clipFrom: 2.0 } }],
        focus: [],
        badges: [],
      },
    ],
  },
  {
    name: "15 بنهاية كل أسبوع",
    start: S.s15,
    enter: "blur",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("بنوصل", w(15, 10)), T("بنهاية", w(15, 11)), T("كل", w(15, 12)), A("أسبوع", w(15, 13))])],
    items: [illo("calendar pages flip", () => <CalendarFlip at={S.s15} flips={[54.3, 54.72, 55.14]} />, [])],
  },
  {
    name: "16 80% وأكتر",
    start: S.s16,
    enter: "zoom",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("لأرباح", w(15, 14)), H("بتوصل", w(15, 15))]), page([N(w(15, 16), 80, pct), H("وأكتر", w(15, 18))])],
    items: [
      illo(
        "weekly bars, arrow breaks out",
        () => <BarsBreakout at={S.s16} arrowAt={56.3} breakAt={w(15, 18)} chip={num(w(15, 18), 80, pct)} />,
        [["pop", w(15, 18)]],
      ),
      { kind: "impact", at: w(15, 16) + 0.8 },
    ],
  },
  {
    name: "17 مو كلام نظري",
    start: S.s17,
    enter: "whip",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("وهاد", w(16, 0)), T("مو", w(16, 1)), T("كلام", w(16, 2)), A("نظري", w(16, 3))])],
    items: [illo("theory crossed out, proof checked", () => <TheoryProof at={S.s17} strikeAt={w(16, 1)} proofAt={59.4} />, [["click", 59.55]])],
  },
  {
    name: "18 PHONE — نتائجنا موثقة / آخر سنة",
    start: S.s18,
    enter: "phone",
    region: PHONE_TEXT,
    ...PHONE_SIZES,
    pages: [
      page([T("هي", w(17, 0)), T("نتائجنا", w(17, 1)), H("الحقيقية", w(17, 2))]),
      page([H("موثقة", w(17, 3)), T("يوم بيوم", w(17, 4))]),
      page([H("وأسبوع", w(17, 6)), T("بأسبوع", w(17, 7))]),
      page([T("ولآخر", w(18, 0)), H("سنة", w(18, 1)), T("كاملة", w(18, 2))]),
    ],
    items: [
      {
        kind: "clip",
        at: S.s18,
        sources: [
          { from: S.s18, src: "clips/clip-2.mp4", video: { clipFrom: 8.57 } },
          { from: w(18, 0) - 0.05, src: "clips/stills/c2-lastyear.png" },
        ],
        focus: [
          // Profit 176,165.68
          { at: 62.85, until: 63.95, cx: 700, cy: 1568, z: 2.4, pulses: [w(17, 7)] },
          // "Last year" -> its check mark
          { at: 64.45, until: 65.6, cx: 160, cy: 891, z: 2.4, to: { at: 64.95, dur: 0.45, cx: 720, cy: 891 }, pulses: [w(18, 2) + 0.1] },
        ],
        badges: [],
      },
    ],
  },
  {
    name: "19 نسخ تلقائي لكل عميل",
    start: S.s19,
    enter: "blur",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [
      page([T("وكل", w(19, 0)), H("صفقة", w(19, 1)), T("منفتحها", w(19, 2))]),
      page([T("على", w(19, 3)), H("حسابنا", w(19, 4))]),
      page([T("بتتنفذ", w(19, 5)), A("تلقائياً", w(19, 6))]),
      page([T("على حساب", w(19, 7)), T("كل", w(19, 9)), H("عميل", w(19, 10))]),
      page([T("عم", w(19, 11)), H("ينسخنا", w(19, 12))]),
      page([T("بنفس", w(19, 13)), H("النسبة", w(19, 14))]),
      page([T("ونفس", w(19, 15)), H("النتيجة", w(19, 16))]),
    ],
    items: [
      illo(
        "our trade copies to every client",
        () => <CopyFlow at={S.s19} tradeAt={w(19, 1)} autoAt={w(19, 6)} clientsAt={w(19, 8)} pctAt={w(19, 14)} checkAt={w(19, 16)} end={S.s20} />,
        [
          ["click", w(19, 1)],
          ["soft_transition", w(19, 8) - 0.6],
          ["pop", w(19, 16)],
        ],
      ),
    ],
  },
  {
    name: "20 PHONE — النتائج كلها قدامك",
    start: S.s20,
    enter: "phone",
    region: PHONE_TEXT,
    ...PHONE_SIZES,
    pages: [page([T("النتائج", w(20, 0)), T("كلها", w(20, 1)), H("قدامك", w(20, 2))]), page([A("بالرابط", w(20, 3)), T("تحت الفيديو", w(20, 4))])],
    items: [
      {
        kind: "clip",
        at: S.s20,
        sources: [
          { from: S.s20, src: "clips/clip-2.mp4", video: { clipFrom: 22.6 } },
          { from: S.s20 + 0.7, src: "clips/stills/c2-acctB.png" },
        ],
        focus: [{ at: 73.7, until: 75.3, cx: 150, cy: 1180, z: 2.4, to: { at: 74.3, dur: 0.5, cx: 760, cy: 1180 }, pulses: [74.9] }],
        badges: [],
      },
    ],
  },
  {
    name: "21 CTA — شوفها بعينك وقرر بنفسك",
    start: S.s21,
    enter: "zoom",
    region: TEXT,
    ...TEXT_SIZES,
    pages: [page([T("شوفها", w(21, 0)), H("بعينك", w(21, 1))]), page([T("وقرر", w(21, 2)), A("بنفسك", w(21, 3))])],
    items: [
      illo("call to action: link below the video", () => <CallToAction at={S.s21} eyeAt={w(21, 1)} tapAt={w(21, 3)} />, [
        ["pop", S.s21 + 0.2],
        ["click", w(21, 3), 3],
      ]),
    ],
  },
];
