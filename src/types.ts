export type Language = 'en' | 'tw';

export type ConsentMode = 'remember' | 'session';

export type ScreenId =
  | 'welcome'
  | 'chat'
  | 'results'
  | 'detail'
  | 'checkin'
  | 'my-farm';

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface FarmProfile {
  location: string;
  landSize: string;
  waterSource: string;
  budget: string;
  goal: string;
  currentCrops: string;
}

export interface CropOption {
  id: 'maize' | 'tomatoes' | 'poultry' | 'groundnuts' | 'cassava' | 'cowpeas';
  name: Record<Language, string>;
  confidence: ConfidenceLevel;
  whyFitsShort: Record<Language, string>;
  whyFitsLong: Record<Language, string>;
  detailedNote: Record<Language, string>;
  watchOutFor: Record<Language, string>;
  costLabel: Record<Language, string>;
  costAmount: string;
  costNumeric: number;
  firstIncome: Record<Language, string>;
  workLevel: Record<Language, string>;
  firstSteps: Record<Language, [string, string, string]>;
  lessSureBecause: Record<Language, string>;
  extensionNote: Record<Language, string>;
}

export interface RankedCrop extends CropOption {
  computedConfidence: ConfidenceLevel;
  tailoredReason: string;
}

export interface ChatMessage {
  id: string;
  sender: 'assistant' | 'farmer';
  text: string;
  stepIndex?: number;
}

export interface CheckInRecord {
  progress: 'planted' | 'not_started' | 'changed' | null;
  useful: 'yes' | 'somewhat' | 'no' | null;
  notes: Array<{
    id: string;
    sender: 'farmer' | 'assistant';
    text: string;
    timestamp: string;
  }>;
  updatedAt: string;
}

export interface PastRecommendation {
  cropId: CropOption['id'];
  confidence: ConfidenceLevel;
  dateLabel: Record<Language, string>;
}

export interface AgrohelpState {
  language: Language;
  consent: ConsentMode;
  profile: FarmProfile;
  chatStep: number; // 1..5, or 6 when complete
  chatMessages: ChatMessage[];
  savedCropIds: CropOption['id'][];
  checkedSteps: Record<string, boolean[]>;
  checkIns: Record<string, CheckInRecord>;
  pastRecommendations: PastRecommendation[];
  activeCropId: CropOption['id'];
  resultsViewMode: 'simple' | 'detailed';
}
