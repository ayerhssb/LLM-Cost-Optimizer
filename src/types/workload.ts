import { z } from "zod";

export const PROVIDERS = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
] as const;

export type ProviderId = (typeof PROVIDERS)[number];

export const TASK_TYPES = [
  "chat",
  "classification",
  "summarization",
  "code_generation",
  "rag_qa",
  "agentic",
] as const;

export type TaskType = (typeof TASK_TYPES)[number];

export const QUALITY_REQUIREMENTS = [
  "frontier",
  "good_enough",
  "cheapest",
] as const;

export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number];

export const QUALITY_TIERS = ["frontier", "mid_tier", "small"] as const;
export type QualityTier = (typeof QUALITY_TIERS)[number];

export interface ModelPricing {
  inputPer1M: number | null;
  outputPer1M: number | null;
  cacheWritePer1M: number | null;
  cacheReadPer1M: number | null;
  minCacheTokens: number | null;
  batchDiscountPct: number | null; // e.g., 50 means 50% off
  batchAndCacheStack: boolean;
  longContextThresholdTokens?: number;
  longContextPricing?: {
    inputPer1M: number;
    outputPer1M: number;
    cacheWritePer1M: number | null;
    cacheReadPer1M: number | null;
    batchDiscountPct: number | null;
  };
  pricingVerified: boolean;
}

export interface ModelEntry {
  id: string;
  provider: ProviderId;
  displayName: string;
  recommendationEligible?: boolean;
  qualityTier: QualityTier;
  supportedTasks: TaskType[];
  capabilities: string[];
  pricing: ModelPricing;
  pricingSourceUrl: string;
  lastVerified: string;
  tierSourceUrl: string;
  tierRationale: string;
  tradeOffs: string;
}

export const WorkloadLineSchema = z.object({
  id: z.string().min(1),
  name: z.string().max(100).optional().default(""),
  provider: z.enum(PROVIDERS),
  modelId: z.string().min(1, "Select a model"),
  requestsPerMonth: z
    .number({ invalid_type_error: "Enter a valid number" })
    .min(0, "Must be 0 or greater")
    .max(1_000_000_000, "Volume exceeds maximum"),
  avgInputTokens: z
    .number({ invalid_type_error: "Enter a valid number" })
    .min(1, "Must be at least 1 token")
    .max(2_000_000, "Input tokens exceed maximum"),
  avgOutputTokens: z
    .number({ invalid_type_error: "Enter a valid number" })
    .min(0, "Must be 0 or greater")
    .max(500_000, "Output tokens exceed maximum"),
  taskType: z.enum(TASK_TYPES),
  qualityRequirement: z.enum(QUALITY_REQUIREMENTS),
  repeatedPrefixPct: z
    .number({ invalid_type_error: "Enter a valid percentage" })
    .min(0, "Must be between 0 and 100")
    .max(100, "Must be between 0 and 100"),
  batchEligiblePct: z
    .number({ invalid_type_error: "Enter a valid percentage" })
    .min(0, "Must be between 0 and 100")
    .max(100, "Must be between 0 and 100"),
  inferredFields: z.array(z.string()).optional(),
  needsReview: z.boolean().optional(),
});

export type WorkloadLine = z.infer<typeof WorkloadLineSchema>;

export interface LeverStep {
  lever:
    | "model_downgrade"
    | "prompt_caching"
    | "batch_pricing"
    | "intelligent_routing"
    | "committed_capacity";
  label: string;
  costBefore: number;
  savings: number;
  costAfter: number;
  applicable: boolean;
  explanation: string;
  isAssumedOffer?: boolean;
}

export interface ModelAlternative {
  modelId: string;
  displayName: string;
  provider: ProviderId;
  qualityTier: QualityTier;
  inputPer1M: number;
  outputPer1M: number;
  estimatedMonthlyCost: number;
  monthlySavings: number;
  tradeOffs: string;
  pricingSourceUrl: string;
  tierSourceUrl: string;
}

export interface WorkloadCalculationResult {
  workloadId: string;
  workloadName: string;
  currentProvider: ProviderId;
  currentModelId: string;
  currentModelName: string;
  pricingAvailable: boolean;
  pricingWarning?: string;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number; // After levers 1-4 (list-price optimizations)
  optimizedWithCommittedCost: number; // After lever 5 (Meterline 20% committed capacity)
  monthlySavings: number; // List-price savings (levers 1-4)
  monthlySavingsWithCommitted: number; // Total savings including lever 5
  annualSavings: number;
  annualSavingsWithCommitted: number;
  recommendedModelId: string;
  recommendedModelName: string;
  recommendedProvider: ProviderId;
  recommendationReason: string;
  levers: LeverStep[];
  topAlternatives: ModelAlternative[];
}

export interface CostReportResult {
  totalCurrentMonthlyCost: number;
  totalOptimizedMonthlyCost: number;
  totalOptimizedWithCommittedCost: number;
  totalMonthlySavings: number;
  totalMonthlySavingsWithCommitted: number;
  totalAnnualSavings: number;
  totalAnnualSavingsWithCommitted: number;
  leverTotals: {
    model_downgrade: number;
    prompt_caching: number;
    batch_pricing: number;
    intelligent_routing: number;
    committed_capacity: number;
  };
  workloads: WorkloadCalculationResult[];
  hasUnverifiedPricing: boolean;
  calculatedAt: string;
}

export interface PublicReportData {
  publicId: string;
  workloads: WorkloadLine[];
  calculationResults: CostReportResult;
  createdAt: string;
}
