import React, { useId } from "react";
import { interpolate } from "remotion";
import { useGlobalFrame } from "../lib/scene-context";
import { clamp, inOutCubic, popSpring, span } from "../lib/anim";
import { COLORS, FPS, SHADOW, STROKE } from "../lib/theme";
import type { NumSpec } from "../types";
import { Icon } from "./Icons";
import {
  Card, Count, DrawPath, Gear, Label, MarkBadge, Person, Pop, Svg, pointAt, polyD, polyLength, useDraw, usePop,
} from "./kit";

const sec = (frame: number) => frame / FPS;
const Arrowhead: React.FC<{ x: number; y: number; angle: number; color: string; size?: number }> = ({ x, y, angle, color, size = 26 }) => (
  <path
    d={`M ${size * 0.4} 0 L ${-size * 0.7} ${-size * 0.6} L ${-size * 0.7} ${size * 0.6} Z`}
    fill={color}
    stroke={color}
    strokeWidth={STROKE}
    strokeLinejoin="round"
    transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI})`}
  />
);

/* ============ 1. Profits growing: chart draws itself upward, +80% badge counts ============ */
export const GrowthChart: React.FC<{ at: number; drawAt: number; dur: number; num: NumSpec }> = ({ at, drawAt, dur, num }) => {
  const id = useId().replace(/:/g, "");
  const prog = useDraw(drawAt, dur);
  const W = 860;
  const H = 660;
  const pts = [[70, 560], [150, 500], [220, 525], [300, 430], [370, 455], [450, 350], [520, 375], [600, 260], [670, 285], [760, 150]];
  const head = pointAt(pts, prog);
  const area = `${polyD(pts)} L 760 600 L 70 600 Z`;
  return (
    <>
      <Card x={540} y={1175} w={W} h={H} at={at}>
        <Svg w={W} h={H}>
          <defs>
            <clipPath id={`a${id}`}>
              <rect x={0} y={0} width={70 + 700 * prog} height={H} />
            </clipPath>
          </defs>
          {[150, 280, 410, 540].map((y) => (
            <line key={y} x1={60} x2={800} y1={y} y2={y} stroke={COLORS.inkFaint} strokeWidth={STROKE} strokeLinecap="round" />
          ))}
          <path d={area} fill={COLORS.blueSoft} clipPath={`url(#a${id})`} />
          <DrawPath d={polyD(pts)} length={polyLength(pts)} progress={prog} color={COLORS.blue} />
          {prog > 0.02 ? <Arrowhead x={head.x} y={head.y} angle={head.angle} color={COLORS.blue} /> : null}
        </Svg>
      </Card>
      <Pop x={420} y={935} w={250} h={104} at={num.at} style={{ background: COLORS.green, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: SHADOW }}>
        <Label color={COLORS.card} size={64}>
          +<Count num={num} />
        </Label>
      </Pop>
    </>
  );
};

/* ============ 2. Profit and loss: line rises, dips red, recovers ============ */
export const DipRecover: React.FC<{ at: number; upAt: number; dipAt: number }> = ({ at, upAt, dipAt }) => {
  const up = [[70, 470], [200, 380], [330, 250]];
  const dip = [[330, 250], [430, 340], [520, 450]];
  const rec = [[520, 450], [640, 330], [790, 140]];
  const p1 = useDraw(upAt, 0.45);
  const p2 = useDraw(dipAt, 0.4);
  const p3 = useDraw(dipAt + 0.38, 0.5);
  const head = pointAt(rec, p3);
  const peak = usePop(upAt + 0.4);
  const trough = usePop(dipAt + 0.35);
  return (
    <Card x={540} y={1170} w={860} h={600} at={at}>
      <Svg w={860} h={600}>
        <line x1={60} x2={800} y1={520} y2={520} stroke={COLORS.inkFaint} strokeWidth={STROKE} strokeLinecap="round" />
        <DrawPath d={polyD(up)} length={polyLength(up)} progress={p1} color={COLORS.green} />
        <DrawPath d={polyD(dip)} length={polyLength(dip)} progress={p2} color={COLORS.red} />
        <DrawPath d={polyD(rec)} length={polyLength(rec)} progress={p3} color={COLORS.green} />
        {p3 > 0.02 ? <Arrowhead x={head.x} y={head.y} angle={head.angle} color={COLORS.green} /> : null}
        {peak.visible ? <circle cx={330} cy={250} r={16 * peak.p} fill={COLORS.card} stroke={COLORS.green} strokeWidth={STROKE} /> : null}
        {trough.visible ? <circle cx={520} cy={450} r={16 * trough.p} fill={COLORS.card} stroke={COLORS.red} strokeWidth={STROKE} /> : null}
      </Svg>
    </Card>
  );
};

