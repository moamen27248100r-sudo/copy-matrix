import React from "react";
import type { Item, SceneDef } from "../types";
import { Phrases } from "./Phrases";
import { ClipFrame } from "./ClipFrame";
import { LineDraw } from "./LineDraw";
import { toneColor } from "../lib/theme";
import {
  ArrowDown, Bars, Counter, Gauge, GlassCard, LineChart, NeonPill, Pulse, Ratio, Scan, Strike, Tile,
} from "./Elements";

const renderItem = (item: Item, i: number, start: number, end: number) => {
  switch (item.kind) {
    case "card":
      return <GlassCard key={i} {...item} />;
    case "tile":
      return <Tile key={i} {...item} />;
    case "line":
      return <LineDraw key={i} d={item.d} length={item.length} at={item.at} width={item.width ?? 3} color={toneColor(item.tone ?? "blue")} />;
    case "ratio":
      return <Ratio key={i} {...item} />;
    case "pill":
      return <NeonPill key={i} {...item} />;
    case "lineChart":
      return <LineChart key={i} {...item} />;
    case "bars":
      return <Bars key={i} {...item} />;
    case "gauge":
      return <Gauge key={i} {...item} />;
    case "pulse":
      return <Pulse key={i} {...item} />;
    case "scan":
      return <Scan key={i} {...item} />;
    case "strike":
      return <Strike key={i} {...item} />;
    case "counter":
      return <Counter key={i} {...item} />;
    case "arrow":
      return <ArrowDown key={i} {...item} />;
    case "clip":
      return <ClipFrame key={i} {...item} sceneStart={start} sceneEnd={end} />;
    case "impact":
    case "riser":
      return null;
  }
};

/** Lines below, then cards / clips, then overlays (scan, counter, arrow, strike) and the phrases on top. */
const layer = (i: Item) =>
  i.kind === "line" || i.kind === "lineChart" || i.kind === "gauge" ? 0
    : i.kind === "scan" || i.kind === "counter" || i.kind === "arrow" || i.kind === "strike" || i.kind === "pulse" ? 2
      : 1;

export const SceneContent: React.FC<{ scene: SceneDef; end: number }> = ({ scene, end }) => {
  const sorted = scene.items.map((item, i) => ({ item, i })).sort((a, b) => layer(a.item) - layer(b.item));
  return (
    <>
      {sorted.map(({ item, i }) => renderItem(item, i, scene.start, end))}
      <Phrases pages={scene.pages} region={scene.region} small={scene.small} hero={scene.hero} />
    </>
  );
};
