import type { Item, NumSpec, Page, Phrase, SceneDef, Token, Note } from "./types";
import { w } from "./lib/words";

/* ---------- helpers ---------- */
const LEAD = 0.13;
const cut = (seg: number, i: number) => Math.max(0, w(seg, i) - LEAD);
const T = (text: string, at: number): Token => ({ text, at });
const H = (text: string, at: number): Token => ({ text, at, hero: true });
const N = (at: number, to: number, opts: Partial<NumSpec> = {}): Token => ({
  text: "",
  at,
  hero: true,
  num: { to, at, ...opts },
});
const page = (...phrases: Phrase[]): Page => ({
  at: Math.min(...phrases.flat().map((t) => t.at)),
  phrases,
});

/* ---------- layouts ---------- */
const TEXT_TOP = { top: 250, bottom: 900 };
const CLIP_TEXT = { top: 250, bottom: 600 };
const TEXT_SIZES = { small: 80, hero: 240 };
const CLIP_SIZES = { small: 66, hero: 200 };
const FRAME = { x: 90, y: 640, w: 900, h: 930 };

const circlePath = (cx: number, cy: number, r: number) => ({
  d: `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.1} ${cy - r}`,
  length: 2 * Math.PI * r,
});

/* ---------- clip 2 trade list (frame at 11.4 s): 10 trades, 8 wins + 2 losses ---------- */
const rowY = (i: number) => 291 + 118.4 * i;
const WIN_ROWS = [1, 2, 3, 4, 5, 6, 7, 9];
const LOSS_ROWS = [0, 8];
const winTimes = WIN_ROWS.map((_, k) => 31.55 + k * 0.3);
const lossTimes = [w(10, 7), w(10, 8) + 0.05];
const listNotes: Note[] = [
  ...WIN_ROWS.flatMap((r, k): Note[] => [
    { kind: "box", x: 676, y: rowY(r) - 30, w: 200, h: 62, tone: "green", at: winTimes[k] },
    { kind: "badge", x: 636, y: rowY(r) + 2, win: true, at: winTimes[k] },
  ]),
  ...LOSS_ROWS.flatMap((r, k): Note[] => [
    { kind: "box", x: 676, y: rowY(r) - 30, w: 200, h: 62, tone: "red", at: lossTimes[k] },
    { kind: "badge", x: 636, y: rowY(r) + 2, win: false, at: lossTimes[k] },
  ]),
];

const ring = circlePath(540, 1230, 235);