/* ============ 3. People look at the number and say "impossible" ============ */
export const PeopleDoubt: React.FC<{ at: number; lookAt: number; num: NumSpec; shockAt: number }> = ({ at, lookAt, num, shockAt }) => {
  const frame = useGlobalFrame();
  const s = sec(frame);
  const xs = [810, 540, 270];
  const look = useDraw(lookAt, 0.5);
  return (
    <>
      <Card x={540} y={905} w={440} h={210} at={at} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Label color={COLORS.blue} size={130}>
          <Count num={num} />
        </Label>
      </Card>
      <Svg w={1080} h={1920}>
        {xs.map((x, i) => (
          <DrawPath key={`l${i}`} d={`M ${x} 1290 L ${540 + (x - 540) * 0.35} 1030`} length={300} progress={look} color={COLORS.inkSoft} dash="2 18" />
        ))}
        {xs.map((x, i) => {
          const local = frame - Math.round((at + 0.1 + i * 0.12) * FPS);
          if (local < 0) return null;
          const p = popSpring(local);
          const shake = s > shockAt ? Math.sin((s - shockAt) * 22) * 9 * Math.exp(-(s - shockAt) * 2.2) : 0;
          return (
            <g key={i} opacity={Math.min(1, local / 6)} transform={`translate(0 ${(1 - p) * 40})`}>
              <Person x={x} y={1395} s={1} color={i === 1 ? COLORS.ink : COLORS.blue} tilt={shake} />
            </g>
          );
        })}
      </Svg>
      {xs.map((x, i) => (
        <Card key={i} x={x} y={1190} w={150} h={104} at={shockAt + i * 0.12} radius={52} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Label size={64}>?!</Label>
        </Card>
      ))}
    </>
  );
};

/* ============ 4. The truth behind the number: magnifier reveals the engine ============ */
export const Magnifier: React.FC<{ at: number; moveAt: number; pulseAt: number }> = ({ at, moveAt, pulseAt }) => {
  const id = useId().replace(/:/g, "");
  const frame = useGlobalFrame();
  const s = sec(frame);
  const m = span(frame, moveAt, 0.8);
  const lx = interpolate(m, [0, 1], [880, 600]);
  const ly = interpolate(m, [0, 1], [1500, 1150]);
  const pulse = s > pulseAt && s < pulseAt + 0.36 ? 1 + 0.08 * Math.sin((Math.PI * (s - pulseAt)) / 0.36) : 1;
  const lens = usePop(moveAt - 0.1);
  const R = 150;
  return (
    <>
      <Card x={540} y={1130} w={580} h={300} at={at} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Label color={COLORS.blue} size={150}>
          80%
        </Label>
      </Card>
      {lens.visible ? (
        <Svg w={1080} h={1920} style={{ opacity: lens.t }}>
          <defs>
            <clipPath id={`l${id}`}>
              <circle cx={0} cy={0} r={R - 2} />
            </clipPath>
          </defs>
          <g transform={`translate(${lx} ${ly}) scale(${pulse * (0.85 + 0.15 * lens.p)})`}>
            <line x1={R * 0.72} y1={R * 0.72} x2={R * 1.6} y2={R * 1.6} stroke={COLORS.ink} strokeWidth={30} strokeLinecap="round" />
            <circle r={R} fill={COLORS.card} style={{ filter: "drop-shadow(0 20px 40px rgba(15,27,61,0.12))" }} />
            <g clipPath={`url(#l${id})`}>
              <Gear x={-35} y={-20} r={72} teeth={10} angle={s * 90} color={COLORS.blue} />
              <Gear x={68} y={62} r={44} teeth={7} angle={-s * 90 * (10 / 7) + 12} color={COLORS.ink} />
            </g>
            <circle r={R} fill="none" stroke={COLORS.ink} strokeWidth={STROKE * 3} />
          </g>
        </Svg>
      ) : null}
    </>
  );
};

