import React from "react";
import { CAIRO, COLORS } from "../lib/theme";
import { Icon } from "./Icons";

export const CHANNEL_NAME = "النهضه للفوركس";

/**
 * Fixed channel identity: a small still pill in the top-left corner, above every scene.
 * Never animated, never blurred, outside the scenes so zooms and transitions don't touch it.
 * Placed in the only strip that no scene content ever uses (top 0-75 px).
 */
export const ChannelBadge: React.FC<{ top?: number; left?: number; size?: number; inline?: boolean }> = ({
  top = 14,
  left = 90,
  size = 34,
  inline = false,
}) => {
  const h = Math.round(size * 1.65);
  const dot = h - 14;
  return (
    <div
      dir="rtl"
      style={{
        ...(inline ? { position: "relative" as const } : { position: "absolute" as const, top, left }),
        height: h,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: `0 7px 0 ${Math.round(size * 0.7)}px`,
        borderRadius: h / 2,
        background: "rgba(255,255,255,0.85)",
        boxShadow: "0 4px 12px rgba(15,27,61,0.10)",
        fontFamily: CAIRO,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1,
        color: COLORS.ink,
        whiteSpace: "nowrap",
      }}
    >
      <div
        style={{
          width: dot,
          height: dot,
          borderRadius: "50%",
          background: COLORS.ink,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon name="up" size={Math.round(dot * 0.62)} color="#FFFFFF" />
      </div>
      <span style={{ paddingBottom: 2 }}>{CHANNEL_NAME}</span>
    </div>
  );
};
