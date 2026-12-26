import { MODEL_CATALOG, getModelById } from "@/lib/models/catalog";
import {
  CostReportResult,
  LeverStep,
  ModelAlternative,
  ModelEntry,
  ModelPricing,
  QualityRequirement,
  QualityTier,
  WorkloadCalculationResult,
  WorkloadLine,
} from "@/types/workload";

const CACHE_HIT_RATE = 0.9;
const CACHE_WRITE_RATE = 0.1;
const METERLINE_COMMITTED_DISCOUNT = 0.2; // Assignment assumption: 20% off remaining eligible spend

const ALLOWED_TIERS_BY_REQUIREMENT: Record<QualityRequirement, QualityTier[]> =
  {
    frontier: ["frontier"],
    good_enough: ["frontier", "mid_tier"],
    cheapest: ["frontier", "mid_tier", "small"],
  };

const ROUTING_SHARE_BY_REQUIREMENT: Record<QualityRequirement, number> = {
  frontier: 0,
  good_enough: 0.35, // 35% of routine requests routed to a small model
  cheapest: 0.5, // 50% of requests routed if active model is mid-tier/frontier
};

function getPricingForInput(
  model: ModelEntry,
  avgInputTokens: number
): ModelPricing {
  const { pricing } = model;
  if (
    pricing.longContextPricing &&
    pricing.longContextThresholdTokens !== undefined &&
    avgInputTokens > pricing.longContextThresholdTokens
  ) {
    return { ...pricing, ...pricing.longContextPricing };
  }
  return pricing;
}