/* ============ 5. A clear equation: blocks assemble 8×10% − 2×3% = ? ============ */
export const EquationBlocks: React.FC<{ at: number; step: number }> = ({ at, step }) => {
  const box = { display: "flex", alignItems: "center", justifyContent: "center" } as const;
  return (
    <>
      <Card x={270} y={1040} w={340} h={190} at={at} style={box}>
        <Label color={COLORS.green} size={84}>8×10%</Label>
      </Card>
      <Card x={540} y={1040} w={110} h={110} radius={55} at={at + step} style={box}>
        <Label size={72}>−</Label>
      </Card>
      <Card x={810} y={1040} w={340} h={190} at={at + step * 2} style={box}>
        <Label color={COLORS.red} size={84}>2×3%</Label>
      </Card>
      <Card x={400} y={1310} w={110} h={110} radius={55} at={at + step * 3} style={box}>
        <Label size={72}>=</Label>
      </Card>
      <Card x={640} y={1310} w={240} h={190} at={at + step * 4} style={{ ...box, background: COLORS.blue }}>
        <Label color={COLORS.card} size={110}>?</Label>
      </Card>
    </>
  );
};

/* ============ 6. A system we never break: checklist ticks + lock closes ============ */
export const ChecklistLock: React.FC<{ at: number; checks: number[]; lockAt: number }> = ({ at, checks, lockAt }) => {
  const frame = useGlobalFrame();
  const rows = [130, 280, 430];
  const bars = [340, 270, 310];
  const shackle = frame < lockAt * FPS ? 0 : popSpring(frame - Math.round(lockAt * FPS));
  return (
    <>
      <Card x={430} y={1200} w={600} h={560} at={at}>
        <Svg w={600} h={560}>
          {rows.map((y, i) => {
            const p = span(frame, checks[i], 0.3);
            return (
              <g key={i}>
                <rect x={60} y={y - 40} width={80} height={80} rx={18} fill={p > 0 ? COLORS.blueSoft : "none"} stroke={COLORS.ink} strokeWidth={STROKE} />
                <DrawPath d={`M ${78} ${y} L ${95} ${y + 17} L ${124} ${y - 16}`} length={70} progress={p} color={COLORS.blue} width={STROKE * 2} />
                <rect x={180} y={y - 18} width={bars[i]} height={36} rx={18} fill={COLORS.inkFaint} />
              </g>
            );
          })}
        </Svg>
      </Card>
      <Card x={830} y={900} w={220} h={220} radius={110} at={at + 0.25}>
        <Svg w={220} h={220}>
          <path
            d="M 82 108 V 82 C 82 64 94 52 110 52 C 126 52 138 64 138 82 V 108"
            fill="none"
            stroke={COLORS.ink}
            strokeWidth={14}
            strokeLinecap="round"
            transform={`translate(0 ${-24 * (1 - shackle)})`}
          />
          <rect x={64} y={100} width={92} height={74} rx={16} fill={COLORS.blue} />
          <circle cx={110} cy={134} r={9} fill={COLORS.card} />
        </Svg>
      </Card>
    </>
  );
};

