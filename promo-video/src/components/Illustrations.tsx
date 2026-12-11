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
const center = { display: "flex", alignItems: "center", justifyContent: "center" } as const;
const SOFT_DROP = "drop-shadow(0 20px 40px rgba(15,27,61,0.12))";

const Arrowhead: React.FC<{ x: number; y: number; angle: number; color: string; size?: number }> = ({ x, y, angle, color, size = 28 }) => (
  <path
    d={`M ${size * 0.4} 0 L ${-size * 0.7} ${-size * 0.6} L ${-size * 0.7} ${size * 0.6} Z`}
    fill={color}
    stroke={color}
    strokeWidth={STROKE}
    strokeLinejoin="round"
    transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI})`}
  />
);

/** Small coloured word chip inside an illustration (text >= 56 px). */
const WordChip: React.FC<{ x: number; y: number; w: number; at: number; color: string; children: React.ReactNode }> = ({ x, y, w, at, color, children }) => (
  <Pop x={x} y={y} w={w} h={92} at={at} style={{ ...center, background: color, borderRadius: 46, boxShadow: SHADOW }}>
    <Label color={COLORS.card} size={56} weight={700} style={{ direction: "rtl" }}>
      {children}
    </Label>
  </Pop>
);

/** Scale bump 1 -> 1.08 -> 1 at time t. */
const bumpAt = (s: number, t: number, amount = 0.08, dur = 0.36) =>
  s >= t && s <= t + dur ? 1 + amount * Math.sin((Math.PI * (s - t)) / dur) : 1;

/* ============ 1. HOOK: giant 80% counts in, profit chart draws upward across one week ============ */
export const HookGrowth: React.FC<{ num: NumSpec; drawAt: number; dur: number; chipAt: number }> = ({ num, drawAt, dur, chipAt }) => {
  const id = useId().replace(/:/g, "");
  const frame = useGlobalFrame();
  const s = sec(frame);
  const prog = useDraw(drawAt, dur);
  const W = 900;
  const H = 600;
  const pts = [[70, 480], [160, 430], [230, 450], [320, 360], [390, 380], [480, 280], [550, 300], [640, 200], [710, 220], [820, 100]];
  const head = pointAt(pts, prog);
  const days = [130, 290, 450, 610, 770];
  const land = num.at + 0.8;
  return (
    <>
      <Pop x={540} y={760} w={900} h={300} at={num.at - 0.25} style={{ ...center, scale: bumpAt(s, land, 0.12, 0.4) }}>
        <Label color={COLORS.blue} size={300}>
          <Count num={num} />
        </Label>
      </Pop>
      <Card x={540} y={1240} w={W} h={H} at={drawAt - 0.15}>
        <Svg w={W} h={H}>
          <defs>
            <clipPath id={`a${id}`}>
              <rect x={0} y={0} width={70 + 760 * prog} height={H} />
            </clipPath>
          </defs>
          {[100, 220, 340, 460].map((y) => (
            <line key={y} x1={60} x2={840} y1={y} y2={y} stroke={COLORS.inkFaint} strokeWidth={STROKE} strokeLinecap="round" />
          ))}
          <path d={`${polyD(pts)} L 820 520 L 70 520 Z`} fill={COLORS.blueSoft} clipPath={`url(#a${id})`} />
          <DrawPath d={polyD(pts)} length={polyLength(pts)} progress={prog} color={COLORS.blue} width={STROKE * 1.5} />
          {prog > 0.02 ? <Arrowhead x={head.x} y={head.y} angle={head.angle} color={COLORS.blue} /> : null}
          {days.map((x) => (
            <circle key={x} cx={x} cy={555} r={16} fill={head.x >= x ? COLORS.blue : COLORS.inkFaint} />
          ))}
        </Svg>
      </Card>
      <WordChip x={640} y={1010} w={230} at={chipAt} color={COLORS.green}>
        +80%
      </WordChip>
    </>
  );
};

