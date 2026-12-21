/**
 * Checks everything the browser sends before it touches the database.
 * Never trust the client: lengths are capped and values must be from known lists.
 */
import { z } from "zod";
import { appConfig } from "@/config/app.config";
import { catalogue } from "./catalogue";

const enterpriseIds = catalogue.map((e) => e.id) as [string, ...string[]];
const EnterpriseId = z.enum(enterpriseIds);
const zoneIds = appConfig.zones.map((z) => z.id) as [string, ...string[]];
const Provenance = z.enum(["given", "default"]);

export const ProfileSchema = z.object({
  locationText: z.string().max(120),
  zone: z.enum(zoneIds),
  land: z.enum(["lt1", "1to5", "gt5"]),
  water: z.enum(["rain", "river", "well", "irrigation"]),
  budget: z.enum(["very_little", "small", "medium", "large"]),
  goal: z.enum(["food", "cash", "both"]),
  currentCrops: z.string().max(200),
  provenance: z.object({
    location: Provenance,
    land: Provenance,
    water: Provenance,
    budget: Provenance,
    goal: Provenance,
  }),
});

const Confidence = z.enum(["High", "Medium", "Low"]);

export const SyncSchema = z.object({
  lang: z.enum(["en", "tw"]),
  detailed: z.boolean(),
  profile: ProfileSchema.nullable(),
  plans: z
    .array(z.object({ id: EnterpriseId, savedAt: z.iso.datetime(), confidence: Confidence }))
    .max(50),
  steps: z.partialRecord(EnterpriseId, z.array(z.boolean()).max(10)),
  checkIns: z.partialRecord(
    EnterpriseId,
    z.object({
      progress: z.string().max(40).optional(),
      useful: z.string().max(20).optional(),
      notes: z.array(z.string().max(500)).max(20),
      at: z.string().optional(),
    }),
  ),
});
export type SyncBody = z.infer<typeof SyncSchema>;

/** Only these events are accepted. Spec Section 7 success measures. */
export const EVENT_TYPES = [
  "intake_started",
  "intake_completed",
  "recommendations_shown",
  "option_viewed",
  "plan_saved",
  "expert_opened",
  "check_in_saved",
] as const;

export const EventSchema = z.object({
  type: z.enum(EVENT_TYPES),
  enterpriseId: EnterpriseId.optional(),
  payload: z.record(z.string(), z.unknown()).optional(),
});
export type EventBody = z.infer<typeof EventSchema>;
