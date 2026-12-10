import { SCENES } from "./scenes";

export type SfxName = "whoosh" | "pop" | "tick" | "impact" | "typing" | "click";
export type SfxEvent = { name: SfxName; at: number };

export const SFX_VOLUME: Record<SfxName, number> = {
  whoosh: 0.32,
  pop: 0.3,
  tick: 0.22,
  impact: 0.85,
  typing: 0.35,
  click: 0.5,
};

/** Every sound is derived from the scene list, so it always stays in sync. */
export const buildSfx = (): SfxEvent[] => {
  const events: SfxEvent[] = [];
  SCENES.forEach((scene, index) => {
    if (index > 0) {
      events.push({ name: "whoosh", at: Math.max(0, scene.start - 0.27) });
    }
    for (const item of scene.items) {
      if (item.kind === "word" && item.hero) {
        events.push({ name: "tick", at: item.at });
      } else if (item.kind === "card" || item.kind === "pill" || item.kind === "clip") {
        events.push({ name: "pop", at: item.at });
      } else if (item.kind === "impact") {
        events.push({ name: "impact", at: Math.max(0, item.at - 0.03) });
      } else if (item.kind === "ui") {
        events.push({ name: "pop", at: item.at });
        events.push({ name: "typing", at: item.typeAt });
        events.push({ name: "click", at: item.clickAt });
      }
    }
  });
  return events.sort((a, b) => a.at - b.at);
};
