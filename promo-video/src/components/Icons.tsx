import React from "react";
import { COLORS } from "../lib/theme";

export type IconName =
  | "shield"
  | "target"
  | "up"
  | "down"
  | "check"
  | "x"
  | "bolt"
  | "user"
  | "chart";

const paths: Record<IconName, React.ReactNode> = {
  shield: <path d="M50 8 L84 20 V48 C84 70 69 85 50 92 C31 85 16 70 16 48 V20 Z" />,
  target: (
    <>
      <circle cx="50" cy="50" r="38" fill="none" strokeWidth="9" />
      <circle cx="50" cy="50" r="21" fill="none" strokeWidth="9" />
      <circle cx="50" cy="50" r="7" />
    </>
  ),
  up: (
    <>
      <path d="M12 74 L40 46 L56 60 L84 30" fill="none" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M62 28 H86 V52" fill="none" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  down: (
    <>
      <path d="M12 26 L40 54 L56 40 L84 70" fill="none" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M62 72 H86 V48" fill="none" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  check: <path d="M18 52 L40 74 L82 28" fill="none" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />,
  x: <path d="M24 24 L76 76 M76 24 L24 76" fill="none" strokeWidth="12" strokeLinecap="round" />,
  bolt: <path d="M56 6 L18 56 H46 L40 94 L82 40 H54 Z" />,
  user: (
    <>
      <circle cx="50" cy="32" r="18" />
      <path d="M16 90 C16 66 32 56 50 56 C68 56 84 66 84 90 Z" />
    </>
  ),
  chart: (
    <>
      <rect x="14" y="54" width="16" height="32" rx="4" />
      <rect x="42" y="36" width="16" height="50" rx="4" />
      <rect x="70" y="16" width="16" height="70" rx="4" />
    </>
  ),
};

export const Icon: React.FC<{ name: IconName; size: number; color?: string }> = ({
  name,
  size,
  color = COLORS.blue,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill={color} stroke={color}>
    {paths[name]}
  </svg>
);
