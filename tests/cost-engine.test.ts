import { describe, expect, it } from "vitest";
import {
  calculateCostReport,
  calculateWorkloadCost,
} from "@/lib/engine/cost-engine";
import { WorkloadLine } from "@/types/workload";

function makeWorkload(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "test-1",
    name: "Test Workload",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 100_000,
    avgInputTokens: 2000,
    avgOutputTokens: 500,
    taskType: "chat",
    qualityRequirement: "frontier",
    repeatedPrefixPct: 0,
    batchEligiblePct: 0,
    ...overrides,
  };
}

describe("Cost Engine", () => {
  it("1. calculates current monthly cost accurately from published token prices", () => {
    // GPT-6.3 Astra: $8/1M input, $40/1M output
    // 100k req * 2000 in = 200M input tokens -> $1,600
    // 100k req * 500 out = 50M output tokens -> $2,000
    // Total = $3,600.00
    const res = calculateWorkloadCost(makeWorkload());
    expect(res.pricingAvailable).toBe(true);
    expect(res.currentMonthlyCost).toBeCloseTo(3600, 4);
  });

  it("2. calculates model downgrade savings when quality requirement allows cheaper tier", () => {
    const res = calculateWorkloadCost(
      makeWorkload({
        taskType: "classification",
        qualityRequirement: "cheapest",
      })
    );
    const downgrade = res.levers.find((l) => l.lever === "model_downgrade");
    expect(downgrade).toBeDefined();
    expect(downgrade!.applicable).toBe(true);
    expect(downgrade!.savings).toBeGreaterThan(900);
    expect(res.recommendedModelId).not.toBe("gpt-6.3-astra");
  });

  it("3. calculates prompt caching savings using provider cache pricing and min-token gate", () => {
    // Groq's GPT-OSS 120B is the cheapest eligible frontier model for this workload.
    const res = calculateWorkloadCost(
      makeWorkload({
        provider: "groq",
        modelId: "openai/gpt-oss-120b",
        taskType: "agentic",
        avgInputTokens: 4000,
        avgOutputTokens: 0,
        qualityRequirement: "frontier",
        repeatedPrefixPct: 50,
      })
    );
    const caching = res.levers.find((l) => l.lever === "prompt_caching");
    expect(caching).toBeDefined();
    expect(caching!.applicable).toBe(true);
    expect(caching!.savings).toBeGreaterThan(0);

    // Below 1024-token cache minimum on GPT-6 Luna -> 0 caching savings
    const belowMin = calculateWorkloadCost(
      makeWorkload({
        provider: "openai",
        modelId: "gpt-6-luna",
        taskType: "code_generation",
        avgInputTokens: 1000,
        avgOutputTokens: 0,
        qualityRequirement: "cheapest",
        repeatedPrefixPct: 50, // 500 tokens < 1024 minCacheTokens
      })
    );
    const cachingBelow = belowMin.levers.find(
      (l) => l.lever === "prompt_caching"
    );
    expect(cachingBelow!.applicable).toBe(false);
    expect(cachingBelow!.savings).toBe(0);
  });

  it("4. calculates batch pricing savings only on batch-eligible traffic", () => {
    // Groq GPT-OSS 120B is the cheapest eligible frontier model for chat.
    const res = calculateWorkloadCost(
      makeWorkload({
        provider: "openai",
        modelId: "gpt-6.3-astra",
        taskType: "chat",
        qualityRequirement: "frontier",
        batchEligiblePct: 40, // 40% of $101.50 with a 50% batch discount = $20.30
      })
    );
    const batch = res.levers.find((l) => l.lever === "batch_pricing");
    expect(batch).toBeDefined();
    expect(batch!.applicable).toBe(true);
    expect(batch!.savings).toBeCloseTo(20.3, 2);
  });

  it("5. calculates intelligent routing savings for good_enough workloads", () => {
    const res = calculateWorkloadCost(
      makeWorkload({
        provider: "anthropic",
        modelId: "claude-sonnet-5-6",
        qualityRequirement: "good_enough",
      })
    );
    const routing = res.levers.find((l) => l.lever === "intelligent_routing");
    expect(routing).toBeDefined();
    expect(routing!.applicable).toBe(true);
    expect(routing!.savings).toBeGreaterThan(0);
  });

  it("6. prevents double-counting across sequential optimization levers", () => {
    const res = calculateWorkloadCost(
      makeWorkload({
        taskType: "chat",
        qualityRequirement: "good_enough",
        repeatedPrefixPct: 80,
        batchEligiblePct: 50,
      })
    );

    const totalLeverSavings = res.levers.reduce((sum, l) => sum + l.savings, 0);
    // Total savings including committed capacity must equal current - optimizedWithCommitted
    expect(totalLeverSavings).toBeCloseTo(
      res.currentMonthlyCost - res.optimizedWithCommittedCost,
      4
    );
    // Optimized cost must never go negative
    expect(res.optimizedMonthlyCost).toBeGreaterThanOrEqual(0);
    expect(res.optimizedWithCommittedCost).toBeGreaterThanOrEqual(0);

    // Each lever's costBefore must equal previous lever's costAfter
    for (let i = 1; i < res.levers.length; i++) {
      expect(res.levers[i].costBefore).toBeCloseTo(
        res.levers[i - 1].costAfter,
        6
      );
    }
  });

  it("7. handles empty workload list gracefully", () => {
    const report = calculateCostReport([]);
    expect(report.totalCurrentMonthlyCost).toBe(0);
    expect(report.totalOptimizedMonthlyCost).toBe(0);
    expect(report.totalMonthlySavings).toBe(0);
    expect(report.workloads).toHaveLength(0);
  });

  it("8. aggregates multiple workloads accurately", () => {
    const w1 = makeWorkload({ id: "w1", requestsPerMonth: 100_000 });
    const w2 = makeWorkload({
      id: "w2",
      provider: "anthropic",
      modelId: "claude-fable-5-2",
      requestsPerMonth: 10_000,
    });
    const report = calculateCostReport([w1, w2]);
    expect(report.workloads).toHaveLength(2);
    expect(report.totalCurrentMonthlyCost).toBeCloseTo(
      report.workloads[0].currentMonthlyCost +
        report.workloads[1].currentMonthlyCost,
      4
    );
  });

  it("9. handles zero requests without NaN or division errors", () => {
    const res = calculateWorkloadCost(
      makeWorkload({
        requestsPerMonth: 0,
        repeatedPrefixPct: 50,
        batchEligiblePct: 50,
        qualityRequirement: "good_enough",
      })
    );
    expect(res.currentMonthlyCost).toBe(0);
    expect(res.optimizedMonthlyCost).toBe(0);
    expect(res.monthlySavings).toBe(0);
    expect(Number.isNaN(res.monthlySavings)).toBe(false);
  });

  it("10. marks unsupported or unknown model as pricing unavailable without fabricating savings", () => {
    const res = calculateWorkloadCost(
      makeWorkload({ modelId: "non-existent-model-xyz" })
    );
    expect(res.pricingAvailable).toBe(false);
    expect(res.pricingWarning).toBeTruthy();
    expect(res.currentMonthlyCost).toBe(0);
    expect(res.monthlySavings).toBe(0);
  });

  it("11. applies Groq batch and cache discounts to disjoint traffic", () => {
    const res = calculateWorkloadCost(
      makeWorkload({
        provider: "groq",
        modelId: "openai/gpt-oss-120b",
        avgOutputTokens: 500,
        qualityRequirement: "frontier",
        repeatedPrefixPct: 100,
        batchEligiblePct: 50,
      })
    );
    const caching = res.levers.find((lever) => lever.lever === "prompt_caching");
    const batch = res.levers.find((lever) => lever.lever === "batch_pricing");

    expect(caching!.savings).toBeCloseTo(14.4, 4);
    expect(batch!.savings).toBeCloseTo(25.375, 4);
    expect(caching!.savings + batch!.savings).toBeLessThan(
      res.currentMonthlyCost
    );
  });

  it("12. applies OpenAI long-context prices above 272K input tokens", () => {
    const workload = makeWorkload({
      requestsPerMonth: 100,
      avgInputTokens: 280_000,
      avgOutputTokens: 500,
      qualityRequirement: "frontier",
    });
    const report = calculateWorkloadCost(workload);

    expect(report.currentMonthlyCost).toBeCloseTo(451, 4);
  });

  it("13. excludes preview models from stable model recommendations", () => {
    const report = calculateWorkloadCost(
      makeWorkload({
        qualityRequirement: "good_enough",
        requestsPerMonth: 10,
        avgInputTokens: 100,
        avgOutputTokens: 100,
      })
    );

    expect(
      report.topAlternatives.some(
        (alternative) => alternative.modelId === "qwen/qwen3.8-27b"
      )
    ).toBe(false);
  });

});