/* ============ 2. Profit and loss: rises (profit), dips (loss), recovers ============ */
export const DipRecover: React.FC<{ at: number; upAt: number; dipAt: number }> = ({ at, upAt, dipAt }) => {
  const up = [[80, 560], [230, 440], [380, 260]];
  const dip = [[380, 260], [490, 380], [600, 500]];
  const rec = [[600, 500], [730, 340], [830, 130]];
  const p1 = useDraw(upAt, 0.45);
  const p2 = useDraw(dipAt, 0.4);
  const p3 = useDraw(dipAt + 0.38, 0.45);
  const head = pointAt(rec, p3);
  return (
    <>
      <Card x={540} y={1160} w={900} h={700} at={at}>
        <Svg w={900} h={700}>
          <line x1={60} x2={840} y1={610} y2={610} stroke={COLORS.inkFaint} strokeWidth={STROKE} strokeLinecap="round" />
          <DrawPath d={polyD(up)} length={polyLength(up)} progress={p1} color={COLORS.green} width={STROKE * 1.5} />
          <DrawPath d={polyD(dip)} length={polyLength(dip)} progress={p2} color={COLORS.red} width={STROKE * 1.5} />
          <DrawPath d={polyD(rec)} length={polyLength(rec)} progress={p3} color={COLORS.green} width={STROKE * 1.5} />
          {p3 > 0.02 ? <Arrowhead x={head.x} y={head.y} angle={head.angle} color={COLORS.green} /> : null}
        </Svg>
      </Card>
      <WordChip x={90 + 380} y={810 + 160} w={170} at={upAt + 0.35} color={COLORS.green}>
        ربح
      </WordChip>
      <WordChip x={90 + 600} y={810 + 600} w={200} at={dipAt + 0.3} color={COLORS.red}>
        خسارة
      </WordChip>
    </>
  );
};

/* ============ 3. People look at 80% and say "impossible" ============ */
export const PeopleDoubt: React.FC<{ at: number; lookAt: number; num: NumSpec; shockAt: number }> = ({ at, lookAt, num, shockAt }) => {
  const frame = useGlobalFrame();
  const s = sec(frame);
  const xs = [850, 540, 230];
  const look = useDraw(lookAt, 0.5);
  const lookFade = interpolate(s, [shockAt - 0.1, shockAt + 0.15], [1, 0], clamp);
  return (
    <>
      <Card x={540} y={760} w={560} h={250} at={at} style={{ ...center, scale: bumpAt(s, shockAt, 0.06) }}>
        <Label color={COLORS.blue} size={150}>
          <Count num={num} />
        </Label>
      </Card>
      <Svg w={1080} h={1920}>
        <g opacity={lookFade}>
          {xs.map((x, i) => (
            <DrawPath key={`l${i}`} d={`M ${x} 1270 L ${540 + (x - 540) * 0.35} 900`} length={400} progress={look} color={COLORS.inkSoft} dash="2 18" />
          ))}
        </g>
        {xs.map((x, i) => {
          const local = frame - Math.round((at + 0.1 + i * 0.12) * FPS);
          if (local < 0) return null;
          const p = popSpring(local);
          const shake = s > shockAt ? Math.sin((s - shockAt) * 22) * 9 * Math.exp(-(s - shockAt) * 2.2) : 0;
          return (
            <g key={i} opacity={Math.min(1, local / 6)} transform={`translate(0 ${(1 - p) * 40})`}>
              <Person x={x} y={1400} s={1.25} color={i === 1 ? COLORS.ink : COLORS.blue} tilt={shake} />
            </g>
          );
        })}
      </Svg>
      {xs.map((x, i) => (
        <Card key={i} x={x} y={1160} w={160} h={104} at={shockAt + i * 0.12} radius={52} style={center}>
          <Label size={64}>?!</Label>
        </Card>
      ))}
    </>
  );
};

