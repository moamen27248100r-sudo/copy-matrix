import { SCENES } from "./scenes";
import type { SfxName } from "./types";
import { COUNT_SECONDS } from "./lib/anim";

export type SfxEvent = { name: SfxName; at: number; volume: number; rate: number; why: string };

/** Measured mean loudness of each file (dB, ffmpeg volumedetect). The voice is -18 dB. */
const MEAN_DB: Record<SfxName, number> = {
  whoosh_1: -18.5,
  whoosh_2: -16.8,
  whoosh_3: -18.3,
  swipe: -15.9,
  soft_transition: -16.6,
  zoom_in: -17.7,
  pop: -15.4,
  tick: -21.8,
  impact: -11.0,
  click: -23.4,
  riser: -21.0,
};
const VOICE_DB = -18;
/** Every effect sits about 18 dB under the voice; the biggest moments get a few dB more. */
const volumeFor = (name: SfxName, extraDb = 0) => Math.min(1, 10 ** ((VOICE_DB - 18 + extraDb - MEAN_DB[name]) / 20));

const TRANSITIONS: SfxName[] = ["whoosh_1", "swipe", "whoosh_2", "soft_transition", "whoosh_3"];
/** If a file would play twice in a row, use the next one of its family. */
const FAMILY: Partial<Record<SfxName, SfxName[]>> = {
  whoosh_1: TRANSITIONS,
  whoosh_2: TRANSITIONS,
  whoosh_3: TRANSITIONS,
  swipe: TRANSITIONS,
  soft_transition: TRANSITIONS,
  pop: ["pop", "click", "tick"],
  click: ["click", "pop", "tick"],
  tick: ["tick", "click", "pop"],
  zoom_in: ["zoom_in", "soft_transition"],
  impact: ["impact", "tick"],
  riser: ["riser", "soft_transition"],
};

/** Deterministic 0..1 noise for small variations. */
const rand = (i: number) => {
  const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Sounds only on meaningful moments: scene changes, phone entrance, zoom-ins, numbers landing,
 * check / X badges, the key reveals. Derived from the scene data so it always stays in sync.
 */
export const buildSfx = (): SfxEvent[] => {
  const ev: Omit<SfxEvent, "rate">[] = [];
  const add = (name: SfxName, at: number, why: string, extraDb = 0) =>
    ev.push({ name, at: Math.max(0, at), volume: volumeFor(name, extraDb), why });
  const keyImpacts: number[] = [];
  const landed = new Set<string>();
  let tr = 0;

  SCENES.forEach((scene, si) => {
    if (si > 0) {
      const isPhone = scene.items.some((i) => i.kind === "clip");
      add(isPhone ? "swipe" : TRANSITIONS[tr++ % TRANSITIONS.length], scene.start - 0.25, isPhone ? "phone slides in" : "scene change");
    }
    for (const item of scene.items) {
      if (item.kind === "impact") keyImpacts.push(item.at);
    }
    for (const item of scene.items) {
      switch (item.kind) {
        case "illo":
          for (const [name, at, db = 0] of item.cues) add(name, at, `${item.name}`, db);
          break;
        case "impact":
          add("impact", item.at - 0.03, "key reveal", 4);
          break;
        case "riser":
          add("riser", item.at, "build-up before the reveal", 2);
          break;
        case "clip":
          for (const f of item.focus) {
            add("zoom_in", f.at - 0.05, "zoom in");
            for (const p of f.pulses ?? []) add("tick", p, "number in focus");
          }
          item.badges.forEach((b) => add(b.win ? "pop" : "click", b.at, b.win ? "check badge" : "X badge"));
          break;
      }
    }
    // Numbers in the phrases: one sound when each lands (impact only for the key reveals).
    for (const t of scene.pages.flatMap((p) => p.phrases.flat())) {
      if (!t.num) continue;
      const land = t.num.at + COUNT_SECONDS;
      const key = `${land.toFixed(2)}`;
      if (landed.has(key) || keyImpacts.some((k) => Math.abs(k - land) < 0.25)) continue;
      landed.add(key);
      add("tick", land - 0.02, "number lands");
    }
  });

  ev.sort((a, b) => a.at - b.at);
  // Never the same file twice in a row; vary pitch and level slightly.
  const out: SfxEvent[] = [];
  ev.forEach((e, i) => {
    let name = e.name;
    const prev = out[out.length - 1]?.name;
    if (name === prev) {
      const fam = FAMILY[name] ?? [name];
      const next = ev[i + 1]?.name;
      name = fam.find((n) => n !== prev && n !== next) ?? fam.find((n) => n !== prev) ?? name;
    }
    const rate = 0.9 + rand(i) * 0.2;
    const vary = 0.85 + rand(i + 99) * 0.3;
    const volume = name === e.name ? e.volume * vary : volumeFor(name) * vary;
    out.push({ ...e, name, rate, volume });
  });
  return out;
};
