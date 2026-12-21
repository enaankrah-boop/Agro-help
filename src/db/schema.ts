/**
 * Database schema — spec Section 6 ("What is stored").
 * Only farmers who chose "Yes, remember" get a row. Deleting a farmer deletes
 * everything linked to them (ON DELETE CASCADE).
 *
 * After changing this file: npm run db:generate  then  npm run db:migrate
 */
import { sql } from "drizzle-orm";
import {
  bigserial,
  boolean,
  index,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const farmers = pgTable("farmers", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  lang: text("lang").notNull().default("en"),
  locationText: text("location_text"),
  zone: text("zone"),
  land: text("land"),
  water: text("water"),
  budget: text("budget"),
  goal: text("goal"),
  currentCrops: text("current_crops"),
  /** Which answers were given vs. defaulted: { location: "given", land: "default", ... } */
  provenance: jsonb("provenance").$type<Record<string, string>>(),
  detailed: boolean("detailed").notNull().default(false),
  consentAt: timestamp("consent_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Options a farmer chose with "I'll try this", plus their first-steps checklist. */
export const plans = pgTable(
  "plans",
  {
    id: serial("id").primaryKey(),
    farmerId: uuid("farmer_id")
      .notNull()
      .references(() => farmers.id, { onDelete: "cascade" }),
    enterpriseId: text("enterprise_id").notNull(),
    confidence: text("confidence"),
    steps: jsonb("steps").$type<boolean[]>(),
    savedAt: timestamp("saved_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("plans_farmer_enterprise_uq").on(t.farmerId, t.enterpriseId)],
);

/** Follow-up answers — spec Section 7 (farmer-reported action and outcome). */
export const checkIns = pgTable(
  "check_ins",
  {
    id: serial("id").primaryKey(),
    farmerId: uuid("farmer_id")
      .notNull()
      .references(() => farmers.id, { onDelete: "cascade" }),
    enterpriseId: text("enterprise_id").notNull(),
    progress: text("progress"),
    useful: text("useful"),
    notes: jsonb("notes").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("check_ins_farmer_enterprise_uq").on(t.farmerId, t.enterpriseId)],
);

/**
 * Event log for success measures (spec Section 7) and traceability (Section 5):
 * what was recommended, with which scores and catalogue version.
 */
export const events = pgTable(
  "events",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    farmerId: uuid("farmer_id")
      .notNull()
      .references(() => farmers.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    enterpriseId: text("enterprise_id"),
    payload: jsonb("payload"),
    catalogueVersion: text("catalogue_version"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("events_type_created_idx").on(t.type, t.createdAt),
    index("events_farmer_idx").on(t.farmerId),
  ],
);

export const schema = { farmers, plans, checkIns, events };
