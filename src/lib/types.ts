export type ZoneId = "northern_savanna" | "transition" | "forest" | "coastal_savanna";
export type LandBand = "lt1" | "1to5" | "gt5";
export type Water = "rain" | "river" | "well" | "irrigation";
export type Budget = "very_little" | "small" | "medium" | "large";
export type Goal = "food" | "cash" | "both";
export type Provenance = "given" | "default";
export type EssentialKey = "location" | "land" | "water" | "budget" | "goal";

export interface FarmProfile {
  locationText: string;
  zone: ZoneId;
  land: LandBand;
  water: Water;
  budget: Budget;
  goal: Goal;
  currentCrops: string;
  provenance: Record<EssentialKey, Provenance>;
}

export type EnterpriseType =
  | "field_crop"
  | "vegetable"
  | "tree_crop"
  | "livestock"
  | "value_added";

export type Level = "low" | "medium" | "high";
export type Labour = "low" | "medium" | "high" | "daily";

/** One option the assistant may recommend. Spec Section 3, "The enterprise catalogue". */
export interface Enterprise {
  id: string;
  name: string;
  type: EnterpriseType;
  /** Name of a Material Symbol, or "svg:<name>" for a hand-drawn icon in CropIcon. */
  icon: string;
  zones: ZoneId[];
  waterNeed: Level;
  rainfedOk: boolean;
  minLandAcres: number;
  /** Index into config.budgetBands: 0 = very little ... 3 = large */
  costBand: 0 | 1 | 2 | 3;
  costNote: string;
  labour: Labour;
  monthsToIncome: [number, number];
  /** 1 = very low risk ... 5 = very high risk */
  risk: 1 | 2 | 3 | 4 | 5;
  watchOut: string;
  /** 1 = hard to sell ... 5 = sells very easily */
  market: 1 | 2 | 3 | 4 | 5;
  marketNote: string;
  skill: "beginner" | "some" | "experienced";
  detailNote: string;
  firstSteps: string[];
  /** Permanent or costly commitments: always nudge to an expert (spec Section 5). */
  highStakes?: boolean;
  source: string;
  reviewedBy: string | null;
  reviewedOn: string | null;
}

export type Confidence = "High" | "Medium" | "Low";

export interface FactorScores {
  fit: number;
  affordability: number;
  market: number;
  time: number;
  risk: number;
  labour: number;
}

export interface Recommendation {
  enterprise: Enterprise;
  score: number;
  factors: FactorScores;
  confidence: Confidence;
  whyItFits: string;
  lessSureBecause: string[];
  expertNudge: string | null;
}

export interface RecommendResult {
  recommendations: Recommendation[];
  /** Set when nothing passed the filters: the main reason, in plain words. */
  noOptionsReason: string | null;
  filteredOut: { id: string; reason: string }[];
}
