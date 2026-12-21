/**
 * All database reads and writes live here. Every function takes the farmer's id
 * and filters by it, so one farmer can never read or change another's data.
 * Functions take `db` as a parameter so tests can pass a throwaway database.
 */
import { and, eq, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { catalogueVersion } from "@/lib/catalogue";
import type { FarmProfile } from "@/lib/types";
import type { EventBody, SyncBody } from "@/lib/validation";
import { checkIns, events, farmers, plans, schema } from "./schema";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyDb = PgDatabase<PgQueryResultHKT, typeof schema, any>;

export async function createFarmer(db: AnyDb): Promise<string> {
  const [row] = await db.insert(farmers).values({}).returning({ id: farmers.id });
  return row.id;
}

export async function farmerExists(db: AnyDb, id: string): Promise<boolean> {
  const rows = await db.select({ id: farmers.id }).from(farmers).where(eq(farmers.id, id)).limit(1);
  return rows.length > 0;
}

/** Saves the whole app state for one farmer in a single transaction. */
export async function syncFarmer(db: AnyDb, farmerId: string, body: SyncBody): Promise<void> {
  await db.transaction(async (tx) => {
    const p = body.profile;
    await tx
      .update(farmers)
      .set({
        lang: body.lang,
        detailed: body.detailed,
        locationText: p?.locationText ?? null,
        zone: p?.zone ?? null,
        land: p?.land ?? null,
        water: p?.water ?? null,
        budget: p?.budget ?? null,
        goal: p?.goal ?? null,
        currentCrops: p?.currentCrops ?? null,
        provenance: p?.provenance ?? null,
        updatedAt: sql`now()`,
        lastSeenAt: sql`now()`,
      })
      .where(eq(farmers.id, farmerId));

    // A plan row exists for anything saved with "I'll try this" or with ticked steps.
    const ids = new Set([...body.plans.map((x) => x.id), ...Object.keys(body.steps)]);
    for (const enterpriseId of ids) {
      const plan = body.plans.find((x) => x.id === enterpriseId);
      const values = {
        farmerId,
        enterpriseId,
        confidence: plan?.confidence ?? null,
        savedAt: plan ? new Date(plan.savedAt) : null,
        steps: body.steps[enterpriseId as keyof typeof body.steps] ?? null,
      };
      await tx
        .insert(plans)
        .values(values)
        .onConflictDoUpdate({
          target: [plans.farmerId, plans.enterpriseId],
          set: { confidence: values.confidence, savedAt: values.savedAt, steps: values.steps, updatedAt: sql`now()` },
        });
    }

    for (const [enterpriseId, ci] of Object.entries(body.checkIns)) {
      if (!ci) continue;
      const values = {
        farmerId,
        enterpriseId,
        progress: ci.progress ?? null,
        useful: ci.useful ?? null,
        notes: ci.notes,
      };
      await tx
        .insert(checkIns)
        .values(values)
        .onConflictDoUpdate({
          target: [checkIns.farmerId, checkIns.enterpriseId],
          set: { progress: values.progress, useful: values.useful, notes: values.notes, updatedAt: sql`now()` },
        });
    }
  });
}

/** Everything the app needs to restore a returning farmer. Null if the farmer doesn't exist. */
export async function loadFarmer(db: AnyDb, farmerId: string) {
  const [f] = await db.select().from(farmers).where(eq(farmers.id, farmerId)).limit(1);
  if (!f) return null;
  await db.update(farmers).set({ lastSeenAt: sql`now()` }).where(eq(farmers.id, farmerId));

  const planRows = await db.select().from(plans).where(eq(plans.farmerId, farmerId));
  const ciRows = await db.select().from(checkIns).where(eq(checkIns.farmerId, farmerId));

  const profile: FarmProfile | null =
    f.zone && f.land && f.water && f.budget && f.goal && f.provenance
      ? ({
          locationText: f.locationText ?? "",
          zone: f.zone,
          land: f.land,
          water: f.water,
          budget: f.budget,
          goal: f.goal,
          currentCrops: f.currentCrops ?? "",
          provenance: f.provenance,
        } as FarmProfile)
      : null;

  return {
    lang: f.lang as "en" | "tw",
    detailed: f.detailed,
    profile,
    plans: planRows
      .filter((r) => r.savedAt)
      .sort((a, b) => b.savedAt!.getTime() - a.savedAt!.getTime())
      .map((r) => ({ id: r.enterpriseId, savedAt: r.savedAt!.toISOString(), confidence: r.confidence ?? "Low" })),
    steps: Object.fromEntries(planRows.filter((r) => r.steps).map((r) => [r.enterpriseId, r.steps!])),
    checkIns: Object.fromEntries(
      ciRows.map((r) => [
        r.enterpriseId,
        { progress: r.progress ?? undefined, useful: r.useful ?? undefined, notes: r.notes, at: r.updatedAt.toISOString() },
      ]),
    ),
  };
}

/** "Delete my data": removes the farmer and, by cascade, their plans, check-ins and events. */
export async function deleteFarmer(db: AnyDb, farmerId: string): Promise<void> {
  await db.delete(farmers).where(eq(farmers.id, farmerId));
}

export async function logEvent(db: AnyDb, farmerId: string, e: EventBody): Promise<void> {
  await db.insert(events).values({
    farmerId,
    type: e.type,
    enterpriseId: e.enterpriseId ?? null,
    payload: e.payload ?? null,
    catalogueVersion,
  });
}

/** Used by tests and future admin pages. */
export async function countEvents(db: AnyDb, farmerId: string, type: string): Promise<number> {
  const rows = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(events)
    .where(and(eq(events.farmerId, farmerId), eq(events.type, type)));
  return rows[0]?.n ?? 0;
}