/* ============ 8. Rule two: card flips from 1 to 2 ============ */
export const RuleFlip: React.FC<{ at: number; flipAt: number }> = ({ at, flipAt }) => {
  const frame = useGlobalFrame();
  const t = span(frame, flipAt, 0.5);
  const first = t < 0.5;
  const angle = first ? t * 180 : (t - 1) * 180;
  return (
    <>
      <Card x={575} y={1200} w={440} h={560} at={at} style={{ rotate: "6deg", opacity: 0.6 }} />
      <Card x={510} y={1195} w={440} h={560} at={at + 0.05} style={{ rotate: "-4deg", opacity: 0.8 }} />
      <Card x={540} y={1180} w={440} h={560} at={at + 0.1} style={{ perspective: 1200 }}>
        <div style={{ position: "absolute", left: 120, top: 56, width: 200, height: 24, borderRadius: 12, background: COLORS.blueSoft }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `rotateX(${angle}deg)`,
          }}
        >
          <Label color={COLORS.blue} size={340}>
            {first ? "1" : "2"}
          </Label>
        </div>
        <div style={{ position: "absolute", left: 90, top: 480, width: 260, height: 24, borderRadius: 12, background: COLORS.inkFaint }} />
      </Card>
    </>
  );
};

/* ============ 10. The power of the equation: interlocking gears ============ */
export const GearsPower: React.FC<{ at: number; fastAt: number; chipAt: number }> = ({ at, fastAt, chipAt }) => {
  const frame = useGlobalFrame();
  const s = sec(frame);
  const g = usePop(at);
  const g2 = usePop(at + 0.15);
  const boost = Math.max(0, s - fastAt);
  const a1 = 40 * (s - at) + 70 * boost * Math.min(1, boost * 2);
  const k1 = 0.85 + 0.15 * g.p;
  const k2 = 0.85 + 0.15 * g2.p;
  return (
    <>
      <Svg w={1080} h={1920} style={{ filter: "drop-shadow(0 20px 40px rgba(15,27,61,0.12))" }}>
        {g.visible ? (
          <g opacity={g.t} transform={`translate(420 1130) scale(${k1}) translate(-420 -1130)`}>
            <Gear x={420} y={1130} r={190} teeth={12} angle={a1} color={COLORS.blue} />
          </g>
        ) : null}
        {g2.visible ? (
          <g opacity={g2.t} transform={`translate(660 929) scale(${k2}) translate(-660 -929)`}>
            <Gear x={660} y={929} r={118} teeth={8} angle={-a1 * (12 / 8) + 11} color={COLORS.ink} />
          </g>
        ) : null}
      </Svg>
      <Card x={540} y={1470} w={660} h={150} at={chipAt} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <Label color={COLORS.green}>8×10%</Label>
        <Label>−</Label>
        <Label color={COLORS.red}>2×3%</Label>
      </Card>
    </>
  );
};

/* ============ 11 + 12. The 80% column: 8 green blocks fill it; 2 losses take 6% ============ */
const COL = { x: 330, y: 1180, w: 280, h: 740 };
const INNER_TOP = 40;
const INNER_BOTTOM = 700;
const PX_PER_PCT = (INNER_BOTTOM - INNER_TOP) / 100;

