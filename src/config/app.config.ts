/**
 * Deployment configuration — spec Section 8 ("Configuration register").
 * Everything a new region or partner changes lives here, not in components.
 * Values marked ASSUMPTION are defaults to confirm with the owner / agronomist.
 */
import type { Budget, EssentialKey, FarmProfile, Goal, LandBand, Water, ZoneId } from "@/lib/types";

export interface Referral {
  id: string;
  title: string;
  detail: string;
  /** Material Symbol name */
  icon: string;
  /** International format, e.g. +233XXXXXXXXX. Leave empty until verified by phone. */
  phone: string;
  whatsapp: string;
}

export const appConfig = {
  appName: "Agrohelp",
  tagline: "Ghana Farm Advisor",
  region: "Ghana",
  currency: "₵",

  /** Show a "demo data" banner until the catalogue has been reviewed by an agronomist. */
  showSampleDataBanner: true,

  /** ASSUMPTION: Twi copy not written yet. The picker is shown; the app explains it falls back to English. */
  languages: [
    { code: "en", label: "English", available: true },
    { code: "tw", label: "Twi", available: false },
  ],

  maxRecommendations: 3,

  /** Spec Section 3: "High" confidence needs this score lead over the next option. */
  highConfidenceGap: 0.5,

  /** Spec Section 3 scoring weights by goal. Tune after the pilot. */
  scoringWeights: {
    food: { fit: 0.25, affordability: 0.2, market: 0.05, time: 0.15, risk: 0.25, labour: 0.1 },
    cash: { fit: 0.2, affordability: 0.15, market: 0.25, time: 0.15, risk: 0.1, labour: 0.15 },
    both: { fit: 0.25, affordability: 0.2, market: 0.15, time: 0.15, risk: 0.15, labour: 0.1 },
  } satisfies Record<Goal, Record<string, number>>,

  /** ASSUMPTION: confirm bands against real local costs. */
  budgetBands: [
    { id: "very_little", label: "Very little", range: "under ₵500" },
    { id: "small", label: "Small", range: "₵500 – ₵2,000" },
    { id: "medium", label: "Medium", range: "₵2,000 – ₵10,000" },
    { id: "large", label: "Large", range: "over ₵10,000" },
  ] as { id: Budget; label: string; range: string }[],

  landBands: [
    { id: "lt1", label: "Less than 1 acre", maxAcres: 1 },
    { id: "1to5", label: "1 to 5 acres", maxAcres: 5 },
    { id: "gt5", label: "More than 5 acres", maxAcres: 20 },
  ] as { id: LandBand; label: string; maxAcres: number }[],

  waterOptions: [
    { id: "rain", label: "Rain only" },
    { id: "river", label: "River or stream nearby" },
    { id: "well", label: "Well or borehole" },
    { id: "irrigation", label: "Irrigation" },
  ] as { id: Water; label: string }[],

  goalOptions: [
    { id: "food", label: "Food for my family" },
    { id: "cash", label: "Selling for cash" },
    { id: "both", label: "Both" },
  ] as { id: Goal; label: string }[],

  /** ASSUMPTION: simplified agro-ecological zones. Keywords match what farmers type. */
  zones: [
    {
      id: "northern_savanna",
      name: "Northern savanna",
      keywords: ["tamale", "bolgatanga", "bolga", "wa", "yendi", "savelugu", "damongo", "walewale", "navrongo", "bawku", "northern", "upper east", "upper west", "savannah", "north east", "nalerigu"],
    },
    {
      id: "transition",
      name: "Forest–savanna transition",
      keywords: ["techiman", "kintampo", "sunyani", "wenchi", "ejura", "nkoranza", "atebubu", "bono", "ahafo", "berekum", "dormaa"],
    },
    {
      id: "forest",
      name: "Forest zone",
      keywords: ["kumasi", "ashanti", "koforidua", "eastern", "western", "tarkwa", "obuasi", "ho", "hohoe", "volta", "goaso", "sefwi", "konongo", "nkawkaw"],
    },
    {
      id: "coastal_savanna",
      name: "Coastal savanna",
      keywords: ["accra", "tema", "winneba", "ada", "kasoa", "cape coast", "greater accra", "dodowa", "sogakope", "keta", "akatsi", "central"],
    },
  ] as { id: ZoneId; name: string; keywords: string[] }[],

  /** Used when a location can't be matched. Recommendations are then marked lower confidence. */
  defaultZone: "transition" as ZoneId,

  /** Defaults used when the farmer skips a question (spec Section 2). */
  defaults: {
    land: "1to5",
    water: "rain",
    budget: "small",
    goal: "both",
  } as Pick<FarmProfile, "land" | "water" | "budget" | "goal">,

  /**
   * Referral directory — spec Section 1 handoff + Section 5.
   * IMPORTANT: phone numbers are deliberately empty. Add real, phone-verified
   * contacts per district before any farmer uses the app.
   */
  referrals: [
    {
      id: "extension",
      title: "Agricultural extension officer",
      detail: "Your District Department of Agriculture",
      icon: "agriculture",
      phone: "",
      whatsapp: "",
    },
    {
      id: "vet",
      title: "Veterinary services",
      detail: "District veterinary office",
      icon: "pets",
      phone: "",
      whatsapp: "",
    },
    {
      id: "dealer",
      title: "Licensed agro-input dealer",
      detail: "For certified seed and inputs. Follow every product label.",
      icon: "storefront",
      phone: "",
      whatsapp: "",
    },
  ] as Referral[],

  privacy: {
    summary:
      "If you choose “Yes, remember”, we save your farm details and the advice you chose on this phone and on our secure server, so you don't have to repeat them and so we can improve the advice. We don't ask for your name or phone number. You can see, download or delete everything anytime in My farm. If you choose “Just this chat”, nothing is kept after you close the app.",
  },
} as const;

export const essentialOrder: EssentialKey[] = ["location", "land", "water", "budget", "goal"];
