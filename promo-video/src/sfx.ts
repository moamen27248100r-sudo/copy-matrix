import { SCENES } from "./scenes";
import type { NumSpec } from "./types";
import { COUNT_SECONDS } from "./lib/anim";

export type SfxName = "whoosh" | "pop" | "tick" | "impact" | "click" | "riser";
export type SfxEvent = { name: SfxName; at: number; volume: number };

const V = { whoosh: 0.3, whooshSoft: 0.16, pop: 0.26, tick: 0.2, countTick: 0.1, impact: 0.9, impactSoft: 0.3, click: 0.38, riser: 0.55 };

/** Every sound is derived from the scene data, so it always stays in sync with the picture. */
export const buildSfx = (): SfxEvent[] => {
  const ev: SfxEvent[] = [];
  const keyImpacts: number[] = [];
  const nums: NumSpec[] = [];
  const add = (name: SfxName, at: number, volume: number) => ev.push({ name, at: Math.max(0, at), volume });

  SCENES.forEach((scene, si) => {
    if (si > 0) {
      add("whoosh", scene.start - 0.27, V.whoosh);
    }
    scene.pages.forEach((p, pi) => {
      if (pi > 0) {
        add("whoosh", p.at - 0.3, V.whooshSoft);
      }
      for (const t of p.phrases.flat()) {
        if (t.num) {
          nums.push(t.num);
        } else if (t.hero) {
          add("tick", t.at, V.tick);
        }
      }
    });
    for (const item of scene.items) {
      switch (item.kind) {
        case "card":
          add("pop", item.at, V.pop);
          break;
        case "tile":
          add("pop", item.at, V.pop);
          if (item.num) nums.push(item.num);
          break;
        case "pill":
          add("pop", item.at, V.pop);
          if (item.num) nums.push(item.num);
          break;
        case "ratio":
          item.marks.forEach((m) => add("pop", m.at, V.pop * 0.8));
          break;
        case "counter":
          add("pop", item.at, V.pop);
          break;
        case "strike":
        case "arrow":
          add("whoosh", item.at - 0.05, V.whooshSoft);
          break;
        case "impact":
          keyImpacts.push(item.at);
          add("impact", item.at - 0.03, V.impact);
          break;
        case "riser":
          add("riser", item.at, V.riser);
          break;
        case "clip":
          add("pop", item.at, V.pop);
          for (const n of item.notes) {
            if (n.kind === "box" || n.kind === "circle") {
              add("click", n.at, V.click);
            } else if (n.kind === "badge") {
              add("pop", n.at, V.pop * 0.8);
              add("click", n.at + 0.02, V.click);
            } else if (n.kind === "label") {
              add("pop", n.at, V.pop);
              if (n.num) nums.push(n.num);
            }
          }
          break;
        default:
          break;
      }
    }
  });

  // Count-ups: a tick every 3 frames while counting, and a soft impact when the number lands.
  for (const n of nums) {
    for (let t = 0; t < COUNT_SECONDS; t += 0.1) {
      add("tick", n.at + t, V.countTick);
    }
    const land = n.at + COUNT_SECONDS;
    if (!keyImpacts.some((k) => Math.abs(k - land) < 0.2)) {
      add("impact", land - 0.03, V.impactSoft);
    }
  }
  return ev.sort((a, b) => a.at - b.at);
};