export const StackColumn: React.FC<{
  at: number;
  blocks: number[];
  topLabel: { at: number; num?: NumSpec; text?: string };
  cutAt?: number;
}> = ({ at, blocks, topLabel, cutAt }) => {
  const frame = useGlobalFrame();
  const bh = 10 * PX_PER_PCT;
  const cut = cutAt === undefined ? 0 : span(frame, cutAt, 0.6);
  const sliceH = 6 * PX_PER_PCT;
  const top80 = INNER_BOTTOM - 80 * PX_PER_PCT;
  const label = usePop(topLabel.at);
  return (
    <Card x={COL.x} y={COL.y} w={COL.w} h={COL.h} at={at}>
      <Svg w={COL.w} h={COL.h}>
        {Array.from({ length: 11 }, (_, i) => (
          <line key={i} x1={40} x2={240} y1={INNER_BOTTOM - i * bh} y2={INNER_BOTTOM - i * bh} stroke={COLORS.inkFaint} strokeWidth={STROKE} strokeLinecap="round" />
        ))}
        {blocks.map((t, k) => {
          const local = frame - Math.round(t * FPS);
          if (local < 0) return null;
          const p = popSpring(local);
          const y = INNER_BOTTOM - (k + 1) * bh + 3;
          return (
            <rect key={k} x={46} y={y - (1 - p) * 260} width={188} height={bh - 6} rx={12} fill={COLORS.green} opacity={Math.min(1, local / 4)} />
          );
        })}
        {cutAt !== undefined && frame >= cutAt * FPS ? (
          <>
            <rect x={46} y={top80 + 3} width={188} height={sliceH} fill={COLORS.card} />
            <rect
              x={46}
              y={top80 + 3 + (sliceH - 4) * cut}
              width={188}
              height={(sliceH - 4) * (1 - cut)}
              rx={10}
              fill={COLORS.red}
            />
          </>
        ) : null}
      </Svg>
      {label.visible ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 50, display: "flex", justifyContent: "center", opacity: label.t, scale: 0.85 + 0.15 * label.p }}>
          <Label color={COLORS.blue} size={72}>
            {topLabel.num ? <Count num={topLabel.num} /> : topLabel.text}
          </Label>
        </div>
      ) : null}
    </Card>
  );
};

/** Check / X badges in a grid on the right of the column. */
export const MarkGrid: React.FC<{ marks: { win: boolean; at: number }[]; cols: number[]; rows: number[]; size: number }> = ({ marks, cols, rows, size }) => (
  <>
    {marks.map((m, i) => (
      <MarkBadge key={i} x={cols[i % cols.length]} y={rows[Math.floor(i / cols.length)]} size={size} at={m.at} win={m.win} />
    ))}
  </>
);

/** Small white chip with a coloured value. */
export const ValueChip: React.FC<{ x: number; y: number; w: number; at: number; color: string; num?: NumSpec; text?: string }> = ({ x, y, w, at, color, num, text }) => (
  <Card x={x} y={y} w={w} h={112} at={at} radius={56} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Label color={color} size={64}>
      {num ? <Count num={num} /> : text}
    </Label>
  </Card>
);

/* ============ 13. Net 74%: ring fills to 80%, loses 6%, lands on 74%; 10 trade dots ============ */
export const NetDonut: React.FC<{ at: number; lossAt: number; dotsAt: number }> = ({ at, lossAt, dotsAt }) => {
  const frame = useGlobalFrame();
  const R = 290;
  const C = 2 * Math.PI * R;
  const fill = span(frame, at + 0.1, 0.7) * 0.8;
  const loss = span(frame, lossAt, 0.8);
  const greenEnd = interpolate(loss, [0, 1], [fill, 0.74]);
  const redLen = frame >= lossAt * FPS ? 0.06 * (1 - inOutCubic(Math.max(0, (sec(frame) - lossAt - 0.4) / 0.4))) : 0;
  const ring = usePop(at);
  const icon = interpolate(frame, [dotsAt * FPS - 6, dotsAt * FPS], [1, 0], clamp);
  return (
    <>
      {ring.visible ? (
        <Svg w={1080} h={1920} style={{ opacity: ring.t }}>
          <circle cx={540} cy={1190} r={R + 52} fill={COLORS.card} style={{ filter: "drop-shadow(0 20px 40px rgba(15,27,61,0.12))" }} />
          <g transform="rotate(-90 540 1190)">
            <circle cx={540} cy={1190} r={R} fill="none" stroke={COLORS.inkFaint} strokeWidth={48} />
            <circle cx={540} cy={1190} r={R} fill="none" stroke={COLORS.green} strokeWidth={48} strokeLinecap="round" strokeDasharray={`${C * greenEnd} ${C}`} />
            {redLen > 0.001 ? (
              <circle
                cx={540}
                cy={1190}
                r={R}
                fill="none"
                stroke={COLORS.red}
                strokeWidth={48}
                strokeDasharray={`${C * redLen} ${C}`}
                strokeDashoffset={-C * 0.74}
              />
            ) : null}
          </g>
        </Svg>
      ) : null}
      {icon > 0 && ring.visible ? (
        <div style={{ position: "absolute", left: 540 - 90, top: 1190 - 90, opacity: icon * ring.t }}>
          <Icon name="up" size={180} color={COLORS.green} />
        </div>
      ) : null}
      <MarkGrid
        marks={Array.from({ length: 10 }, (_, k) => ({ win: k < 8, at: dotsAt + k * 0.08 }))}
        cols={[720, 630, 540, 450, 360]}
        rows={[1140, 1240]}
        size={78}
      />
    </>
  );
};

