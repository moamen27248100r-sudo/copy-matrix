import React from "react";
import type { Item, SceneDef } from "../scenes";
import { Bg, COLORS, heroOn, textOn } from "../lib/theme";
import { Word } from "./Word";
import { IconCard } from "./IconCard";
import { LineDraw } from "./LineDraw";
import { NeonPill } from "./NeonPill";
import { PhoneClip } from "./PhoneClip";
import { UIMockup } from "./UIMockup";

const SMALL = 72;
const HERO = 250;

const renderItem = (item: Item, bg: Bg, sceneEnd: number, key: number) => {
  switch (item.kind) {
    case "word": {
      const size = item.size ?? (item.hero ? HERO : SMALL);
      const color = item.red ? COLORS.red : item.hero ? heroOn(bg) : textOn(bg);
      return (
        <Word
          key={key}
          text={item.text}
          at={item.at}
          x={item.x}
          y={item.y}
          size={size}
          color={color}
          weight={item.hero ? 900 : 600}
          glow={item.hero && bg !== "A"}
        />
      );
    }
    case "card":
      return <IconCard key={key} icon={item.icon} at={item.at} x={item.x} y={item.y} size={item.size} dim={item.dim} />;
    case "line":
      return (
        <LineDraw
          key={key}
          d={item.d}
          at={item.at}
          length={item.length}
          width={item.width}
          color={item.white ? COLORS.white : COLORS.blue}
          glow={bg === "C"}
        />
      );
    case "pill":
      return <NeonPill key={key} text={item.text} at={item.at} y={item.y} />;
    case "clip":
      return (
        <PhoneClip
          key={key}
          src={item.src}
          at={item.at}
          until={sceneEnd}
          clipFrom={item.clipFrom}
          y={item.y}
          width={item.width}
        />
      );
    case "ui":
      return <UIMockup key={key} at={item.at} until={sceneEnd} typeAt={item.typeAt} clickAt={item.clickAt} y={item.y} />;
    case "impact":
      return null;
  }
};

/** Draws lines first, then cards/clips/UI, then words on top. */
export const SceneItems: React.FC<{ scene: SceneDef; end: number }> = ({ scene, end }) => {
  const order = (i: Item) => (i.kind === "line" ? 0 : i.kind === "word" ? 2 : 1);
  const items = scene.items.map((item, i) => ({ item, i })).sort((a, b) => order(a.item) - order(b.item));
  return <>{items.map(({ item, i }) => renderItem(item, scene.bg, end, i))}</>;
};