/* ============ 4. The truth behind the number: an engine under 80%, inspected by a magnifier ============ */
export const TruthEngine: React.FC<{ at: number; moveAt: number; pulseAt: number }> = ({ at, moveAt, pulseAt }) => {
  const id = useId().replace(/:/g, "");
  const frame = useGlobalFrame();
  const s = sec(frame);
  const link = useDraw(moveAt - 0.25, 0.4);
  const m = span(frame, moveAt, 0.9);
  const lx = interpolate(m, [0, 1], [1010, 400]);
  const ly = interpolate(m, [0, 1], [1560, 1235]);
  const lens = usePop(moveAt - 0.05);
  const R = 135;
  const a = s * 80;
  return (
    <>
      <Card x={540} y={720} w={820} h={230} at={at} style={{ ...center, scale: bumpAt(s, pulseAt) }}>
        <Label color={COLORS.blue} size={150}>
          80%
        </Label>
      </Card>
      <Svg w={1080} h={1920}>
        <DrawPath d="M 540 840 L 540 965" length={125} progress={link} color={COLORS.inkSoft} dash="2 16" />
      </Svg>
      <Card x={540} y={1250} w={900} h={560} at={at + 0.15}>
        <Svg w={900} h={560}>
          <Gear x={310} y={300} r={92} teeth={11} angle={a} color={COLORS.ink} />
          <Gear x={440} y={190} r={56} teeth={7} angle={-a * (11 / 7) + 9} color={COLORS.blue} />
          {[
            [200, 300, COLORS.green],
            [300, 230, COLORS.green],
            [400, 120, COLORS.red],
          ].map(([y, w, c], i) => (
            <rect key={i} x={560} y={(y as number) - 22} width={w as number} height={44} rx={22} fill={c as string} opacity={0.85} />
          ))}
        </Svg>
      </Card>
      {lens.visible ? (
        <Svg w={1080} h={1920} style={{ opacity: lens.t }}>
          <defs>
            <clipPath id={`l${id}`}>
              <circle cx={0} cy={0} r={R - 4} />
            </clipPath>
          </defs>
          <g transform={`translate(${lx} ${ly})`}>
            <line x1={R * 0.72} y1={R * 0.72} x2={R * 1.45} y2={R * 1.45} stroke={COLORS.ink} strokeWidth={28} strokeLinecap="round" />
            <circle r={R} fill={COLORS.card} style={{ filter: SOFT_DROP }} />
            <g clipPath={`url(#l${id})`}>
              <Gear x={-10} y={10} r={95} teeth={11} angle={a} color={COLORS.ink} />
              <Gear x={95} y={-80} r={58} teeth={7} angle={-a * (11 / 7) + 9} color={COLORS.blue} />
            </g>
            <circle r={R} fill="none" stroke={COLORS.ink} strokeWidth={STROKE * 3} />
          </g>
        </Svg>
      ) : null}
    </>
  );
};

/* ============ 5. A clear equation: written like a receipt, line by line ============ */
export const EquationStack: React.FC<{ at: number; step: number }> = ({ at, step }) => {
  const line = useDraw(at + step * 2, 0.3);
  return (
    <>
      <Card x={540} y={790} w={820} h={200} at={at} style={center}>
        <Label color={COLORS.green} size={110}>8 × 10%</Label>
      </Card>
      <Card x={540} y={1035} w={820} h={200} at={at + step} style={center}>
        <Label color={COLORS.red} size={110}>− 2 × 3%</Label>
      </Card>
      <Svg w={1080} h={1920}>
        <DrawPath d="M 150 1180 L 930 1180" length={780} progress={line} color={COLORS.ink} width={STROKE * 1.5} />
      </Svg>
      <Card x={540} y={1350} w={820} h={230} at={at + step * 3} style={{ ...center, background: COLORS.ink }}>
        <Label color={COLORS.card} size={130}>= ?</Label>
      </Card>
    </>
  );
};

/* ============ 6. A system we never break: rules ticked one by one + lock closes ============ */
export const RulesLock: React.FC<{ at: number; checks: number[]; lockAt: number }> = ({ at, checks, lockAt }) => {
  const frame = useGlobalFrame();
  const rows = [150, 320, 490];
  const icons = ["shield", "target", "up"] as const;
  const labels: [string, string][] = [
    ["−3%", COLORS.red],
    ["+10%", COLORS.green],
    ["80%", COLORS.blue],
  ];
  const shackle = frame < lockAt * FPS ? 0 : popSpring(frame - Math.round(lockAt * FPS));
  return (
    <>
      <Card x={540} y={755} w={210} h={210} radius={105} at={at}>
        <Svg w={210} h={210}>
          <path
            d="M 77 104 V 78 C 77 60 89 48 105 48 C 121 48 133 60 133 78 V 104"
            fill="none"
            stroke={COLORS.ink}
            strokeWidth={14}
            strokeLinecap="round"
            transform={`translate(0 ${-24 * (1 - shackle)})`}
          />
          <rect x={59} y={96} width={92} height={74} rx={16} fill={COLORS.blue} />
          <circle cx={105} cy={130} r={9} fill={COLORS.card} />
        </Svg>
      </Card>
      <Card x={540} y={1245} w={860} h={640} at={at + 0.15}>
        <Svg w={860} h={640}>
          {rows.map((y, i) => {
            const p = span(frame, checks[i], 0.3);
            return (
              <g key={i}>
                <rect x={690} y={y - 45} width={90} height={90} rx={20} fill={p > 0 ? COLORS.blueSoft : "none"} stroke={COLORS.ink} strokeWidth={STROKE} />
                <DrawPath d={`M ${710} ${y} L ${729} ${y + 19} L ${762} ${y - 18}`} length={75} progress={p} color={COLORS.blue} width={STROKE * 2} />
                <line x1={230} x2={380} y1={y} y2={y} stroke={COLORS.inkFaint} strokeWidth={STROKE} strokeLinecap="round" />
                {i < 2 ? <line x1={60} x2={800} y1={y + 85} y2={y + 85} stroke={COLORS.inkFaint} strokeWidth={2} /> : null}
              </g>
            );
          })}
        </Svg>
        {rows.map((y, i) => (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: 60, top: y - 45, width: 90, height: 90, ...center }}>
              <Icon name={icons[i]} size={80} color={COLORS.ink} />
            </div>
            <div style={{ position: "absolute", right: 200, top: y - 50, height: 100, ...center }}>
              <Label color={labels[i][1]} size={84}>
                {labels[i][0]}
              </Label>
            </div>
          </React.Fragment>
        ))}
      </Card>
    </>
  );
};