/* ============ 15. Every week: calendar pages flip ============ */
export const CalendarFlip: React.FC<{ at: number; flips: number[] }> = ({ at, flips }) => {
  const frame = useGlobalFrame();
  const s = sec(frame);
  const done = flips.filter((t) => s >= t + 0.35).length;
  const flipping = flips.findIndex((t) => s >= t && s < t + 0.35);
  const W = 640;
  const H = 660;
  const page = (n: number, extra?: React.CSSProperties) => (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, borderRadius: 28, background: COLORS.card, overflow: "hidden", ...extra }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 140, background: COLORS.blue, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Label color={COLORS.card} size={84}>
          {n}
        </Label>
      </div>
      <Svg w={W} h={H}>
        {Array.from({ length: 28 }, (_, i) => {
          const c = i % 7;
          const r = Math.floor(i / 7);
          const trading = c >= 2; // RTL week: 5 trading days on the right
          return (
            <rect
              key={i}
              x={42 + c * 82}
              y={190 + r * 110}
              width={64}
              height={64}
              rx={16}
              fill={trading ? (r < n ? COLORS.green : COLORS.blueSoft) : COLORS.inkFaint}
            />
          );
        })}
      </Svg>
    </div>
  );
  return (
    <Card x={540} y={1180} w={W} h={H} at={at} style={{ perspective: 1400 }}>
      {page(done + 1 + (flipping >= 0 ? 1 : 0))}
      {flipping >= 0
        ? page(done + 1, {
            transformOrigin: "50% 0%",
            transform: `rotateX(${-100 * inOutCubic((s - flips[flipping]) / 0.35)}deg)`,
            boxShadow: SHADOW,
          })
        : null}
      {[200, 440].map((x) => (
        <div key={x} style={{ position: "absolute", left: x - 12, top: -26, width: 24, height: 60, borderRadius: 12, background: COLORS.ink }} />
      ))}
    </Card>
  );
};

/* ============ 16. 80% and more: rising bars, arrow breaks out of the card ============ */
export const BarsBreakout: React.FC<{ at: number; arrowAt: number; breakAt: number }> = ({ at, arrowAt, breakAt }) => {
  const frame = useGlobalFrame();
  const heights = [110, 165, 220, 290, 360, 440];
  const base = 560;
  const pts = [[130, 400], [255, 350], [380, 290], [505, 220], [630, 150], [760, 70]];
  const ext = [[760, 70], [860, -110]];
  const p = useDraw(arrowAt, 0.6);
  const pe = useDraw(breakAt, 0.35);
  const head = pe > 0 ? pointAt(ext, pe) : pointAt(pts, p);
  return (
    <Card x={540} y={1215} w={860} h={620} at={at} style={{ overflow: "visible" }}>
      <Svg w={860} h={620}>
        {heights.map((h, i) => {
          const local = frame - Math.round((at + i * 0.07) * FPS);
          const g = local < 0 ? 0 : popSpring(local);
          return <rect key={i} x={90 + i * 125} y={base - h * g} width={80} height={h * g} rx={14} fill={i === 5 ? COLORS.green : COLORS.blue} opacity={0.35 + i * 0.13} />;
        })}
        <line x1={60} x2={800} y1={base} y2={base} stroke={COLORS.ink} strokeWidth={STROKE} strokeLinecap="round" />
        <DrawPath d={polyD(pts)} length={polyLength(pts)} progress={p} color={COLORS.green} width={STROKE * 2} />
        <DrawPath d={polyD(ext)} length={polyLength(ext)} progress={pe} color={COLORS.green} width={STROKE * 2} />
        {p > 0.02 ? <Arrowhead x={head.x} y={head.y} angle={head.angle} color={COLORS.green} size={30} /> : null}
      </Svg>
    </Card>
  );
};