export function computeBaseMonthlyCost(
  model: ModelEntry,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number | null {
  const pricing = getPricingForInput(model, avgInputTokens);
  if (
    !pricing.pricingVerified ||
    pricing.inputPer1M === null ||
    pricing.outputPer1M === null
  ) {
    return null;
  }
  const inputCost =
    (requestsPerMonth * avgInputTokens * pricing.inputPer1M) / 1_000_000;
  const outputCost =
    (requestsPerMonth * avgOutputTokens * pricing.outputPer1M) / 1_000_000;
  return inputCost + outputCost;
}

function getEligibleModels(workload: WorkloadLine): Array<{
  model: ModelEntry;
  cost: number;
}> {
  const allowedTiers = ALLOWED_TIERS_BY_REQUIREMENT[workload.qualityRequirement];

  return MODEL_CATALOG.filter(
    (m) =>
      m.recommendationEligible !== false &&
      m.pricing.pricingVerified &&
      m.supportedTasks.includes(workload.taskType) &&
      allowedTiers.includes(m.qualityTier)
  )
    .map((model) => {
      const cost = computeBaseMonthlyCost(
        model,
        workload.requestsPerMonth,
        workload.avgInputTokens,
        workload.avgOutputTokens
      );
      return cost !== null ? { model, cost } : null;
    })
    .filter((item): item is { model: ModelEntry; cost: number } => item !== null)
    .sort((a, b) => a.cost - b.cost);
}

function getCheapestSmallModelForTask(
  workload: WorkloadLine
): { model: ModelEntry; cost: number } | null {
  const smallModels = MODEL_CATALOG.filter(
    (m) =>
      m.recommendationEligible !== false &&
      m.pricing.pricingVerified &&
      m.qualityTier === "small" &&
      m.supportedTasks.includes(workload.taskType)
  )
    .map((model) => {
      const cost = computeBaseMonthlyCost(
        model,
        workload.requestsPerMonth,
        workload.avgInputTokens,
        workload.avgOutputTokens
      );
      return cost !== null ? { model, cost } : null;
    })
    .filter((item): item is { model: ModelEntry; cost: number } => item !== null)
    .sort((a, b) => a.cost - b.cost);

  return smallModels[0] ?? null;
}

export function calculateWorkloadCost(
  workload: WorkloadLine
): WorkloadCalculationResult {
  const currentModel = getModelById(workload.modelId);
  const label =
    workload.name.trim() ||
    `${currentModel?.displayName ?? workload.modelId} (${workload.taskType})`;

  const currentCost = currentModel
    ? computeBaseMonthlyCost(
        currentModel,
        workload.requestsPerMonth,
        workload.avgInputTokens,
        workload.avgOutputTokens
      )
    : null;

  if (!currentModel || currentCost === null) {
    return {
      workloadId: workload.id,
      workloadName: label,
      currentProvider: workload.provider,
      currentModelId: workload.modelId,
      currentModelName: currentModel?.displayName ?? workload.modelId,
      pricingAvailable: false,
      pricingWarning: currentModel
        ? `Pricing for ${currentModel.displayName} is unverified and excluded from authoritative calculations.`
        : `Model "${workload.modelId}" was not found in the verified pricing catalog.`,
      currentMonthlyCost: 0,
      optimizedMonthlyCost: 0,
      optimizedWithCommittedCost: 0,
      monthlySavings: 0,
      monthlySavingsWithCommitted: 0,
      annualSavings: 0,
      annualSavingsWithCommitted: 0,
      recommendedModelId: workload.modelId,
      recommendedModelName: currentModel?.displayName ?? workload.modelId,
      recommendedProvider: workload.provider,
      recommendationReason:
        "Verified pricing is unavailable for this model; no savings calculated.",
      levers: [],
      topAlternatives: [],
    };
  }

  const eligible = getEligibleModels(workload);
  const cheapestEligible = eligible[0];

  // Lever 1: Model Downgrade
  let activeModel = currentModel;
  let costAfterDowngrade = currentCost;
  let downgradeSavings = 0;
  let downgradeExplanation = `Keeping ${currentModel.displayName} — it is already the most cost-effective eligible model for your quality requirement.`;

  if (cheapestEligible && cheapestEligible.cost < currentCost - 0.0001) {
    activeModel = cheapestEligible.model;
    costAfterDowngrade = cheapestEligible.cost;
    downgradeSavings = currentCost - costAfterDowngrade;
    downgradeExplanation = `Switch from ${currentModel.displayName} to ${activeModel.displayName} (${activeModel.qualityTier.replace("_", "-")} tier for ${workload.taskType}). ${activeModel.tierRationale}`;
  }

  const lever1: LeverStep = {
    lever: "model_downgrade",
    label: "Model Downgrade",
    costBefore: currentCost,
    savings: downgradeSavings,
    costAfter: costAfterDowngrade,
    applicable: downgradeSavings > 0,
    explanation: downgradeExplanation,
  };

  // Lever 2: Prompt Caching (applied on activeModel and costAfterDowngrade)
  let cachingSavings = 0;
  let cachingApplicable = false;
  let cachingExplanation = "No repeated input prefix specified.";
  const activePricing = getPricingForInput(activeModel, workload.avgInputTokens);

  if (workload.repeatedPrefixPct > 0 && workload.requestsPerMonth > 0) {
    const prefixTokensPerReq =
      workload.avgInputTokens * (workload.repeatedPrefixPct / 100);
    const minTokens = activeModel.pricing.minCacheTokens ?? 0;

    if (
      activePricing.cacheReadPer1M === null ||
      activePricing.inputPer1M === null
    ) {
      cachingExplanation = `${activeModel.displayName} does not publish prompt caching discounts.`;
    } else if (prefixTokensPerReq < minTokens) {
      cachingExplanation = `Repeated prefix (~${Math.round(prefixTokensPerReq)} tokens) is below ${activeModel.displayName}'s ${minTokens.toLocaleString()}-token caching minimum.`;
    } else {
      const totalPrefixTokens =
        workload.requestsPerMonth * prefixTokensPerReq;
      const standardPrefixCost =
        (totalPrefixTokens * activePricing.inputPer1M) / 1_000_000;
      const writePrice =
        activePricing.cacheWritePer1M ?? activePricing.inputPer1M;
      const readPrice = activePricing.cacheReadPer1M;
      const cachedPrefixCost =
        (totalPrefixTokens * CACHE_WRITE_RATE * writePrice +
          totalPrefixTokens * CACHE_HIT_RATE * readPrice) /
        1_000_000;

      cachingSavings = Math.max(0, standardPrefixCost - cachedPrefixCost);
      if (!activePricing.batchAndCacheStack) {
        cachingSavings *= 1 - workload.batchEligiblePct / 100;
      }
      cachingApplicable = cachingSavings > 0;
      cachingExplanation = cachingApplicable
        ? `Assumes 90% cache hit / 10% write rate on ${workload.repeatedPrefixPct}% repeated prefix (${Math.round(prefixTokensPerReq)} tokens/req) using ${activeModel.displayName} cache pricing${activePricing.batchAndCacheStack ? "." : `; caching is applied only to the ${100 - workload.batchEligiblePct}% non-batch traffic because discounts do not stack.`}`
        : "Cache read pricing does not yield net savings at this prefix ratio.";
    }
  }

  const costAfterCaching = Math.max(0, costAfterDowngrade - cachingSavings);
  const lever2: LeverStep = {
    lever: "prompt_caching",
    label: "Prompt Caching",
    costBefore: costAfterDowngrade,
    savings: cachingSavings,
    costAfter: costAfterCaching,
    applicable: cachingApplicable,
    explanation: cachingExplanation,
  };

  // Lever 3: Batch Pricing (applied on remaining costAfterCaching)
  let batchSavings = 0;
  let batchApplicable = false;
  let batchExplanation = "No batch-eligible traffic specified.";

  if (workload.batchEligiblePct > 0 && costAfterCaching > 0) {
    const batchDiscount = activePricing.batchDiscountPct;
    if (batchDiscount === null || batchDiscount <= 0) {
      batchExplanation = `${activeModel.displayName} does not offer a batch API discount.`;
    } else {
      batchSavings =
        (activePricing.batchAndCacheStack
          ? costAfterCaching
          : costAfterDowngrade) *
        (workload.batchEligiblePct / 100) *
        (batchDiscount / 100);
      batchApplicable = batchSavings > 0;
      batchExplanation = activePricing.batchAndCacheStack
        ? `${batchDiscount}% batch API discount applied to ${workload.batchEligiblePct}% of remaining spend.`
        : `${batchDiscount}% batch API discount applied to ${workload.batchEligiblePct}% of pre-caching spend; batch and cache discounts are modeled as disjoint traffic and do not stack.`;
    }
  }

  const costAfterBatch = Math.max(0, costAfterCaching - batchSavings);
  const lever3: LeverStep = {
    lever: "batch_pricing",
    label: "Batch Processing",
    costBefore: costAfterCaching,
    savings: batchSavings,
    costAfter: costAfterBatch,
    applicable: batchApplicable,
    explanation: batchExplanation,
  };

  // Lever 4: Intelligent Routing (applied on remaining costAfterBatch)
  let routingSavings = 0;
  let routingApplicable = false;
  let routingExplanation =
    "Frontier-only quality requirement; 0% of traffic routed to smaller models.";

  const routeShare = ROUTING_SHARE_BY_REQUIREMENT[workload.qualityRequirement];
  if (routeShare > 0 && costAfterBatch > 0) {
    if (activeModel.qualityTier === "small") {
      routingExplanation = `${activeModel.displayName} is already a small-tier model; no further routing downgrade needed.`;
    } else {
      const smallTarget = getCheapestSmallModelForTask(workload);
      if (smallTarget && smallTarget.cost < costAfterDowngrade) {
        const remainingRatio =
          costAfterDowngrade > 0 ? costAfterBatch / costAfterDowngrade : 0;
        const scaledTargetCost = smallTarget.cost * remainingRatio;
        routingSavings = Math.max(
          0,
          (costAfterBatch - scaledTargetCost) * routeShare
        );
        routingApplicable = routingSavings > 0;
        routingExplanation = `Assumes ${Math.round(routeShare * 100)}% of easy requests route to ${smallTarget.model.displayName} while ${Math.round((1 - routeShare) * 100)}% stay on ${activeModel.displayName}.`;
      } else {
        routingExplanation =
          "No cheaper small-tier model available for this task type.";
      }
    }
  }

  const costAfterRouting = Math.max(0, costAfterBatch - routingSavings);
  const lever4: LeverStep = {
    lever: "intelligent_routing",
    label: "Intelligent Routing",
    costBefore: costAfterBatch,
    savings: routingSavings,
    costAfter: costAfterRouting,
    applicable: routingApplicable,
    explanation: routingExplanation,
  };

  // Lever 5: Meterline Committed Capacity (flat 20% off remaining eligible spend)
  const committedSavings = costAfterRouting * METERLINE_COMMITTED_DISCOUNT;
  const costAfterCommitted = Math.max(0, costAfterRouting - committedSavings);

  const lever5: LeverStep = {
    lever: "committed_capacity",
    label: "Meterline Committed Capacity",
    costBefore: costAfterRouting,
    savings: committedSavings,
    costAfter: costAfterCommitted,
    applicable: committedSavings > 0,
    isAssumedOffer: true,
    explanation:
      "Assignment assumption: flat 20% discount on remaining eligible list-price spend (not an independently verified commercial offer).",
  };

  const topAlternatives: ModelAlternative[] = eligible
    .slice(0, 3)
    .map(({ model, cost }) => ({
      modelId: model.id,
      displayName: model.displayName,
      provider: model.provider,
      qualityTier: model.qualityTier,
      inputPer1M:
        getPricingForInput(model, workload.avgInputTokens).inputPer1M ?? 0,
      outputPer1M:
        getPricingForInput(model, workload.avgInputTokens).outputPer1M ?? 0,
      estimatedMonthlyCost: cost,
      monthlySavings: Math.max(0, currentCost - cost),
      tradeOffs: model.tradeOffs,
      pricingSourceUrl: model.pricingSourceUrl,
      tierSourceUrl: model.tierSourceUrl,
    }));

  const monthlySavings = Math.max(0, currentCost - costAfterRouting);
  const monthlySavingsWithCommitted = Math.max(
    0,
    currentCost - costAfterCommitted
  );

  return {
    workloadId: workload.id,
    workloadName: label,
    currentProvider: workload.provider,
    currentModelId: currentModel.id,
    currentModelName: currentModel.displayName,
    pricingAvailable: true,
    currentMonthlyCost: currentCost,
    optimizedMonthlyCost: costAfterRouting,
    optimizedWithCommittedCost: costAfterCommitted,
    monthlySavings,
    monthlySavingsWithCommitted,
    annualSavings: monthlySavings * 12,
    annualSavingsWithCommitted: monthlySavingsWithCommitted * 12,
    recommendedModelId: activeModel.id,
    recommendedModelName: activeModel.displayName,
    recommendedProvider: activeModel.provider,
    recommendationReason: downgradeExplanation,
    levers: [lever1, lever2, lever3, lever4, lever5],
    topAlternatives,
  };
}

export function calculateCostReport(
  workloads: WorkloadLine[]
): CostReportResult {
  const results = workloads.map(calculateWorkloadCost);

  const totalCurrentMonthlyCost = results.reduce(
    (sum, r) => sum + r.currentMonthlyCost,
    0
  );
  const totalOptimizedMonthlyCost = results.reduce(
    (sum, r) => sum + r.optimizedMonthlyCost,
    0
  );
  const totalOptimizedWithCommittedCost = results.reduce(
    (sum, r) => sum + r.optimizedWithCommittedCost,
    0
  );

  const leverTotals = {
    model_downgrade: 0,
    prompt_caching: 0,
    batch_pricing: 0,
    intelligent_routing: 0,
    committed_capacity: 0,
  };

  for (const res of results) {
    for (const step of res.levers) {
      leverTotals[step.lever] += step.savings;
    }
  }

  const totalMonthlySavings = Math.max(
    0,
    totalCurrentMonthlyCost - totalOptimizedMonthlyCost
  );
  const totalMonthlySavingsWithCommitted = Math.max(
    0,
    totalCurrentMonthlyCost - totalOptimizedWithCommittedCost
  );

  return {
    totalCurrentMonthlyCost,
    totalOptimizedMonthlyCost,
    totalOptimizedWithCommittedCost,
    totalMonthlySavings,
    totalMonthlySavingsWithCommitted,
    totalAnnualSavings: totalMonthlySavings * 12,
    totalAnnualSavingsWithCommitted: totalMonthlySavingsWithCommitted * 12,
    leverTotals,
    workloads: results,
    hasUnverifiedPricing: results.some((r) => !r.pricingAvailable),
    calculatedAt: new Date().toISOString(),
  };
}
