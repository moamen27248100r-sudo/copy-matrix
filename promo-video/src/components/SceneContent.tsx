import React from "react";
import type { Item, SceneDef } from "../types";
import { Phrases } from "./Phrases";
import { PhoneClip } from "./PhoneClip";

const renderItem = (item: Item, i: number, end: number) => {
  switch (item.kind) {
    case "illo":
      return <item.C key={i} />;
    case "clip":
      return <PhoneClip key={i} {...item} sceneEnd={end} />;
    case "impact":
    case "riser":
      return null;
  }
};

/** Illustrations / phone first, phrases on top. */
export const SceneContent: React.FC<{ scene: SceneDef; end: number }> = ({ scene, end }) => {
  return (
    <>
      {scene.items.map((item, i) => renderItem(item, i, end))}
      <Phrases pages={scene.pages} region={scene.region} small={scene.small} hero={scene.hero} />
    </>
  );
};
