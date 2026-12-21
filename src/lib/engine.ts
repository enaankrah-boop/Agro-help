/**
 * Recommendation engine — spec Section 3.
 * Pure functions, no AI: filter → score → rank → confidence → explanation.
 * Runs in the browser and in /api/recommend, so a future WhatsApp/SMS channel
 * can use exactly the same logic.
 */
import { appConfig } from "@/config/app.config";
import { catalogue as defaultCatalogue } from "./catalogue";
import type {
  Budget,
  Confidence,
  Enterprise,
  FactorScores,
  FarmProfile,
  Recommendation,
  RecommendResult,
  ZoneId,
} from "./types";

const budgetIndex: Record<Budget, number> = { very_little: 0, small: 1, medium: 2, large: 3 };

export function zoneName(zone: ZoneId): string {
  return appConfig.zones.find((z) => z.id === zone)?.name ?? zone;
}

/** Match free text like "near Tamale" to a zone. Returns null when unknown. */
export function matchZone(text: string): ZoneId | null {
  const t = ` ${text.toLowerCase().replace(/[^a-z\s]/g, " ")} `;
  for (const zone of appConfig.zones) {
    for (const k of zone.keywords) {
      if (t.includes(` ${k} `)) return zone.id;
    }
  }
  return null;
}

function landMaxAcres(profile: FarmProfile): number {
  return appConfig.landBands.find((b) => b.id === profile.land)?.maxAcres ?? 5;
}

/** Step 2: hard rules. Returns a plain-language reason, or null if the option is possible. */
export function filterReason(e: Enterprise, p: FarmProfile): string | null {
  if (!e.zones.includes(p.zone)) return `not suited to the ${zoneName(p.zone).toLowerCase()}`;
  if (p.water === "rain" && !e.rainfedOk) return "needs water beyond rain";
  if (e.costBand > budgetIndex[p.budget]) return "costs more than your budget";
  if (e.minLandAcres > landMaxAcres(p)) return "needs more land";
  return null;
}

/** Step 3: six factors, each 0–5. */
export function scoreFactors(e: Enterprise, p: FarmProfile): FactorScores {
  let fit: number;
  if (p.water === "rain") fit = { low: 5, medium: 4, high: 2 }[e.waterNeed];
  else if (p.water === "river") fit = { low: 5, medium: 5, high: 4 }[e.waterNeed];
  else fit = 5;

  const gap = budgetIndex[p.budget] - e.costBand;
  const affordability = gap >= 2 ? 5 : gap === 1 ? 4 : 3;

  const [minMonths] = e.monthsToIncome;
  const time = minMonths <= 3 ? 5 : minMonths <= 6 ? 4 : minMonths <= 12 ? 3 : 2;

  const risk = 6 - e.risk;

  let labour = { low: 5, medium: 4, high: 3, daily: 3 }[e.labour];
  if (e.skill === "experienced") labour = Math.max(1, labour - 1);

  return { fit, affordability, market: e.market, time, risk, labour };
}

export function weightedScore(f: FactorScores, p: FarmProfile): number {
  const w = appConfig.scoringWeights[p.goal];
  const s =
    f.fit * w.fit +
    f.affordability * w.affordability +
    f.market * w.market +
    f.time * w.time +
    f.risk * w.risk +
    f.labour * w.labour;
  return Math.round(s * 100) / 100;
}

function countDefaults(p: FarmProfile): number {
  return Object.values(p.provenance).filter((v) => v === "default").length;
}

/** Step 5: spec Section 3 "Confidence" table. */
export function confidenceFor(p: FarmProfile, e: Enterprise, gapToNext: number): Confidence {
  const defaults = countDefaults(p);
  if (defaults >= 2) return "Low";
  if (defaults === 0 && gapToNext >= appConfig.highConfidenceGap && e.zones.includes(p.zone)) return "High";
  return "Medium";
}

const phrase: Record<keyof FactorScores, (e: Enterprise, p: FarmProfile) => string> = {
  fit: (e, p) => {
    const isCrop = e.type === "field_crop" || e.type === "vegetable" || e.type === "tree_crop";
    if (!isCrop) return e.waterNeed === "low" ? "doesn't need much water" : "suits the water you have";
    return p.water === "rain" && e.waterNeed !== "high"
      ? "grows on rain alone in your area"
      : "suits the water you have";
  },
  affordability: () => "fits your budget",
  market: (e) => (e.market >= 5 ? "sells very easily" : "is easy to sell"),
  time: (e, p) => {
    const [a, b] = e.monthsToIncome;
    const span = a === b ? `${a}` : `${a} to ${b}`;
    return p.goal === "food" ? `gives food in about ${span} months` : `brings income in about ${span} months`;
  },
  risk: () => "is a lower-risk choice",
  labour: () => "doesn't need too much daily work",
};

