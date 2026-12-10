import type { Bg } from "./lib/theme";
import type { TransitionKind } from "./components/SceneShell";
import type { IconName } from "./components/Icons";
import { w } from "./lib/words";

/** A kinetic word. `hero` = the one huge key word of the scene. */
export type WordItem = {
  kind: "word";
  text: string;
  at: number;
  x?: number;
  y?: number;
  hero?: boolean;
  size?: number;
  red?: boolean;
};
export type CardItem = { kind: "card"; icon: IconName; at: number; x?: number; y?: number; size?: number; dim?: boolean };
export type LineItem = { kind: "line"; d: string; at: number; length: number; width?: number; white?: boolean };
export type PillItem = { kind: "pill"; text: string; at: number; y: number };
export type ClipItem = { kind: "clip"; src: string; at: number; clipFrom: number; y?: number; width?: number };
export type UiItem = { kind: "ui"; at: number; typeAt: number; clickAt: number; y?: number };
export type ImpactItem = { kind: "impact"; at: number };

export type Item = WordItem | CardItem | LineItem | PillItem | ClipItem | UiItem | ImpactItem;

export type SceneDef = {
  name: string;
  /** Cut-in time (s) on the voiceover timeline. */
  start: number;
  bg: Bg;
  /** Transition used to enter this scene (ignored for the first scene). */
  enter: TransitionKind;
  items: Item[];
};

const LEAD = 0.13; // cut slightly before the first word of the scene
const cut = (seg: number, i: number) => Math.max(0, w(seg, i) - LEAD);

const word = (text: string, at: number, x = 0, y = 0, extra: Partial<WordItem> = {}): WordItem => ({
  kind: "word",
  text,
  at,
  x,
  y,
  ...extra,
});
const hero = (text: string, at: number, y = 0, size?: number, x = 0): WordItem => ({
  kind: "word",
  text,
  at,
  x,
  y,
  hero: true,
  size,
});

/** SVG arc path (degrees clockwise from 12 o'clock), frame pixel coordinates. */
const arc = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  const x = cx + r * Math.cos(a);
  const y = cy + r * Math.sin(a);
  return { d: `M ${cx} ${cy - r} A ${r} ${r} 0 ${deg > 180 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}`, length: (r * deg * Math.PI) / 180 };
};
const ring80 = arc(540, 1020, 300, 288);