/* ============ 17. Not theory: theory sheet crossed out, proof card with a check ============ */
export const TheoryProof: React.FC<{ at: number; strikeAt: number; proofAt: number }> = ({ at, strikeAt, proofAt }) => {
  const frame = useGlobalFrame();
  const strike = useDraw(strikeAt, 0.3);
  const fade = span(frame, strikeAt + 0.25, 0.4);
  return (
    <>
      <Card x={300} y={1180} w={340} h={440} at={at} style={{ opacity: 1 - fade * 0.55, rotate: `${-4 * fade}deg` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 50, display: "flex", justifyContent: "center" }}>
          <Label size={110}>?</Label>
        </div>
        <Svg w={340} h={440}>
          {[230, 290, 350].map((y, i) => (
            <rect key={y} x={50} y={y} width={[240, 200, 150][i]} height={26} rx={13} fill={COLORS.inkFaint} />
          ))}
          <DrawPath d="M 40 410 L 300 40" length={452} progress={strike} color={COLORS.ink} width={STROKE * 2.5} />
        </Svg>
      </Card>
      <Card x={760} y={1180} w={360} h={480} at={proofAt}>
        <Svg w={360} h={480}>
          {[120, 200, 290].map((h, i) => {
            const local = frame - Math.round((proofAt + 0.08 * i) * FPS);
            const g = local < 0 ? 0 : popSpring(local);
            return <rect key={i} x={60 + i * 90} y={400 - h * g} width={60} height={h * g} rx={12} fill={COLORS.green} />;
          })}
          <line x1={40} x2={320} y1={400} y2={400} stroke={COLORS.ink} strokeWidth={STROKE} strokeLinecap="round" />
        </Svg>
      </Card>
      <MarkBadge x={910} y={960} size={120} at={proofAt + 0.15} win />
    </>
  );
};

/* ============ 19. Automatic copying: master phone -> gears -> client phones ============ */
const Phone: React.FC<{ x: number; y: number; w: number; h: number; at: number; chartAt: number; barAt?: number }> = ({ x, y, w, h, at, chartAt, barAt }) => {
  const frame = useGlobalFrame();
  const sw = w - 24;
  const sh = h - 24;
  const pts = [[20, sh * 0.62], [sw * 0.3, sh * 0.48], [sw * 0.5, sh * 0.55], [sw * 0.75, sh * 0.32], [sw - 20, sh * 0.2]];
  const p = span(frame, chartAt, 0.5);
  const bar = barAt === undefined ? 0 : span(frame, barAt, 0.5);
  return (
    <Pop x={x} y={y} w={w} h={h} at={at} style={{ background: COLORS.ink, borderRadius: 30, boxShadow: SHADOW }}>
      <div style={{ position: "absolute", left: 12, top: 12, width: sw, height: sh, borderRadius: 20, background: COLORS.card, overflow: "hidden" }}>
        <Svg w={sw} h={sh}>
          <DrawPath d={polyD(pts)} length={polyLength(pts)} progress={p} color={COLORS.blue} />
          {bar > 0 ? <rect x={20} y={sh - 46} width={(sw - 40) * bar} height={26} rx={13} fill={COLORS.green} /> : null}
          <rect x={20} y={sh - 46} width={sw - 40} height={26} rx={13} fill="none" stroke={COLORS.inkFaint} strokeWidth={STROKE} />
        </Svg>
      </div>
    </Pop>
  );
};

