import { describe, expect, it } from "vitest";
import { EventSchema, SyncSchema } from "./validation";

const base = { lang: "en", detailed: false, profile: null, plans: [], steps: {}, checkIns: {} };

describe("SyncSchema", () => {
  it("accepts an empty first save", () => {
    expect(SyncSchema.safeParse(base).success).toBe(true);
  });
  it("accepts steps and check-ins for only some options", () => {
    const r = SyncSchema.safeParse({
      ...base,
      steps: { maize: [true, false, false] },
      checkIns: { maize: { progress: "Planted it", notes: [] } },
    });
    expect(r.success).toBe(true);
  });
  it("rejects unknown options and oversized notes", () => {
    expect(SyncSchema.safeParse({ ...base, steps: { cocoa_magic: [true] } }).success).toBe(false);
    expect(
      SyncSchema.safeParse({ ...base, checkIns: { maize: { notes: ["x".repeat(501)] } } }).success,
    ).toBe(false);
  });
  it("rejects values outside the known lists", () => {
    const profile = {
      locationText: "x", zone: "mars", land: "1to5", water: "rain", budget: "small", goal: "cash", currentCrops: "",
      provenance: { location: "given", land: "given", water: "given", budget: "given", goal: "given" },
    };
    expect(SyncSchema.safeParse({ ...base, profile }).success).toBe(false);
  });
});

describe("EventSchema", () => {
  it("only allows known event types", () => {
    expect(EventSchema.safeParse({ type: "plan_saved", enterpriseId: "maize" }).success).toBe(true);
    expect(EventSchema.safeParse({ type: "drop_table" }).success).toBe(false);
  });
});