/* ============ 8. Rule two: big card flips from 1 to 2 ============ */
export const RuleFlip: React.FC<{ at: number; flipAt: number }> = ({ at, flipAt }) => {
  const frame = useGlobalFrame();
  const t = span(frame, flipAt, 0.5);
  const first = t < 0.5;
  const angle = first ? t * 180 : (t - 1) * 180;
  return (
    <>
      <Card x={560} y={1165} w={860} h={640} at={at} style={{ rotate: "3deg", opacity: 0.55 }} />
      <Card x={525} y={1160} w={860} h={640} at={at + 0.05} style={{ rotate: "-2deg", opacity: 0.8 }} />
      <Card x={540} y={1150} w={860} h={640} at={at + 0.1}>
        {/* flat flip (scaleY = cos angle): same look as a rotateX flip, but drawn reliably in every frame */}
        <div style={{ position: "absolute", inset: 0, ...center, transform: `scaleY(${Math.abs(Math.cos((angle * Math.PI) / 180)).toFixed(4)})` }}>
          <Label color={COLORS.blue} size={420}>
            {first ? "1" : "2"}
          </Label>
        </div>
      </Card>
    </>
  );
};

/* ============ 10. The power of the equation: interlocking gears drive the formula ============ */
export const GearsPower: React.FC<{ at: number; fastAt: number; chipAt: number }> = ({ at, fastAt, chipAt }) => {
  const frame = useGlobalFrame();
  const s = sec(frame);
  const g = usePop(at);
  const g2 = usePop(at + 0.15);
  const boost = Math.max(0, s - fastAt);
  const a1 = 35 * (s - at) + 80 * boost * Math.min(1, boost * 2);
  const BIG = { x: 395, y: 1100, r: 260 };
  const SMALL = { x: 735, y: 824, r: 170 };
  return (
    <>
      <Svg w={1080} h={1920} style={{ filter: SOFT_DROP }}>
        {g.visible ? (
          <g opacity={g.t} transform={`translate(${BIG.x} ${BIG.y}) scale(${0.85 + 0.15 * g.p}) translate(${-BIG.x} ${-BIG.y})`}>
            <Gear x={BIG.x} y={BIG.y} r={BIG.r} teeth={14} angle={a1} color={COLORS.ink} />
          </g>
        ) : null}
        {g2.visible ? (
          <g opacity={g2.t} transform={`translate(${SMALL.x} ${SMALL.y}) scale(${0.85 + 0.15 * g2.p}) translate(${-SMALL.x} ${-SMALL.y})`}>
            <Gear x={SMALL.x} y={SMALL.y} r={SMALL.r} teeth={9} angle={-a1 * (14 / 9) + 10} color={COLORS.blue} />
          </g>
        ) : null}
      </Svg>
      <Card x={540} y={1480} w={860} h={150} at={chipAt} style={{ ...center, gap: 24 }}>
        <Label color={COLORS.green} size={72}>8×10%</Label>
        <Label size={72}>−</Label>
        <Label color={COLORS.red} size={72}>2×3%</Label>
      </Card>
    </>
  );
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/* ============ 11. Eight wins of 10% fill a column to 80% ============ */
const COL = { x: 290, y: 1130, w: 320, h: 860 };
const IN_TOP = 150;
const IN_BOTTOM = 820;
const PX = (IN_BOTTOM - IN_TOP) / 100;

export const WinColumn: React.FC<{ at: number; blocks: number[] }> = ({ at, blocks }) => {
  const frame = useGlobalFrame();
  const bh = 10 * PX;
  // +10% for every block that has landed, counted smoothly over 0.15 s.
  const filled = Math.round(blocks.reduce((sum, t) => sum + 10 * clamp01((frame - t * FPS) / (0.15 * FPS)), 0));
  return (
    <>
      <Card x={COL.x} y={COL.y} w={COL.w} h={COL.h} at={at}>
        <Svg w={COL.w} h={COL.h}>
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1={40} x2={280} y1={IN_BOTTOM - i * bh} y2={IN_BOTTOM - i * bh} stroke={COLORS.inkFaint} strokeWidth={2} />
          ))}
          {blocks.map((t, k) => {
            const local = frame - Math.round(t * FPS);
            if (local < 0) return null;
            const p = popSpring(local);
            const y = IN_BOTTOM - (k + 1) * bh + 3;
            return <rect key={k} x={48} y={y - (1 - p) * 260} width={224} height={bh - 6} rx={12} fill={COLORS.green} opacity={Math.min(1, local / 4)} />;
          })}
        </Svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 30, ...center }}>
          <Label color={COLORS.blue} size={80}>
            <span dir="ltr" style={{ unicodeBidi: "isolate" }}>{`${filled}%`}</span>
          </Label>
        </div>
      </Card>
      {blocks.map((t, k) => (
        <MarkBadge key={k} x={[880, 700][k % 2]} y={790 + Math.floor(k / 2) * 180} size={130} at={t} win />
      ))}
    </>
  );
};