export const CopyFlow: React.FC<{ at: number; tradeAt: number; autoAt: number; clientsAt: number; pctAt: number; checkAt: number; end: number }> = ({
  at,
  tradeAt,
  autoAt,
  clientsAt,
  pctAt,
  checkAt,
  end,
}) => {
  const frame = useGlobalFrame();
  const s = sec(frame);
  const xs = [840, 540, 240];
  const lines = useDraw(autoAt, 0.6);
  const gears = usePop(autoAt - 0.1);
  const speed = 60 + (s > autoAt ? 120 : 0);
  const a = speed * (s - at);
  const from = [540, 1050];
  return (
    <>
      <Svg w={1080} h={1920}>
        {xs.map((x, i) => {
          const path = [from, [x, 1270]];
          return <DrawPath key={i} d={polyD(path)} length={polyLength(path)} progress={lines} color={COLORS.inkSoft} />;
        })}
        {s > autoAt + 0.5
          ? xs.flatMap((x, i) =>
              [0, 0.5].map((off) => {
                const t = (((s - autoAt - 0.5 + off) % 1) + 1) % 1;
                if (s > end - 0.3) return null;
                const pt = pointAt([from, [x, 1270]], t);
                return <circle key={`${i}-${off}`} cx={pt.x} cy={pt.y} r={12} fill={COLORS.blue} />;
              }),
            )
          : null}
        {gears.visible ? (
          <g opacity={gears.t} style={{ filter: "drop-shadow(0 20px 40px rgba(15,27,61,0.12))" }}>
            <Gear x={745} y={880} r={62} teeth={9} angle={a} color={COLORS.blue} />
            <Gear x={830} y={965} r={42} teeth={6} angle={-a * 1.5 + 14} color={COLORS.ink} />
          </g>
        ) : null}
      </Svg>
      <Phone x={540} y={915} w={200} h={260} at={at} chartAt={tradeAt} />
      {xs.map((x, i) => (
        <Phone key={i} x={x} y={1400} w={180} h={240} at={clientsAt + i * 0.15} chartAt={clientsAt + 0.35 + i * 0.1} barAt={pctAt + i * 0.1} />
      ))}
      {xs.map((x, i) => (
        <MarkBadge key={i} x={x + 80} y={1290} size={84} at={checkAt + i * 0.12} win />
      ))}
    </>
  );
};

/* ============ 20. Link below the video: chip with an arrow bouncing down ============ */
export const LinkChip: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const frame = useGlobalFrame();
  const t = sec(frame) - at;
  const bounce = t > 0.3 ? Math.abs(Math.sin(t * 5)) * 16 : 0;
  return (
    <Card x={x} y={y} w={420} h={118} at={at} radius={59} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
      <svg width={64} height={64} viewBox="0 0 64 64">
        <path d="M27 37 L37 27 M24 30 L18 36 A9 9 0 0 0 28 46 L34 40 M40 34 L46 28 A9 9 0 0 0 36 18 L30 24" fill="none" stroke={COLORS.blue} strokeWidth={STROKE * 1.5} strokeLinecap="round" />
      </svg>
      <Label size={64} weight={900} color={COLORS.ink} style={{ direction: "rtl" }}>
        الرابط
      </Label>
      <svg width={56} height={70} viewBox="0 0 56 70" style={{ translate: `0 ${bounce}px` }}>
        <path d="M28 8 V58 M10 40 L28 58 L46 40" fill="none" stroke={COLORS.blue} strokeWidth={STROKE * 1.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Card>
  );
};