const RAW_SCENES: SceneDef[] = [
  {
    name: "01 Hook — 80% weekly",
    start: 0,
    enter: "blur",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [
      page(
        [T("أرباح", w(0, 0)), T("بتوصل", w(0, 1)), N(w(0, 2), 80, { suffix: "%" })],
        [H("بالأسبوع", w(0, 4)), T("الواحد", w(0, 5))],
      ),
    ],
    items: [
      { kind: "lineChart", x: 130, y: 1010, w: 820, h: 480, at: 0.25, dur: 2.7 },
      { kind: "impact", at: w(0, 2) + 0.8 },
    ],
  },
  {
    name: "02 بعد الربح والخسارة",
    start: cut(1, 0),
    enter: "whip",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [page([T("بعد", w(1, 0)), H("الربح", w(1, 1)), T("والخسارة", w(1, 2))])],
    items: [
      { kind: "card", icon: "up", x: 750, y: 1200, size: 300, at: w(1, 1), tone: "green" },
      { kind: "card", icon: "down", x: 330, y: 1200, size: 300, at: w(1, 2), tone: "red" },
      { kind: "line", d: "M 750 1370 C 750 1520 330 1520 330 1370", length: 560, at: w(1, 2) + 0.1 },
    ],
  },
  {
    name: "03 مستحيل",
    start: cut(2, 0),
    enter: "blur",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [
      page(
        [T("أغلب", w(2, 0)), T("الناس", w(2, 1)), T("بتشوف", w(2, 2)), H("هالرقم", w(2, 3))],
        [T("وبتقول", w(2, 4)), H("مستحيل", w(2, 5))],
      ),
    ],
    items: [
      { kind: "card", icon: "user", x: 810, y: 1360, size: 240, at: w(2, 0) },
      { kind: "card", icon: "user", x: 540, y: 1360, size: 240, at: w(2, 0) + 0.15 },
      { kind: "card", icon: "user", x: 270, y: 1360, size: 240, at: w(2, 0) + 0.3 },
      { kind: "card", icon: "question", x: 810, y: 1110, size: 130, at: w(2, 5) },
      { kind: "card", icon: "question", x: 540, y: 1110, size: 130, at: w(2, 5) + 0.15 },
      { kind: "card", icon: "question", x: 270, y: 1110, size: 130, at: w(2, 5) + 0.3 },
    ],
  },
  {
    name: "04 الحقيقة",
    start: cut(3, 0),
    enter: "whip",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [page([T("بس", w(3, 0)), H("الحقيقة", w(3, 1))], [T("إنو", w(3, 2)), T("ورا", w(3, 3)), H("هالرقم", w(3, 4))])],
    items: [
      { kind: "card", icon: "search", x: 540, y: 1240, size: 320, at: w(3, 0) + 0.1 },
      { kind: "scan", x: 200, w: 680, y1: 1060, y2: 1420, at: w(3, 1), until: 10.5 },
      { kind: "line", d: "M 370 1240 L 110 1240", length: 260, at: w(3, 4) },
      { kind: "line", d: "M 710 1240 L 970 1240", length: 260, at: w(3, 4) },
    ],
  },
  {
    name: "05 معادلة واضحة",
    start: cut(3, 5),
    enter: "zoom",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [page([T("في", w(3, 5)), H("معادلة", w(3, 6)), T("واضحة", w(3, 7))])],
    items: [
      { kind: "tile", x: 800, y: 1220, w: 230, h: 230, at: w(3, 6), text: "×", size: 120 },
      { kind: "tile", x: 540, y: 1220, w: 230, h: 230, at: w(3, 6) + 0.15, text: "−", size: 120 },
      { kind: "tile", x: 280, y: 1220, w: 230, h: 230, at: w(3, 6) + 0.3, text: "=", size: 120 },
      { kind: "line", d: "M 950 1410 L 130 1410", length: 820, at: w(3, 7) },
    ],
  },
  {
    name: "06 نظام ما منتنازل عنه",
    start: cut(3, 8),
    enter: "blur",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [page([H("ونظام", w(3, 8)), T("ما منتنازل", w(3, 9))], [T("عنه", w(3, 11)), T("بأي", w(3, 12)), H("صفقة", w(3, 13))])],
    items: [
      { kind: "card", icon: "lock", x: 540, y: 1230, size: 300, at: w(3, 8) + 0.05 },
      { kind: "line", d: ring.d, length: ring.length, at: w(3, 10) },
      { kind: "pulse", from: [540, 995], to: [540, 995], at: w(3, 12), dur: 1 },
    ],
  },
  {
    name: "07 CLIP 1 — القاعدة الأولى / 3% / 10% / 5x",
    start: cut(4, 0),
    enter: "whip",
    region: CLIP_TEXT,
    ...CLIP_SIZES,
    pages: [
      page([T("القاعدة", w(4, 0)), H("الأولى", w(4, 1))]),
      page([T("ما منخاطر", w(5, 0)), T("بأكتر من", w(5, 2)), N(w(5, 4), 3, { suffix: "%" })]),
      page([T("بالصفقة", w(5, 6)), H("الواحدة", w(5, 7))]),
      page([T("وبالمقابل", w(6, 0)), H("الهدف", w(6, 1))]),
      page([T("بيوصل", w(6, 2)), N(w(6, 3), 10, { suffix: "%" }), T("وأكتر", w(6, 5))]),
      page([T("صفقة", w(7, 1)), H("رابحة", w(7, 2)), T("وحدة", w(7, 3))]),
      page([T("بتغطي", w(7, 4)), N(w(7, 5), 3), T("صفقات خاسرة", w(7, 6))]),
    ],
    items: [
      {
        kind: "clip",
        ...FRAME,
        at: cut(4, 0),
        sources: [
          { from: cut(4, 0), src: "clips/clip-1.mp4", video: { clipFrom: 0 } },
          { from: cut(4, 0) + 1.0, src: "clips/stills/c1-chart.png" },
          { from: cut(7, 0), src: "clips/clip-1.mp4", video: { clipFrom: 2.55 } },
          { from: cut(7, 0) + 0.85, src: "clips/stills/c1-trade.png" },
        ],
        camera: [
          { at: cut(4, 0), cx: 440, cy: 860, z: 1.02 },
          { at: w(5, 0) - 0.1, cx: 330, cy: 1230, z: 1.55 },
          { at: w(6, 0) - 0.1, cx: 440, cy: 735, z: 1.02 },
          { at: cut(7, 0) + 0.45, cx: 440, cy: 520, z: 1.02 },
          { at: w(7, 4) - 0.1, cx: 655, cy: 600, z: 2.0 },
        ],
        notes: [
          // Rule 1 — risk: stop-loss -62.77 USD vs entry
          { kind: "box", x: 4, y: 1274, w: 384, h: 52, tone: "red", at: w(5, 1), until: cut(7, 0) },
          { kind: "box", x: 4, y: 1122, w: 300, h: 42, tone: "blue", at: w(5, 2), until: cut(7, 0) },
          { kind: "bracket", x: 470, y1: 1143, y2: 1312, tone: "red", at: w(5, 3), until: cut(7, 0) },
          { kind: "label", x: 560, y: 1228, tone: "red", at: w(5, 4), until: cut(7, 0), num: { to: 3, at: w(5, 4), prefix: "−", suffix: "%" }, size: 64 },
          // target: take-profit +336.27 USD
          { kind: "box", x: 4, y: 287, w: 392, h: 50, tone: "green", at: w(6, 1), until: cut(7, 0) },
          { kind: "bracket", x: 640, y1: 1143, y2: 324, tone: "green", at: w(6, 2), until: cut(7, 0) },
          { kind: "label", x: 730, y: 735, tone: "green", at: w(6, 3), until: cut(7, 0), num: { to: 10, at: w(6, 3), prefix: "+", suffix: "%" }, size: 64 },
          // one winning trade: +332.19 covers the losses (5x the -62.77 risk)
          { kind: "box", x: 700, y: 558, w: 150, h: 62, tone: "green", at: w(7, 1) },
          { kind: "circle", cx: 775, cy: 590, rx: 88, ry: 56, at: w(7, 3) },
          { kind: "label", x: 580, y: 440, tone: "blue", at: w(7, 4) + 0.1, num: { to: 5, at: w(7, 4) + 0.1, suffix: "x" }, size: 96 },
          { kind: "badge", x: 520, y: 760, win: false, at: w(7, 5) },
          { kind: "badge", x: 640, y: 760, win: false, at: w(7, 5) + 0.15 },
          { kind: "badge", x: 760, y: 760, win: false, at: w(7, 5) + 0.3 },
          { kind: "path", d: "M 775 662 L 775 705 L 500 705", length: 320, tone: "green", at: w(7, 7) },
        ],
      },
    ],
  },
  {
    name: "08 القاعدة التانية",
    start: cut(8, 0),
    enter: "zoom",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [page([T("القاعدة", w(8, 0)), H("التانية", w(8, 1))])],
    items: [
      { kind: "card", icon: "target", x: 540, y: 1230, size: 320, at: w(8, 0) + 0.05 },
      { kind: "line", d: "M 110 1230 L 370 1230", length: 260, at: w(8, 1) },
      { kind: "line", d: "M 970 1230 L 710 1230", length: 260, at: w(8, 1) },
      { kind: "pulse", from: [110, 1230], to: [370, 1230], at: w(8, 1) + 0.3, dur: 0.8 },
      { kind: "pulse", from: [970, 1230], to: [710, 1230], at: w(8, 1) + 0.3, dur: 0.8 },
    ],
  },
  {
    name: "09 CLIP 2 — 80% / 8 رابحين و2 خاسرين",
    start: cut(9, 0),
    enter: "blur",
    region: { top: 250, bottom: 525 },
    ...CLIP_SIZES,
    pages: [
      page([T("نسبة", w(9, 0)), T("نجاح", w(9, 1)), T("صفقاتنا", w(9, 2)), N(w(9, 3), 80, { suffix: "%" })]),
      page([T("من كل", w(10, 1)), N(w(10, 3), 10), T("صفقات", w(10, 4))]),
      page([N(w(10, 5), 8), T("رابحين", w(10, 6))]),
      page([N(w(10, 7), 2), T("بس خاسرين", w(10, 8))]),
    ],
    items: [
      {
        kind: "clip",
        x: 188,
        y: 640,
        w: 704,
        h: 930,
        at: cut(9, 0),
        sources: [
          { from: cut(9, 0), src: "clips/clip-2.mp4", video: { clipFrom: 8.4 } },
          { from: cut(9, 0) + 2.95, src: "clips/stills/c2-list10.png" },
        ],
        camera: [{ at: cut(9, 0), cx: 440, cy: 846, z: 0.8 }],
        notes: listNotes,
      },
      { kind: "counter", x: 540, y: 586, at: 31.4, wins: winTimes, losses: lossTimes },
    ],
  },
  {
    name: "10 قوة المعادلة",
    start: cut(11, 0),
    enter: "whip",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [page([T("وهون", w(11, 0)), H("بتبين", w(11, 1))], [T("قوة", w(11, 2)), H("المعادلة", w(11, 3))])],
    items: [
      { kind: "line", d: "M 100 1240 L 380 1240", length: 280, at: w(11, 0) + 0.1 },
      { kind: "line", d: "M 980 1240 L 700 1240", length: 280, at: w(11, 0) + 0.1 },
      { kind: "card", icon: "equals", x: 540, y: 1240, size: 300, at: w(11, 2) },
      { kind: "pulse", from: [100, 1240], to: [380, 1240], at: w(11, 1), dur: 0.7 },
      { kind: "pulse", from: [980, 1240], to: [700, 1240], at: w(11, 1), dur: 0.7 },
    ],
  },
  {
    name: "11 8 صفقات × 10% = 80%",
    start: cut(12, 0),
    enter: "zoom",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [page([N(w(12, 0), 8), T("صفقات", w(12, 1))], [T("بيعطوا", w(12, 4)), N(w(12, 5), 80, { suffix: "%" })])],
    items: [
      {
        kind: "ratio",
        x: 540,
        y: 1050,
        gap: 108,
        size: 88,
        at: w(12, 0),
        marks: Array.from({ length: 8 }, (_, k) => ({ win: true, at: w(12, 0) + 0.12 + k * 0.12 })),
      },
      { kind: "line", d: "M 540 1100 L 540 1215", length: 115, at: w(12, 2) - 0.1 },
      { kind: "tile", x: 540, y: 1320, w: 470, h: 210, at: w(12, 2), num: { to: 10, at: w(12, 2), prefix: "×", suffix: "%" }, tone: "green" },
      { kind: "line", d: "M 540 1425 L 540 1540", length: 115, at: w(12, 5) },
    ],
  },
  {
    name: "12 صفقتين × 3% = 6%",
    start: cut(13, 0),
    enter: "whip",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [page([N(w(13, 0), 2), T("خاسرين", w(13, 1))], [T("بياخدوا", w(13, 4)), N(w(13, 5), 6, { suffix: "%" }), T("بس", w(13, 7))])],
    items: [
      {
        kind: "ratio",
        x: 540,
        y: 1050,
        gap: 150,
        size: 110,
        at: w(13, 0),
        marks: [
          { win: false, at: w(13, 0) + 0.15 },
          { win: false, at: w(13, 1) },
        ],
      },
      { kind: "line", d: "M 540 1110 L 540 1215", length: 105, at: w(13, 2) - 0.1 },
      { kind: "tile", x: 540, y: 1320, w: 470, h: 210, at: w(13, 2), num: { to: 3, at: w(13, 2), prefix: "×", suffix: "%" }, tone: "red" },
      { kind: "line", d: "M 540 1425 L 540 1540", length: 115, at: w(13, 5) },
      { kind: "riser", at: w(14, 1) - 1.75 },
    ],
  },
  {
    name: "13 الصافي 74% (biggest reveal)",
    start: cut(14, 0),
    enter: "zoom",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [page([T("والصافي", w(14, 0)), N(w(14, 1), 74, { suffix: "%" })], [T("من", w(14, 4)), N(w(14, 5), 10), T("صفقات", w(14, 6))])],
    items: [
      { kind: "tile", x: 750, y: 1080, w: 300, h: 140, at: w(14, 0) + 0.05, text: "+80%", tone: "green", size: 80 },
      { kind: "tile", x: 330, y: 1080, w: 300, h: 140, at: w(14, 0) + 0.25, text: "−6%", tone: "red", size: 80 },
      { kind: "line", d: "M 750 1150 L 540 1260", length: 240, at: w(14, 1) },
      { kind: "line", d: "M 330 1150 L 540 1260", length: 240, at: w(14, 1) },
      { kind: "card", icon: "equals", x: 540, y: 1280, size: 110, at: w(14, 1) + 0.3 },
      {
        kind: "ratio",
        x: 540,
        y: 1450,
        gap: 86,
        size: 72,
        at: w(14, 1) + 0.4,
        marks: Array.from({ length: 10 }, (_, k) => ({ win: k < 8, at: w(14, 4) + k * 0.09 })),
      },
      { kind: "impact", at: w(14, 1) + 0.8 },
    ],
  },
  {
    name: "14 CLIP 2 — 5 أيام / 1–3 صفقات",
    start: cut(15, 0),
    enter: "blur",
    region: CLIP_TEXT,
    ...CLIP_SIZES,
    pages: [],
    items: [
      { kind: "pill", y: 345, at: w(15, 1), text: "أيام تداول بالأسبوع", num: { to: 5, at: w(15, 1) } },
      { kind: "pill", y: 510, at: w(15, 6), text: "صفقات باليوم", num: { from: 1, to: 3, at: w(15, 7), prefix: "1–" } },
      {
        kind: "clip",
        ...FRAME,
        at: cut(15, 0),
        sources: [{ from: cut(15, 0), src: "clips/clip-2.mp4", video: { clipFrom: 2.0 } }],
        camera: [{ at: cut(15, 0), cx: 440, cy: 760, z: 1.02 }],
        notes: [],
      },
      { kind: "scan", x: 110, w: 860, y1: 680, y2: 1530, at: w(15, 0), until: cut(15, 10) },
    ],
  },
  {
    name: "15 بنهاية كل أسبوع",
    start: cut(15, 10),
    enter: "whip",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [page([T("بنوصل", w(15, 10)), T("بنهاية", w(15, 11)), T("كل", w(15, 12)), H("أسبوع", w(15, 13))])],
    items: [{ kind: "bars", x: 140, y: 990, w: 800, h: 520, at: w(15, 10) + 0.05, values: [0.32, 0.47, 0.6, 0.76, 0.95] }],
  },
  {
    name: "16 80% وأكتر",
    start: cut(15, 14),
    enter: "zoom",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [page([T("لأرباح", w(15, 14)), T("بتوصل", w(15, 15)), N(w(15, 16), 80, { suffix: "%" }), T("وأكتر", w(15, 18))])],
    items: [
      { kind: "gauge", cx: 540, cy: 1255, r: 290, pct: 0.8, at: w(15, 16) },
      { kind: "card", icon: "up", x: 540, y: 1255, size: 210, at: w(15, 14) + 0.05, tone: "green" },
      { kind: "impact", at: w(15, 16) + 0.8 },
    ],
  },
  {
    name: "17 مو كلام نظري",
    start: cut(16, 0),
    enter: "blur",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [page([T("وهاد", w(16, 0)), T("مو", w(16, 1)), T("كلام", w(16, 2)), H("نظري", w(16, 3))])],
    items: [
      { kind: "strike", x1: 260, x2: 820, y: 645, at: w(16, 3) + 0.25 },
      { kind: "card", icon: "doc", x: 540, y: 1250, size: 320, at: w(16, 0) + 0.05 },
      { kind: "card", icon: "check", x: 700, y: 1100, size: 130, at: w(16, 3), tone: "green" },
    ],
  },
  {
    name: "18 CLIP 2 — نتائجنا موثقة / آخر سنة",
    start: cut(17, 0),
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
        at: cut(17, 0),
        sources: [
          { from: cut(17, 0), src: "clips/clip-2.mp4", video: { clipFrom: 8.57 } },
          { from: w(18, 0) - 0.05, src: "clips/stills/c2-lastyear.png" },
        ],
        camera: [
          { at: cut(17, 0), cx: 440, cy: 760, z: 1.02 },
          { at: 62.4, cx: 440, cy: 1180, z: 1.02 },
          { at: w(18, 0) - 0.2, cx: 440, cy: 800, z: 1.02 },
        ],
        notes: [
          { kind: "box", x: 6, y: 1540, w: 868, h: 58, tone: "green", at: w(17, 6), until: w(18, 0) - 0.2 },
          { kind: "circle", cx: 440, cy: 891, rx: 405, ry: 62, at: w(18, 1) },
          { kind: "badge", x: 781, y: 891, win: true, at: w(18, 2) },
        ],
      },
      { kind: "scan", x: 110, w: 860, y1: 680, y2: 1530, at: w(17, 0), until: 62.3 },
    ],
  },
  {
    name: "19 نسخ الصفقات لكل عميل",
    start: cut(19, 0),
    enter: "zoom",
    region: TEXT_TOP,
    ...TEXT_SIZES,
    pages: [
      page([T("وكل", w(19, 0)), H("صفقة", w(19, 1)), T("منفتحها", w(19, 2))], [T("على", w(19, 3)), H("حسابنا", w(19, 4))]),
      page([T("بتتنفذ", w(19, 5)), H("تلقائياً", w(19, 6))]),
      page([T("على حساب", w(19, 7)), T("كل", w(19, 9)), H("عميل", w(19, 10))], [T("عم", w(19, 11)), H("ينسخنا", w(19, 12))]),
      page([T("بنفس", w(19, 13)), H("النسبة", w(19, 14))], [T("ونفس", w(19, 15)), H("النتيجة", w(19, 16))]),
    ],
    items: [
      { kind: "card", icon: "chart", x: 540, y: 1020, size: 190, at: w(19, 1) },
      { kind: "line", d: "M 540 1115 L 240 1325", length: 366, at: w(19, 5) },
      { kind: "line", d: "M 540 1115 L 540 1325", length: 210, at: w(19, 5) },
      { kind: "line", d: "M 540 1115 L 840 1325", length: 366, at: w(19, 5) },
      { kind: "card", icon: "user", x: 840, y: 1420, size: 190, at: w(19, 6) },
      { kind: "card", icon: "user", x: 540, y: 1420, size: 190, at: w(19, 6) + 0.15 },
      { kind: "card", icon: "user", x: 240, y: 1420, size: 190, at: w(19, 6) + 0.3 },
      { kind: "pulse", from: [540, 1115], to: [240, 1325], at: w(19, 6), dur: 0.9 },
      { kind: "pulse", from: [540, 1115], to: [540, 1325], at: w(19, 6), dur: 0.9 },
      { kind: "pulse", from: [540, 1115], to: [840, 1325], at: w(19, 6), dur: 0.9 },
      { kind: "card", icon: "check", x: 915, y: 1345, size: 86, at: w(19, 14), tone: "green" },
      { kind: "card", icon: "check", x: 615, y: 1345, size: 86, at: w(19, 14) + 0.15, tone: "green" },
      { kind: "card", icon: "check", x: 315, y: 1345, size: 86, at: w(19, 14) + 0.3, tone: "green" },
    ],
  },
  {
    name: "20 CLIP 2 — النتائج قدامك / الرابط / قرر بنفسك",
    start: cut(20, 0),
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
        ...FRAME,
        at: cut(20, 0),
        sources: [
          { from: cut(20, 0), src: "clips/clip-2.mp4", video: { clipFrom: 22.6 } },
          { from: cut(20, 0) + 0.7, src: "clips/stills/c2-acctB.png" },
          { from: cut(21, 0) - 0.3, src: "clips/clip-2.mp4", video: { clipFrom: 24.85 } },
          { from: cut(21, 0) + 0.6, src: "clips/stills/c2-channel.png" },
        ],
        camera: [
          { at: cut(20, 0), cx: 440, cy: 760, z: 1.02 },
          { at: w(20, 2) - 0.1, cx: 600, cy: 1110, z: 1.6 },
          { at: cut(21, 0), cx: 440, cy: 600, z: 1.02 },
        ],
        notes: [
          { kind: "box", x: 716, y: 1156, w: 160, h: 48, tone: "green", at: w(20, 1), until: cut(21, 0) - 0.4 },
          { kind: "circle", cx: 450, cy: 280, rx: 150, ry: 150, at: w(21, 1) },
        ],
      },
      { kind: "arrow", x: 540, y1: 1420, y2: 1545, at: w(20, 3), until: cut(21, 0) - 0.4 },
    ],
  },
];

/** Make sure every scene has a visual on screen from its first frame (no empty frame at a cut). */
const VISUAL = new Set(["card", "tile", "ratio", "clip", "lineChart", "bars", "gauge"]);
export const SCENES: SceneDef[] = RAW_SCENES.map((scene) => {
  const visuals = scene.items.filter((i) => VISUAL.has(i.kind));
  if (visuals.length === 0) {
    return scene;
  }
  const first = visuals.reduce((a, b) => ("at" in a && "at" in b && b.at < a.at ? b : a));
  return {
    ...scene,
    items: scene.items.map((i) => (i === first && i.at > scene.start ? { ...i, at: scene.start } : i)),
  };
});