/* ============ 12. Two losses of 3% take 6% off the 80% bar ============ */
export const LossBar: React.FC<{ at: number; losses: number[]; pctAt: number; cutAt: number }> = ({ at, losses, cutAt }) => {
  const frame = useGlobalFrame();
  const TRACK = { x: 50, w: 760, y: 150, h: 80 };
  const cut = span(frame, cutAt + 0.25, 0.6);
  const shown = frame >= cutAt * FPS;
  const used = span(frame, cutAt, 0.4);
  return (
    <>
      <Card x={540} y={775} w={860} h={290} at={at}>
        <div style={{ position: "absolute", right: 50, top: 30 }}>
          <Label color={COLORS.blue} size={72}>80%</Label>
        </div>
        <Svg w={860} h={290}>
          <rect x={TRACK.x} y={TRACK.y} width={TRACK.w} height={TRACK.h} rx={40} fill={COLORS.inkFaint} />
          <rect x={TRACK.x} y={TRACK.y} width={TRACK.w * (0.8 - (shown ? 0.06 * cut : 0))} height={TRACK.h} rx={40} fill={COLORS.green} />
          {shown && cut < 1 ? (
            <rect x={TRACK.x + TRACK.w * 0.74} y={TRACK.y} width={TRACK.w * 0.06 * (1 - cut)} height={TRACK.h} fill={COLORS.red} />
          ) : null}
        </Svg>
      </Card>
      {[780, 300].map((x, i) => (
        <Card key={i} x={x} y={1150} w={400} h={300} at={losses[i]} style={{ opacity: 1 - used * 0.6 }}>
          <MarkBadge x={200} y={90} size={110} at={losses[i]} win={false} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 160, ...center }}>
            <Label color={COLORS.red} size={90}>
              <Count num={{ to: 3, at: losses[i] + 0.1, prefix: "−", suffix: "%" }} />
            </Label>
          </div>
        </Card>
      ))}
      <Card x={540} y={1445} w={380} h={150} at={cutAt} radius={75} style={center}>
        <Label color={COLORS.red} size={90}>
          <Count num={{ to: 6, at: cutAt, prefix: "−", suffix: "%" }} />
        </Label>
      </Card>
    </>
  );
};

/* ============ 13. Net 74%: ring fills to 80%, loses 6%, lands on 74%; 10 trades ============ */
export const NetDonut: React.FC<{ at: number; lossAt: number; dotsAt: number }> = ({ at, lossAt, dotsAt }) => {
  const frame = useGlobalFrame();
  const R = 350;
  const CY = 1110;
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
          <circle cx={540} cy={CY} r={R + 52} fill={COLORS.card} style={{ filter: SOFT_DROP }} />
          <g transform={`rotate(-90 540 ${CY})`}>
            <circle cx={540} cy={CY} r={R} fill="none" stroke={COLORS.inkFaint} strokeWidth={56} />
            <circle cx={540} cy={CY} r={R} fill="none" stroke={COLORS.green} strokeWidth={56} strokeLinecap="round" strokeDasharray={`${C * greenEnd} ${C}`} />
            {redLen > 0.001 ? (
              <circle cx={540} cy={CY} r={R} fill="none" stroke={COLORS.red} strokeWidth={56} strokeDasharray={`${C * redLen} ${C}`} strokeDashoffset={-C * 0.74} />
            ) : null}
          </g>
        </Svg>
      ) : null}
      {icon > 0 && ring.visible ? (
        <div style={{ position: "absolute", left: 540 - 110, top: CY - 110, opacity: icon * ring.t }}>
          <Icon name="up" size={220} color={COLORS.green} />
        </div>
      ) : null}
      {Array.from({ length: 10 }, (_, k) => (
        <MarkBadge key={k} x={[760, 650, 540, 430, 320][k % 5]} y={CY - 56 + Math.floor(k / 5) * 112} size={92} at={dotsAt + k * 0.08} win={k < 8} />
      ))}
    </>
  );
};