/** Step 6 (template version). Later an LLM can rephrase this, but must not add facts. */
export function explain(e: Enterprise, p: FarmProfile, f: FactorScores): string {
  const w = appConfig.scoringWeights[p.goal];
  const top = (Object.keys(f) as (keyof FactorScores)[])
    .filter((k) => f[k] >= 4)
    .sort((a, b) => f[b] * w[b] - f[a] * w[a])
    .slice(0, 2)
    .map((k) => phrase[k](e, p));
  if (top.length === 0) return "It is possible with what you have, but it is not a strong match.";
  const sentence = `It ${top.join(", and ")}.`;
  return sentence;
}

export function lessSureReasons(p: FarmProfile): string[] {
  const out: string[] = [];
  const v = p.provenance;
  if (v.location === "default")
    out.push(`I couldn't match your location, so I used typical conditions for the ${zoneName(p.zone).toLowerCase()}.`);
  if (v.land === "default") out.push("You skipped land size, so I assumed 1 to 5 acres.");
  if (v.water === "default") out.push("You skipped water, so I assumed rain only.");
  if (v.budget === "default") out.push("You skipped budget, so I assumed a small budget.");
  if (v.goal === "default") out.push("You skipped your goal, so I balanced food and cash.");
  out.push("I don't know your soil or what you grew on this plot before.");
  return out;
}

function expertNudge(e: Enterprise): string | null {
  if (e.highStakes)
    return "This is a bigger commitment. Please talk to your extension officer or a vet before you spend money.";
  if (e.costBand >= 2)
    return "This costs more to start. Check your plan with your extension officer first.";
  return null;
}

/** Step 4: keep variety. No more than 2 of one type, and at least one low-risk option. */
function pickVaried<T extends { enterprise: Enterprise }>(ranked: T[], max: number): T[] {
  const picked: T[] = [];
  const perType: Record<string, number> = {};
  for (const r of ranked) {
    if (picked.length >= max) break;
    const t = r.enterprise.type;
    if ((perType[t] ?? 0) >= 2) continue;
    picked.push(r);
    perType[t] = (perType[t] ?? 0) + 1;
  }
  const hasLowRisk = picked.some((r) => r.enterprise.risk <= 2);
  if (!hasLowRisk && picked.length === max) {
    const lowRisk = ranked.find((r) => r.enterprise.risk <= 2 && !picked.includes(r));
    if (lowRisk) picked[picked.length - 1] = lowRisk;
  }
  return picked;
}

export function recommend(profile: FarmProfile, items: Enterprise[] = defaultCatalogue): RecommendResult {
  const filteredOut: { id: string; reason: string }[] = [];
  const candidates = items.flatMap((e) => {
    const reason = filterReason(e, profile);
    if (reason) {
      filteredOut.push({ id: e.id, reason });
      return [];
    }
    const factors = scoreFactors(e, profile);
    return [{ enterprise: e, factors, score: weightedScore(factors, profile) }];
  });

  candidates.sort((a, b) => b.score - a.score || a.enterprise.risk - b.enterprise.risk);

  if (candidates.length === 0) {
    const reasons = filteredOut.map((f) => f.reason);
    const main =
      ["costs more than your budget", "needs water beyond rain", "needs more land"]
        .map((r) => ({ r, n: reasons.filter((x) => x === r).length }))
        .sort((a, b) => b.n - a.n)[0]?.r ?? "doesn't match your area";
    return {
      recommendations: [],
      noOptionsReason: `Most options ${main}.`,
      filteredOut,
    };
  }

  const picked = pickVaried(candidates, appConfig.maxRecommendations);
  const recommendations: Recommendation[] = picked.map((c) => {
    const idx = candidates.indexOf(c);
    const next = candidates[idx + 1];
    const gap = next ? c.score - next.score : 5;
    return {
      enterprise: c.enterprise,
      score: c.score,
      factors: c.factors,
      confidence: confidenceFor(profile, c.enterprise, gap),
      whyItFits: explain(c.enterprise, profile, c.factors),
      lessSureBecause: lessSureReasons(profile),
      expertNudge: expertNudge(c.enterprise),
    };
  });

  return { recommendations, noOptionsReason: null, filteredOut };
}

/** One-line summary shown on the results screen, e.g. "2 acres · Rain only · Small budget · Cash". */
export function profileSummary(p: FarmProfile): string {
  const land = appConfig.landBands.find((b) => b.id === p.land)?.label ?? "";
  const water = appConfig.waterOptions.find((w) => w.id === p.water)?.label ?? "";
  const budget = appConfig.budgetBands.find((b) => b.id === p.budget)?.label ?? "";
  const goal = { food: "Food", cash: "Cash", both: "Food & cash" }[p.goal];
  return [land, water, `${budget} budget`, goal].join(" · ");
}
