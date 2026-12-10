import { SCENES } from "./scenes";
import type { NumSpec, SfxName } from "./types";
import { COUNT_SECONDS } from "./lib/anim";

export type SfxEvent = { name: SfxName; at: number; volume: number };

const V: Record<SfxName, number> = { whoosh: 0.3, pop: 0.26, tick: 0.2, impact: 0.9, click: 0.38, riser: 0.55 };
const SOFT = { whoosh: 0.16, countTick: 0.1, impact: 0.3 };

/** Every sound is derived from the scene data, so it always stays in sync with the picture. */
export const buildSfx = (): SfxEvent[] => {
  const ev: SfxEvent[] = [];
  const keyImpacts: number[] = [];
  const nums: NumSpec[] = [];
  const add = (name: SfxName, at: number, volume: number) => ev.push({ name, at: Math.max(0, at), volume });

  SCENES.forEach((scene, si) => {
    if (si > 0) add("whoosh", scene.start - 0.27, V.whoosh);
    scene.pages.forEach((p, pi) => {
      if (pi > 0) add("whoosh", p.at - 0.3, SOFT.whoosh);
      for (const t of p.phrases.flat()) {
        if (t.num) nums.push(t.num);
        else if (t.hero) add("tick", t.at, V.tick);
      }
    });
    for (const item of scene.items) {
      switch (item.kind) {
        case "illo":
          for (const [name, at, k = 1] of item.cues) add(name, at, V[name] * k);
          nums.push(...(item.nums ?? []));
          break;
        case "pill":
          add("pop", item.at, V.pop);
          if (item.num) nums.push(item.num);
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
          for (const f of item.focus) {
            add("whoosh", f.at - 0.08, SOFT.whoosh);
            add("whoosh", f.until - 0.08, SOFT.whoosh * 0.8);
            if (f.to) add("whoosh", f.to.at - 0.05, SOFT.whoosh * 0.7);
            for (const p of f.pulses ?? []) add("click", p, V.click);
          }
          for (const b of item.badges) {
            add("pop", b.at, V.pop * 0.8);
            add("click", b.at + 0.02, V.click * 0.8);
          }
          break;
      }
    }
  });

  // Count-ups: a tick every 0.1 s while counting, and a soft impact when the number lands.
  const seen = new Set<string>();
  for (const n of nums) {
    const key = `${n.at.toFixed(2)}-${n.to}`;
    if (seen.has(key)) continue;
    seen.add(key);
    for (let t = 0; t < COUNT_SECONDS; t += 0.1) add("tick", n.at + t, SOFT.countTick);
    const land = n.at + COUNT_SECONDS;
    if (!keyImpacts.some((k) => Math.abs(k - land) < 0.2)) add("impact", land - 0.03, SOFT.impact);
  }
  return ev.sort((a, b) => a.at - b.at);
};