/* ============ 15. Every week: calendar pages flip, trading days light up ============ */
export const CalendarFlip: React.FC<{ at: number; flips: number[] }> = ({ at, flips }) => {
  const frame = useGlobalFrame();
  const s = sec(frame);
  const done = flips.filter((t) => s >= t + 0.35).length;
  const flipping = flips.findIndex((t) => s >= t && s < t + 0.35);
  const W = 860;
  const H = 780;
  const page = (n: number, extra?: React.CSSProperties) => (
    // No overflow clipping here: rounded clipping inside an entering (blurred) card made Chrome skip the header in some frames.
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, borderRadius: 28, background: COLORS.card, ...extra }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 160, background: COLORS.ink, borderRadius: "28px 28px 0 0", ...center }}>
        <Label color={COLORS.card} size={80} style={{ direction: "rtl" }}>
          {`أسبوع ${n}`}
        </Label>
      </div>
      <Svg w={W} h={H}>
        {Array.from({ length: 28 }, (_, i) => {
          const c = i % 7;
          const r = Math.floor(i / 7);
          const trading = c >= 2;
          return (
            <rect key={i} x={43 + c * 114} y={220 + r * 132} width={90} height={90} rx={20} fill={trading ? (r < n ? COLORS.green : COLORS.blueSoft) : COLORS.inkFaint} />
          );
        })}
      </Svg>
    </div>
  );
  return (
    <Card x={540} y={1145} w={W} h={H} at={at}>
      {page(Math.min(4, done + 1 + (flipping >= 0 ? 1 : 0)))}
      {flipping >= 0
        ? page(done + 1, {
            transformOrigin: "50% 0%",
            // flat page flip (scaleY = cos angle, gone past 90 deg): drawn reliably in every frame
            transform: `scaleY(${Math.max(0, Math.cos((100 * inOutCubic((s - flips[flipping]) / 0.35) * Math.PI) / 180)).toFixed(4)})`,
            boxShadow: SHADOW,
          })
        : null}
      {[260, 600].map((x) => (
        <div key={x} style={{ position: "absolute", left: x - 14, top: -30, width: 28, height: 70, borderRadius: 14, background: COLORS.ink }} />
      ))}
    </Card>
  );
};

/* ============ 16. 80% and more: rising weekly bars, the trend arrow breaks out of the card ============ */
export const BarsBreakout: React.FC<{ at: number; arrowAt: number; breakAt: number; chip: NumSpec }> = ({ at, arrowAt, breakAt, chip }) => {
  const frame = useGlobalFrame();
  const heights = [130, 200, 270, 350, 430, 520];
  const base = 640;
  const pts = [[130, 470], [270, 410], [410, 340], [550, 260], [690, 180], [820, 90]];
  const ext = [[820, 90], [880, -130]];
  const p = useDraw(arrowAt, 0.6);
  const pe = useDraw(breakAt, 0.35);
  const head = pe > 0 ? pointAt(ext, pe) : pointAt(pts, p);
  return (
    <>
      <Card x={540} y={1190} w={900} h={700} at={at} style={{ overflow: "visible" }}>
        <Svg w={900} h={700}>
          {heights.map((h, i) => {
            const local = frame - Math.round((at + i * 0.07) * FPS);
            const g = local < 0 ? 0 : popSpring(local);
            return <rect key={i} x={95 + i * 135} y={base - h * g} width={90} height={h * g} rx={16} fill={i === 5 ? COLORS.green : COLORS.ink} opacity={i === 5 ? 1 : 0.25 + i * 0.12} />;
          })}
          <line x1={60} x2={840} y1={base} y2={base} stroke={COLORS.ink} strokeWidth={STROKE} strokeLinecap="round" />
          <DrawPath d={polyD(pts)} length={polyLength(pts)} progress={p} color={COLORS.green} width={STROKE * 2} />
          <DrawPath d={polyD(ext)} length={polyLength(ext)} progress={pe} color={COLORS.green} width={STROKE * 2} />
          {p > 0.02 ? <Arrowhead x={head.x} y={head.y} angle={head.angle} color={COLORS.green} size={32} /> : null}
        </Svg>
      </Card>
      <WordChip x={290} y={760} w={260} at={chip.at} color={COLORS.green}>
        <Count num={chip} />+
      </WordChip>
    </>
  );
};

