import { describe, expect, it } from "vitest";
import { matchZone, recommend, filterReason } from "./engine";
import { getEnterprise } from "./catalogue";
import type { FarmProfile } from "./types";

const given = { location: "given", land: "given", water: "given", budget: "given", goal: "given" } as const;

function profile(over: Partial<FarmProfile> = {}): FarmProfile {
  return {
    locationText: "Near Tamale",
    zone: "northern_savanna",
    land: "1to5",
    water: "rain",
    budget: "small",
    goal: "cash",
    currentCrops: "",
    provenance: { ...given },
    ...over,
  };
}

describe("matchZone", () => {
  it("matches towns farmers type", () => {
    expect(matchZone("near Tamale, Northern Region")).toBe("northern_savanna");
    expect(matchZone("Techiman")).toBe("transition");
    expect(matchZone("kumasi")).toBe("forest");
    expect(matchZone("Kasoa")).toBe("coastal_savanna");
  });
  it("returns null for unknown places", () => {
    expect(matchZone("somewhere far")).toBeNull();
  });
  it("does not match inside other words", () => {
    // "wa" must not match "Walewale"-style substrings like "swamp"
    expect(matchZone("swamp land")).toBeNull();
  });
});

describe("filters", () => {
  it("removes dry-season onions for rain-only farms", () => {
    expect(filterReason(getEnterprise("onion")!, profile())).toBe("needs water beyond rain");
  });
  it("removes options above the budget", () => {
    expect(filterReason(getEnterprise("goats")!, profile({ budget: "small" }))).toBe("costs more than your budget");
  });
  it("removes cassava in the northern savanna sample zones", () => {
    expect(filterReason(getEnterprise("cassava")!, profile())).not.toBeNull();
  });
});

describe("recommend", () => {
  it("returns at most 3 options with reasons", () => {
    const r = recommend(profile());
    expect(r.recommendations.length).toBeGreaterThan(0);
    expect(r.recommendations.length).toBeLessThanOrEqual(3);
    for (const rec of r.recommendations) {
      expect(rec.whyItFits.length).toBeGreaterThan(10);
      expect(rec.enterprise.costBand).toBeLessThanOrEqual(1);
    }
  });

  it("never recommends more than 2 options of the same type", () => {
    const r = recommend(profile({ budget: "large", water: "irrigation" }));
    const counts: Record<string, number> = {};
    r.recommendations.forEach((x) => (counts[x.enterprise.type] = (counts[x.enterprise.type] ?? 0) + 1));
    expect(Math.max(...Object.values(counts))).toBeLessThanOrEqual(2);
  });

  it("includes at least one low-risk option when one exists", () => {
    const r = recommend(profile({ budget: "large", water: "irrigation" }));
    expect(r.recommendations.some((x) => x.enterprise.risk <= 2)).toBe(true);
  });

  it("lowers confidence when two essentials were skipped", () => {
    const r = recommend(profile({ provenance: { ...given, land: "default", budget: "default" } }));
    expect(r.recommendations.every((x) => x.confidence === "Low")).toBe(true);
    expect(r.recommendations[0].lessSureBecause.join(" ")).toMatch(/skipped land/);
  });

  it("explains honestly when nothing fits", () => {
    const r = recommend(profile({ budget: "very_little", land: "lt1" }), [getEnterprise("goats")!]);
    expect(r.recommendations).toHaveLength(0);
    expect(r.noOptionsReason).toMatch(/budget/);
  });

  it("nudges to an expert for livestock", () => {
    const r = recommend(profile({ budget: "medium" }), [getEnterprise("poultry")!]);
    expect(r.recommendations[0].expertNudge).toMatch(/vet|extension/);
  });
});
