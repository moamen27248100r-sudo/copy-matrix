import React from "react";
import type { Item, SceneDef } from "../types";
import { Phrases } from "./Phrases";
import { ClipFrame } from "./ClipFrame";
import { Pill } from "./kit";

const renderItem = (item: Item, i: number, end: number) => {
  switch (item.kind) {
    case "illo":
      return <item.C key={i} />;
    case "pill":
      return <Pill key={i} {...item} />;
    case "clip":
      return <ClipFrame key={i} {...item} sceneEnd={end} />;
    case "impact":
    case "riser":
      return null;
  }
};

/** Illustrations / clips first, pills over them, phrases on top. */
export const SceneContent: React.FC<{ scene: SceneDef; end: number }> = ({ scene, end }) => {
  const order = (i: Item) => (i.kind === "pill" ? 1 : 0);
  const sorted = scene.items.map((item, i) => ({ item, i })).sort((a, b) => order(a.item) - order(b.item));
  return (
    <>
      {sorted.map(({ item, i }) => renderItem(item, i, end))}
      <Phrases pages={scene.pages} region={scene.region} small={scene.small} hero={scene.hero} />
    </>
  );
};