/* ============ 17. Not theory: the theory sheet is crossed out, the proof card is checked ============ */
export const TheoryProof: React.FC<{ at: number; strikeAt: number; proofAt: number }> = ({ at, strikeAt, proofAt }) => {
  const frame = useGlobalFrame();
  const strike = useDraw(strikeAt, 0.3);
  const fade = span(frame, strikeAt + 0.25, 0.4);
  const move = span(frame, proofAt - 0.35, 0.4);
  return (
    <>
      <Card x={540 - 240 * move} y={1140} w={400} h={560} at={at} style={{ opacity: 1 - fade * 0.55, rotate: `${-4 * fade}deg` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 60, ...center }}>
          <Label size={140}>?</Label>
        </div>
        <Svg w={400} h={560}>
          {[300, 370, 440].map((y, i) => (
            <rect key={y} x={60} y={y} width={[280, 230, 170][i]} height={30} rx={15} fill={COLORS.inkFaint} />
          ))}
          <DrawPath d="M 50 520 L 350 50" length={560} progress={strike} color={COLORS.ink} width={STROKE * 2.5} />
        </Svg>
      </Card>
      <Card x={770} y={1140} w={420} h={600} at={proofAt}>
        <MarkBadge x={210} y={110} size={130} at={proofAt + 0.12} win />
        <Svg w={420} h={600}>
          {[140, 230, 330].map((h, i) => {
            const local = frame - Math.round((proofAt + 0.08 * i) * FPS);
            const g = local < 0 ? 0 : popSpring(local);
            return <rect key={i} x={70 + i * 105} y={530 - h * g} width={70} height={h * g} rx={14} fill={COLORS.green} />;
          })}
          <line x1={40} x2={380} y1={530} y2={530} stroke={COLORS.ink} strokeWidth={STROKE} strokeLinecap="round" />
        </Svg>
      </Card>
    </>
  );
};

