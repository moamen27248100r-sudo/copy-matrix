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
  swoosh_fast: -16.1,
  pop_1: -15.4,
  pop_2: -15.4,
  click: -23.8,
  ding: -18.9,
  cash: -19.8,
  notification: -17.8,
  camera: -25.2,
  // sparse taps: the mean includes the gaps between keys
  typing: -24.0,
  riser: -19.8,
  impact: -10.2,
};
const VOICE_DB = -18;
/** Every effect sits about 18 dB under the voice; the key reveals get a few dB more. */
const volumeFor = (name: SfxName, extraDb = 0) => Math.min(1, 10 ** ((VOICE_DB - 18 + extraDb - MEAN_DB[name]) / 20));

/** Scene changes rotate through these. Phone entrances use a swipe or a whoosh (never the short swoosh). */
const TRANSITIONS: SfxName[] = ["whoosh_1", "swipe", "whoosh_2", "swoosh_fast", "whoosh_3"];
/** If a file would play twice in a row, use another one of its family. */
const FAMILY: Partial<Record<SfxName, SfxName[]>> = {
  whoosh_1: TRANSITIONS,
  whoosh_2: TRANSITIONS,
  whoosh_3: TRANSITIONS,
  swipe: TRANSITIONS,
  swoosh_fast: ["swoosh_fast", "camera", ...TRANSITIONS],
  camera: ["camera", "swoosh_fast"],
  pop_1: ["pop_1", "pop_2"],
  pop_2: ["pop_2", "pop_1"],
  click: ["click", "camera", "pop_2"],
  ding: ["ding", "cash"],
  cash: ["cash", "ding"],
  notification: ["notification", "ding"],
};

/** Deterministic 0..1 noise for small variations. */
const rand = (i: number) => {
  const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Sounds only on meaningful moments, derived from the scene data so they always stay in sync:
 * scene changes, phone entrance, zoom-ins, profit numbers, check / X badges, key words, the key reveals.
 */
export const buildSfx = (): SfxEvent[] => {
  const ev: Omit<SfxEvent, "rate">[] = [];
  const add = (name: SfxName, at: number, why: string, extraDb = 0) =>
    ev.push({ name, at: Math.max(0, at), volume: volumeFor(name, extraDb), why });
  let tr = 0;
  let zoom = 0;

  SCENES.forEach((scene, si) => {
    const isPhone = scene.items.some((i) => i.kind === "clip");
    if (si > 0) {
      let name = TRANSITIONS[tr++ % TRANSITIONS.length];
      if (isPhone && name === "swoosh_fast") name = TRANSITIONS[tr++ % TRANSITIONS.length];
      add(name, scene.start - 0.25, isPhone ? "phone slides in" : "scene change");
    }
    for (const item of scene.items) {
      switch (item.kind) {
        case "illo":
          for (const [name, at, db = 0] of item.cues) add(name, at, item.name, db);
          break;
        case "impact":
          add("impact", item.at - 0.03, "key reveal", 4);
          break;
        case "riser":
          add("riser", item.at, "build-up before the key reveal", 2);
          break;
        case "clip":
          for (const f of item.focus) {
            add(zoom++ % 2 === 0 ? "swoosh_fast" : "camera", f.at - 0.05, "zoom in");
            for (const p of f.pulses ?? []) add(f.cue ?? "ding", p, "number in focus");
          }
          item.badges.forEach((b) => add(b.win ? "pop_1" : "click", b.at, b.win ? "check badge" : "X badge"));
          break;
      }
    }
    for (const t of scene.pages.flatMap((p) => p.phrases.flat())) {
      // Key words: a soft click.
      if (t.accent) add("click", t.at, `key word "${t.text}"`, -5);
      // Numbers with a meaning (profit / loss) get their own sound when they land.
      if (t.num?.sfx) add(t.num.sfx, t.num.at + COUNT_SECONDS - 0.02, "number lands");
    }
  });

  ev.sort((a, b) => a.at - b.at);
  const out: SfxEvent[] = [];
  let pops = 0;
  ev.forEach((e, i) => {
    let name = e.name;
    // check badges and card pops alternate pop_1 / pop_2
    if (name === "pop_1" || name === "pop_2") name = pops++ % 2 === 0 ? "pop_1" : "pop_2";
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
