import { describe, expect, it } from "vitest";
import { parseAndValidateIntakeJson } from "@/lib/ai/intake-schema";
import { WorkloadLineSchema } from "@/types/workload";

describe("AI Intake & Workload Validation", () => {
  it("11. validates well-formed LLM extraction JSON with nullable missing fields", () => {
    const raw = JSON.stringify({
      workloads: [
        {
          name: "Support Bot",
          provider: "openai",
          modelId: "gpt-6.3-astra",
          requestsPerMonth: 50000,
          avgInputTokens: 2000,
          avgOutputTokens: 500,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixPct: 60,
          batchEligiblePct: null,
          inferredFields: ["repeatedPrefixPct"],
          missingFields: ["batchEligiblePct"],
        },
      ],
    });

    const result = parseAndValidateIntakeJson(raw);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.workloads).toHaveLength(1);
      expect(result.data.workloads[0].requestsPerMonth).toBe(50000);
      expect(result.data.workloads[0].batchEligiblePct).toBeNull();
    }
  });

  it("12. rejects malformed JSON and out-of-schema LLM output for manual fallback", () => {
    const malformed = "{ not valid json";
    const res1 = parseAndValidateIntakeJson(malformed);
    expect(res1.success).toBe(false);

    const invalidSchema = JSON.stringify({
      workloads: [
        {
          provider: "unknown-provider",
          requestsPerMonth: -500,
        },
      ],
    });
    const res2 = parseAndValidateIntakeJson(invalidSchema);
    expect(res2.success).toBe(false);
  });

  it("13. rejects invalid manual workload inputs via Zod", () => {
    const invalid = WorkloadLineSchema.safeParse({
      id: "w1",
      name: "Bad",
      provider: "openai",
      modelId: "gpt-6.3-astra",
      requestsPerMonth: -10,
      avgInputTokens: 0,
      avgOutputTokens: 100,
      taskType: "chat",
      qualityRequirement: "frontier",
      repeatedPrefixPct: 150,
      batchEligiblePct: 0,
    });
    expect(invalid.success).toBe(false);
  });
});