/* ============ 19. Automatic copying: our account -> gears -> every client's phone ============ */
const MiniPhone: React.FC<{ x: number; y: number; w: number; h: number; at: number; chartAt: number; barAt?: number; doneAt?: number }> = ({
  x,
  y,
  w,
  h,
  at,
  chartAt,
  barAt,
  doneAt,
}) => {
  const frame = useGlobalFrame();
  const sw = w - 24;
  const sh = h - 24;
  const pts = [[24, sh * 0.6], [sw * 0.3, sh * 0.47], [sw * 0.5, sh * 0.53], [sw * 0.75, sh * 0.3], [sw - 24, sh * 0.18]];
  const p = span(frame, chartAt, 0.5);
  const bar = barAt === undefined ? 0 : span(frame, barAt, 0.5);
  const doneP = usePop(doneAt ?? 9999);
  const done = doneP.visible ? doneP : null;
  return (
    <Pop x={x} y={y} w={w} h={h} at={at} style={{ background: COLORS.ink, borderRadius: 34, boxShadow: SHADOW }}>
      <div style={{ position: "absolute", left: 12, top: 12, width: sw, height: sh, borderRadius: 24, background: COLORS.card }}>
        <Svg w={sw} h={sh}>
          <DrawPath d={polyD(pts)} length={polyLength(pts)} progress={p} color={COLORS.blue} width={STROKE * 1.5} />
          <rect x={24} y={sh - 54} width={sw - 48} height={30} rx={15} fill={COLORS.inkFaint} />
          {bar > 0 ? <rect x={24} y={sh - 54} width={(sw - 48) * bar} height={30} rx={15} fill={COLORS.green} /> : null}
          {done ? (
            <g transform={`translate(${sw - 46} 46) scale(${done.p})`}>
              <circle r={30} fill={COLORS.green} />
              <path d="M -13 1 L -4 10 L 14 -9" fill="none" stroke={COLORS.card} strokeWidth={STROKE * 1.5} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ) : null}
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
  const xs = [850, 540, 230];
  const shrink = inOutCubic(span(frame, clientsAt - 0.6, 0.55));
  const lines = useDraw(clientsAt - 0.15, 0.5);
  const gears = usePop(clientsAt - 0.3);
  const a = (60 + (s > autoAt ? 120 : 0)) * (s - at);
  const from = [540, 955];
  return (
    <>
      <Svg w={1080} h={1920}>
        {xs.map((x, i) => {
          const path = [from, [x, 1215]];
          return <DrawPath key={i} d={polyD(path)} length={polyLength(path)} progress={lines} color={COLORS.inkSoft} />;
        })}
        {s > clientsAt + 0.35 && s < end - 0.3
          ? xs.flatMap((x, i) =>
              [0, 0.5].map((off) => {
                const t = (((s - clientsAt - 0.35 + off) % 1) + 1) % 1;
                const pt = pointAt([from, [x, 1215]], t);
                return <circle key={`${i}-${off}`} cx={pt.x} cy={pt.y} r={13} fill={COLORS.blue} />;
              }),
            )
          : null}
        {gears.visible ? (
          <g opacity={gears.t} style={{ filter: SOFT_DROP }}>
            <Gear x={790} y={705} r={66} teeth={9} angle={a} color={COLORS.ink} />
            <Gear x={880} y={795} r={44} teeth={6} angle={-a * 1.5 + 14} color={COLORS.blue} />
          </g>
        ) : null}
      </Svg>
      {/* the master phone starts big (alone on screen), then shrinks to the top when copying starts */}
      <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 790px", transform: `translateY(${(1 - shrink) * 330}px) scale(${1 + (1 - shrink) * 1.3})` }}>
        <MiniPhone x={540} y={790} w={260} h={330} at={at} chartAt={tradeAt} />
      </div>
      {xs.map((x, i) => (
        <MiniPhone key={i} x={x} y={1370} w={270} h={340} at={clientsAt + i * 0.15} chartAt={clientsAt + 0.35 + i * 0.1} barAt={pctAt + i * 0.1} doneAt={checkAt + i * 0.12} />
      ))}
    </>
  );
};

/* ============ 21. Call to action: see it with your own eyes, the link is below the video ============ */
export const CallToAction: React.FC<{ at: number; eyeAt: number; tapAt: number }> = ({ at, eyeAt, tapAt }) => {
  const frame = useGlobalFrame();
  const s = sec(frame);
  const blink = s > eyeAt && s < eyeAt + 0.3 ? 1 - Math.sin((Math.PI * (s - eyeAt)) / 0.3) * 0.9 : 1;
  const bounce = Math.abs(Math.sin((s - at) * 4.2)) * 60;
  const ripple = s >= tapAt ? Math.min(1, (s - tapAt) / 0.6) : 0;
  return (
    <>
      <Card x={540} y={740} w={260} h={260} radius={130} at={at} style={center}>
        <svg width={180} height={120} viewBox="0 0 180 120" style={{ scale: `1 ${blink}` }}>
          <path d="M 10 60 C 45 10 135 10 170 60 C 135 110 45 110 10 60 Z" fill={COLORS.card} stroke={COLORS.ink} strokeWidth={STROKE * 2} strokeLinejoin="round" />
          <circle cx={90} cy={60} r={30} fill={COLORS.blue} />
          <circle cx={90} cy={60} r={12} fill={COLORS.ink} />
        </svg>
      </Card>
      <Card x={540} y={1050} w={860} h={220} at={at + 0.2} radius={110} style={{ ...center, gap: 30, scale: bumpAt(s, tapAt, 0.07, 0.4) }}>
        <svg width={90} height={90} viewBox="0 0 64 64">
          <path d="M27 37 L37 27 M24 30 L18 36 A9 9 0 0 0 28 46 L34 40 M40 34 L46 28 A9 9 0 0 0 36 18 L30 24" fill="none" stroke={COLORS.blue} strokeWidth={STROKE * 1.2} strokeLinecap="round" />
        </svg>
        <Label size={76} weight={900} color={COLORS.ink} style={{ direction: "rtl" }}>
          الرابط تحت الفيديو
        </Label>
      </Card>
      {ripple > 0 && ripple < 1 ? (
        <div
          style={{
            position: "absolute",
            left: 540 - 430 - ripple * 40,
            top: 1050 - 110 - ripple * 40,
            width: 860 + ripple * 80,
            height: 220 + ripple * 80,
            borderRadius: 150,
            border: `${STROKE}px solid ${COLORS.blue}`,
            opacity: 1 - ripple,
          }}
        />
      ) : null}
      <Pop x={540} y={1330 + bounce} w={160} h={240} at={at + 0.4}>
        <svg width={160} height={240} viewBox="0 0 160 240">
          <path d="M80 20 V 210 M24 150 L80 210 L136 150" fill="none" stroke={COLORS.ink} strokeWidth={STROKE * 4} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Pop>
    </>
  );
};