export const SCENES: SceneDef[] = [
  {
    name: "01 Hook 80%",
    start: 0,
    bg: "B",
    enter: "blur",
    items: [
      word("أرباح", w(0, 0), 230, -330, { size: 88 }),
      word("بتوصل", w(0, 1), -170, -250, { size: 88 }),
      hero("80%", w(0, 2), 0, 340),
      word("بالأسبوع", w(0, 4), 200, 270, { size: 88 }),
      word("الواحد", w(0, 5), -210, 330, { size: 88 }),
    ],
  },
  {
    name: "02 بعد الربح والخسارة",
    start: cut(1, 0),
    bg: "A",
    enter: "whip",
    items: [
      word("بعد", w(1, 0), 250, -240, { red: true }),
      hero("الربح", w(1, 1), 0, 270),
      word("والخسارة", w(1, 2), -170, 250, { red: true }),
    ],
  },
  {
    name: "03 مستحيل",
    start: cut(2, 0),
    bg: "C",
    enter: "blur",
    items: [
      word("أغلب", w(2, 0), 240, -430),
      word("الناس", w(2, 1), -150, -370),
      word("بتشوف", w(2, 2), 220, -210),
      word("هالرقم", w(2, 3), -210, -150),
      word("وبتقول", w(2, 4), 190, 30),
      hero("مستحيل", w(2, 5), 290, 250),
    ],
  },
  {
    name: "04 الحقيقة",
    start: cut(3, 0),
    bg: "A",
    enter: "whip",
    items: [
      word("بس", w(3, 0), 280, -310),
      hero("الحقيقة", w(3, 1), -60, 250),
      word("إنو", w(3, 2), 240, 210),
      word("ورا", w(3, 3), 40, 210),
      word("هالرقم", w(3, 4), -220, 300),
    ],
  },
  {
    name: "05 معادلة",
    start: cut(3, 5),
    bg: "B",
    enter: "zoom",
    items: [
      word("في", w(3, 5), 220, -240),
      hero("معادلة", w(3, 6), 0, 260),
      word("واضحة", w(3, 7), -170, 250),
    ],
  },
  {
    name: "06 نظام",
    start: cut(3, 8),
    bg: "C",
    enter: "blur",
    items: [
      hero("ونظام", w(3, 8), -220, 270),
      word("ما", w(3, 9), 300, 70),
      word("منتنازل", w(3, 10), 80, 70),
      word("عنه", w(3, 11), -200, 70),
      word("بأي", w(3, 12), 170, 230),
      word("صفقة", w(3, 13), -40, 230),
    ],
  },
  {
    name: "07 القاعدة الأولى",
    start: cut(4, 0),
    bg: "B",
    enter: "whip",
    items: [
      word("القاعدة", w(4, 0), 0, -260),
      hero("الأولى", w(4, 1), 20, 280),
    ],
  },
  {
    name: "08 مخاطرة 3%",
    start: cut(5, 0),
    bg: "A",
    enter: "zoom",
    items: [
      { kind: "line", d: "M 540 0 L 540 380", at: w(5, 0), length: 380 },
      { kind: "card", icon: "shield", at: w(5, 0) + 0.15, y: -480 },
      word("منخاطر", w(5, 1), 180, -200),
      word("بأكتر", w(5, 2), -180, -200),
      hero("3%", w(5, 4), 60, 320),
      word("بالصفقة", w(5, 6), 160, 320),
      word("الواحدة", w(5, 7), -170, 320),
    ],
  },
  {
    name: "09 الهدف 10%",
    start: cut(6, 0),
    bg: "C",
    enter: "whip",
    items: [
      { kind: "card", icon: "target", at: w(6, 0), y: -460 },
      word("وبالمقابل", w(6, 0), 200, -180),
      word("الهدف", w(6, 1), -230, -180),
      hero("10%", w(6, 3), 100, 320),
      word("وأكتر", w(6, 5), -150, 380),
    ],
  },
  {
    name: "10 صفقة رابحة وحدة",
    start: cut(7, 0),
    bg: "A",
    enter: "blur",
    items: [
      { kind: "card", icon: "up", at: w(7, 1), y: -400, size: 260 },
      word("صفقة", w(7, 1), 190, -80),
      hero("رابحة", w(7, 2), 160, 270),
      word("وحدة", w(7, 3), -170, 390),
    ],
  },
  {
    name: "11 بتغطي تلات",
    start: cut(7, 4),
    bg: "C",
    enter: "whip",
    items: [
      word("بتغطي", w(7, 4), 0, -470),
      hero("تلات", w(7, 5), -220, 270),
      { kind: "card", icon: "down", at: w(7, 5), x: 280, y: 330, size: 190 },
      { kind: "card", icon: "down", at: w(7, 5) + 0.15, x: 0, y: 330, size: 190 },
      { kind: "card", icon: "down", at: w(7, 5) + 0.3, x: -280, y: 330, size: 190 },
      word("صفقات", w(7, 6), 150, 30),
      word("خاسرة", w(7, 7), -150, 30),
    ],
  },
  {
    name: "12 القاعدة التانية",
    start: cut(8, 0),
    bg: "B",
    enter: "zoom",
    items: [
      word("القاعدة", w(8, 0), 0, -260),
      hero("التانية", w(8, 1), 20, 270),
    ],
  },
  {
    name: "13 نسبة نجاح 80%",
    start: cut(9, 0),
    bg: "C",
    enter: "blur",
    items: [
      word("نسبة", w(9, 0), 230, -460),
      word("نجاح", w(9, 1), 30, -460),
      word("صفقاتنا", w(9, 2), -200, -460),
      { kind: "line", d: ring80.d, length: ring80.length, at: w(9, 3), width: 5 },
      hero("80%", w(9, 3), 60, 250),
    ],
  },
  {
    name: "14 من كل عشر",
    start: cut(10, 0),
    bg: "A",
    enter: "whip",
    items: [
      word("من", w(10, 1), 220, -290),
      word("كل", w(10, 2), 60, -290),
      hero("عشر", w(10, 3), 0, 320),
      word("صفقات", w(10, 4), -160, 290),
    ],
  },
  {
    name: "15 تمانية واتنين",
    start: cut(10, 5),
    bg: "C",
    enter: "blur",
    items: [
      hero("تمانية", w(10, 5), -430, 230),
      word("رابحين", w(10, 6), 170, -200),
      word("واتنين", w(10, 7), -160, -200),
      word("بس", w(10, 8), 90, -80),
      word("خاسرين", w(10, 9), -110, -80),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map(
        (i): CardItem => ({
          kind: "card",
          icon: "check",
          at: w(10, 5) + i * 0.15,
          x: 340 - (i % 5) * 170,
          y: 190 + Math.floor(i / 5) * 180,
          size: 140,
        }),
      ),
      ...[8, 9].map(
        (i, k): CardItem => ({
          kind: "card",
          icon: "x",
          at: w(10, 7) + k * 0.15,
          x: 340 - (i % 5) * 170,
          y: 190 + Math.floor(i / 5) * 180,
          size: 140,
          dim: true,
        }),
      ),
    ],
  },
  {
    name: "16 قوة المعادلة",
    start: cut(11, 0),
    bg: "B",
    enter: "whip",
    items: [
      word("وهون", w(11, 0), 220, -300),
      word("بتبين", w(11, 1), -160, -300),
      word("قوة", w(11, 2), 0, -130),
      hero("المعادلة", w(11, 3), 130, 240),
    ],
  },
  {
    name: "17 8 × 10% = 80%",
    start: cut(12, 0),
    bg: "A",
    enter: "zoom",
    items: [
      word("8 صفقات", w(12, 0), 190, -330),
      word("× 10%", w(12, 2), -210, -330),
      word("بيعطوا", w(12, 4), 0, -160),
      hero("+80%", w(12, 5), 110, 320),
    ],
  },
  {
    name: "18 2 × 3% = 6%",
    start: cut(13, 0),
    bg: "C",
    enter: "whip",
    items: [
      word("صفقتين", w(13, 0), 290, -340),
      word("خاسرين", w(13, 1), 30, -340),
      word("× 3%", w(13, 2), -250, -340),
      word("بياخدوا", w(13, 4), 0, -170),
      hero("6%", w(13, 5), 90, 330),
      word("بس", w(13, 7), 0, 340),
    ],
  },
  {
    name: "19 الصافي 74% (IMPACT)",
    start: cut(14, 0),
    bg: "B",
    enter: "zoom",
    items: [
      word("والصافي", w(14, 0), 0, -310),
      hero("74%", w(14, 1), 0, 370),
      { kind: "impact", at: w(14, 1) },
      word("من", w(14, 4), 200, 300),
      word("عشر", w(14, 5), 40, 300),
      word("صفقات", w(14, 6), -170, 300),
    ],
  },
  {
    name: "20 خمس أيام",
    start: cut(15, 0),
    bg: "C",
    enter: "blur",
    items: [
      hero("5", w(15, 1), -260, 380),
      { kind: "pill", text: "أيام تداول بالأسبوع", at: w(15, 2), y: 200 },
    ],
  },
  {
    name: "21 1–3 صفقات باليوم",
    start: cut(15, 5),
    bg: "A",
    enter: "whip",
    items: [
      word("ومن", w(15, 5), 220, -280),
      word("صفقة", w(15, 6), 30, -280),
      hero("1–3", w(15, 7), 0, 320),
      word("صفقات", w(15, 8), 150, 280),
      word("باليوم", w(15, 9), -160, 280),
    ],
  },
  {
    name: "22 كل أسبوع",
    start: cut(15, 10),
    bg: "B",
    enter: "zoom",
    items: [
      word("بنوصل", w(15, 10), 220, -290),
      word("بنهاية", w(15, 11), -160, -290),
      word("كل", w(15, 12), 0, -120),
      hero("أسبوع", w(15, 13), 120, 270),
    ],
  },
  {
    name: "23 80% وأكتر",
    start: cut(15, 14),
    bg: "A",
    enter: "blur",
    items: [
      word("لأرباح", w(15, 14), 200, -300),
      word("بتوصل", w(15, 15), -170, -300),
      hero("80%", w(15, 16), 0, 340),
      { kind: "line", d: "M 790 1140 L 290 1140", at: w(15, 17), length: 500, width: 6 },
      word("وأكتر", w(15, 18), 0, 320),
    ],
  },
  {
    name: "24 مو كلام نظري",
    start: cut(16, 0),
    bg: "C",
    enter: "whip",
    items: [
      word("وهاد", w(16, 0), 220, -270),
      word("مو", w(16, 1), 60, -270),
      word("كلام", w(16, 2), -150, -270),
      hero("نظري", w(16, 3), 30, 280),
      { kind: "line", d: "M 810 1000 L 270 1000", at: w(16, 3) + 0.2, length: 540, width: 8, white: true },
    ],
  },
  {
    name: "25 كليب 1 — نتائجنا موثقة",
    start: cut(17, 0),
    bg: "A",
    enter: "blur",
    items: [
      { kind: "clip", src: "clips/clip-1.mp4", at: w(17, 0), clipFrom: 0, y: 200, width: 540 },
      word("نتائجنا", w(17, 1), 190, -790, { size: 60 }),
      word("الحقيقية", w(17, 2), -170, -790, { size: 60 }),
      hero("موثقة", w(17, 3), -590, 190),
    ],
  },
  {
    name: "26 كليب 2 — يوم بيوم",
    start: cut(17, 4),
    bg: "C",
    enter: "whip",
    items: [
      { kind: "clip", src: "clips/clip-2.mp4", at: w(17, 4), clipFrom: 1.5, y: 200, width: 540 },
      word("يوم", w(17, 4), 250, -800, { size: 60 }),
      hero("بيوم", w(17, 5), -590, 190),
      word("وأسبوع", w(17, 6), 20, -800, { size: 60 }),
      word("بأسبوع", w(17, 7), -230, -800, { size: 60 }),
    ],
  },
  {
    name: "27 كليب 2 — آخر سنة",
    start: cut(18, 0),
    bg: "A",
    enter: "blur",
    items: [
      { kind: "clip", src: "clips/clip-2.mp4", at: w(18, 0), clipFrom: 11.87, y: 200, width: 540 },
      word("ولآخر", w(18, 0), 210, -790, { size: 60 }),
      hero("سنة", w(18, 1), -590, 200),
      word("كاملة", w(18, 2), -210, -790, { size: 60 }),
    ],
  },
  {
    name: "28 واجهة — كل صفقة منفتحها",
    start: cut(19, 0),
    bg: "C",
    enter: "zoom",
    items: [
      { kind: "ui", at: w(19, 0), typeAt: w(19, 0) + 0.3, clickAt: w(19, 4) + 0.15, y: 200 },
      word("وكل", w(19, 0), 260, -800, { size: 60 }),
      hero("صفقة", w(19, 1), -610, 190),
      word("منفتحها", w(19, 2), -230, -800, { size: 60 }),
      word("على", w(19, 3), 110, -430, { size: 60 }),
      word("حسابنا", w(19, 4), -80, -430, { size: 60 }),
    ],
  },
  {
    name: "29 تلقائياً",
    start: cut(19, 5),
    bg: "B",
    enter: "whip",
    items: [
      { kind: "card", icon: "bolt", at: w(19, 5), y: -330, size: 240 },
      word("بتتنفذ", w(19, 5), 0, -20),
      hero("تلقائياً", w(19, 6), 220, 240),
    ],
  },
  {
    name: "30 كل عميل عم ينسخنا",
    start: cut(19, 7),
    bg: "C",
    enter: "blur",
    items: [
      { kind: "line", d: "M 540 0 L 540 330", at: w(19, 7), length: 330 },
      { kind: "card", icon: "chart", at: w(19, 7) + 0.1, y: -530, size: 200 },
      { kind: "line", d: "M 540 530 C 540 700 240 680 240 860", at: w(19, 9), length: 420 },
      { kind: "line", d: "M 540 530 L 540 860", at: w(19, 9), length: 330 },
      { kind: "line", d: "M 540 530 C 540 700 840 680 840 860", at: w(19, 9), length: 420 },
      { kind: "card", icon: "user", at: w(19, 10), x: 300, y: 0, size: 180 },
      { kind: "card", icon: "user", at: w(19, 10) + 0.15, x: 0, y: 0, size: 180 },
      { kind: "card", icon: "user", at: w(19, 10) + 0.3, x: -300, y: 0, size: 180 },
      word("على", w(19, 7), 200, 250),
      word("حساب", w(19, 8), 30, 250),
      word("كل", w(19, 9), -150, 250),
      hero("عميل", w(19, 10), 470, 220),
      word("عم", w(19, 11), 140, 700),
      word("ينسخنا", w(19, 12), -70, 700),
    ],
  },
  {
    name: "31 نفس النتيجة",
    start: cut(19, 13),
    bg: "A",
    enter: "whip",
    items: [
      word("بنفس", w(19, 13), 220, -290),
      word("النسبة", w(19, 14), -160, -290),
      word("ونفس", w(19, 15), 0, -120),
      hero("النتيجة", w(19, 16), 140, 250),
    ],
  },
  {
    name: "32 كليب 2 — النتائج قدامك + الرابط",
    start: cut(20, 0),
    bg: "C",
    enter: "zoom",
    items: [
      { kind: "clip", src: "clips/clip-2.mp4", at: w(20, 0), clipFrom: 17.4, y: 40, width: 440 },
      word("النتائج", w(20, 0), 190, -810, { size: 56 }),
      word("كلها", w(20, 1), -170, -810, { size: 56 }),
      hero("قدامك", w(20, 2), -620, 170),
      { kind: "pill", text: "بالرابط تحت الفيديو ↓", at: w(20, 3), y: 730 },
    ],
  },
  {
    name: "33 قرر بنفسك",
    start: cut(21, 0),
    bg: "B",
    enter: "blur",
    items: [
      word("شوفها", w(21, 0), 200, -300),
      word("بعينك", w(21, 1), -170, -300),
      word("وقرر", w(21, 2), 0, -120),
      hero("بنفسك", w(21, 3), 140, 270),
    ],
  },
];
