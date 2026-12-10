import React, { useId } from "react";

/**
 * Directional motion blur via an SVG Gaussian filter (x / y strength in px).
 * Returns the CSS `filter` value and the <svg> that defines it.
 */
export const useDirectionalBlur = (sx: number, sy: number) => {
  const id = `mb-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const active = sx > 0.3 || sy > 0.3;
  const defs = active ? (
    <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
      <filter
        id={id}
        x="-50%"
        y="-50%"
        width="200%"
        height="200%"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} />
      </filter>
    </svg>
  ) : null;
  return { filter: active ? `url(#${id})` : undefined, defs };
};
