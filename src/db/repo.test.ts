import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeEach, describe, expect, it } from "vitest";
import { checkIns, events, plans, schema } from "./schema";
import { countEvents, createFarmer, deleteFarmer, loadFarmer, logEvent, syncFarmer, type AnyDb } from "./repo";
import type { SyncBody } from "@/lib/validation";

/** Real Postgres compiled to WebAssembly: runs the actual migration SQL, no server needed. */
let db: AnyDb;
beforeEach(async () => {
  const client = new PGlite();
  const d = drizzle(client, { schema });
  await migrate(d, { migrationsFolder: "./drizzle" });
  db = d as unknown as AnyDb;
});

const body: SyncBody = {
  lang: "en",
  detailed: true,
  profile: {
    locationText: "Near Tamale",
    zone: "northern_savanna",
    land: "1to5",
    water: "rain",
    budget: "small",
    goal: "cash",
    currentCrops: "Maize",
    provenance: { location: "given", land: "given", water: "given", budget: "default", goal: "given" },
  },
  plans: [{ id: "groundnuts", savedAt: "2026-12-19T10:00:00.000Z", confidence: "Medium" }],
  steps: { groundnuts: [true, false, false], maize: [false, true, false] },
  checkIns: { groundnuts: { progress: "Planted it", useful: "Yes", notes: ["Plants look green"] } },
};

describe("repo", () => {
  it("saves and restores a farmer exactly", async () => {
    const id = await createFarmer(db);
    await syncFarmer(db, id, body);
    const s = await loadFarmer(db, id);
    expect(s?.profile).toEqual(body.profile);
    expect(s?.detailed).toBe(true);
    expect(s?.plans).toEqual(body.plans);
    expect(s?.steps).toEqual(body.steps);
    expect(s?.checkIns.groundnuts).toMatchObject({ progress: "Planted it", useful: "Yes", notes: ["Plants look green"] });
  });

  it("updates instead of duplicating on repeated syncs", async () => {
    const id = await createFarmer(db);
    await syncFarmer(db, id, body);
    await syncFarmer(db, id, { ...body, steps: { groundnuts: [true, true, true] } });
    const rows = await db.select().from(plans);
    expect(rows.filter((r) => r.enterpriseId === "groundnuts")).toHaveLength(1);
    expect((await loadFarmer(db, id))?.steps.groundnuts).toEqual([true, true, true]);
  });

  it("keeps farmers apart", async () => {
    const a = await createFarmer(db);
    const b = await createFarmer(db);
    await syncFarmer(db, a, body);
    const sb = await loadFarmer(db, b);
    expect(sb?.profile).toBeNull();
    expect(sb?.plans).toEqual([]);
  });

  it("delete removes the farmer and everything linked", async () => {
    const id = await createFarmer(db);
    await syncFarmer(db, id, body);
    await logEvent(db, id, { type: "plan_saved", enterpriseId: "groundnuts" });
    expect(await countEvents(db, id, "plan_saved")).toBe(1);
    await deleteFarmer(db, id);
    expect(await loadFarmer(db, id)).toBeNull();
    expect(await db.select().from(plans)).toHaveLength(0);
    expect(await db.select().from(checkIns)).toHaveLength(0);
    expect(await db.select().from(events)).toHaveLength(0);
  });

  it("stores the catalogue version with each event", async () => {
    const id = await createFarmer(db);
    await logEvent(db, id, { type: "recommendations_shown", payload: { ids: ["maize"] } });
    const [row] = await db.select().from(events);
    expect(row.catalogueVersion).toMatch(/^sample-/);
  });
});
