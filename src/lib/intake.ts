/**
 * Intake questions — spec Section 2. One question per message, tap answers,
 * free text accepted, "Skip" always allowed (uses a default and lowers confidence).
 */
import { appConfig } from "@/config/app.config";
import type { EssentialKey, FarmProfile } from "./types";
import { matchZone } from "./engine";

export interface Option {
  value: string;
  label: string;
}

export interface Question {
  key: EssentialKey;
  ask: string;
  options: Option[];
  /** Location also accepts typed place names. */
  freeText?: boolean;
}

export const questions: Question[] = [
  {
    key: "location",
    ask: "Hello! I can suggest what you could grow or raise on your land. Which town or district is your farm near?",
    options: [
      { value: "Near Tamale", label: "Near Tamale" },
      { value: "Near Techiman", label: "Near Techiman" },
      { value: "Near Kumasi", label: "Near Kumasi" },
      { value: "Near Accra", label: "Near Accra" },
    ],
    freeText: true,
  },
  {
    key: "land",
    ask: "About how much land can you use? A rough guess is fine.",
    options: appConfig.landBands.map((b) => ({ value: b.id, label: b.label })),
  },
  {
    key: "water",
    ask: "Where does your water come from?",
    options: appConfig.waterOptions.map((w) => ({ value: w.id, label: w.label })),
  },
  {
    key: "budget",
    ask: "Roughly how much could you spend to get started?",
    options: appConfig.budgetBands.map((b) => ({ value: b.id, label: `${b.label} (${b.range})` })),
  },
  {
    key: "goal",
    ask: "What matters most to you?",
    options: appConfig.goalOptions.map((g) => ({ value: g.id, label: g.label })),
  },
];

/** Match a typed answer to an option: "2", or words from the label. */
export function matchOption(q: Question, text: string): Option | null {
  const t = text.trim().toLowerCase();
  const n = Number.parseInt(t, 10);
  if (!Number.isNaN(n) && String(n) === t && n >= 1 && n <= q.options.length) return q.options[n - 1];
  return (
    q.options.find((o) => o.label.toLowerCase() === t) ??
    q.options.find((o) => o.label.toLowerCase().split(" (")[0].includes(t) && t.length >= 3) ??
    q.options.find((o) => t.includes(o.label.toLowerCase().split(" (")[0])) ??
    null
  );
}

export type Draft = Partial<Omit<FarmProfile, "provenance">> & { provenance: Partial<FarmProfile["provenance"]> };

export function applyAnswer(draft: Draft, key: EssentialKey, value: string | null): { draft: Draft; note?: string } {
  const d: Draft = { ...draft, provenance: { ...draft.provenance } };
  const defaults = appConfig.defaults;

  if (key === "location") {
    const zone = value ? matchZone(value) : null;
    d.locationText = value ?? "";
    d.zone = zone ?? appConfig.defaultZone;
    d.provenance.location = zone ? "given" : "default";
    if (!zone) {
      const zn = appConfig.zones.find((z) => z.id === appConfig.defaultZone)?.name.toLowerCase();
      return {
        draft: d,
        note: value
          ? `I don't know that place yet, so I'll use typical conditions for the ${zn}. You can change this later.`
          : `OK. I'll use typical conditions for the ${zn}.`,
      };
    }
    return { draft: d };
  }

  if (value === null) {
    (d as Record<string, unknown>)[key] = defaults[key];
    d.provenance[key] = "default";
  } else {
    (d as Record<string, unknown>)[key] = value;
    d.provenance[key] = "given";
  }
  return { draft: d };
}

export function finishDraft(d: Draft, currentCrops = ""): FarmProfile {
  return {
    locationText: d.locationText ?? "",
    zone: d.zone ?? appConfig.defaultZone,
    land: d.land ?? appConfig.defaults.land,
    water: d.water ?? appConfig.defaults.water,
    budget: d.budget ?? appConfig.defaults.budget,
    goal: d.goal ?? appConfig.defaults.goal,
    currentCrops,
    provenance: {
      location: d.provenance.location ?? "default",
      land: d.provenance.land ?? "default",
      water: d.provenance.water ?? "default",
      budget: d.provenance.budget ?? "default",
      goal: d.provenance.goal ?? "default",
    },
  };
}
