import { describe, expect, it } from "vitest";
import { sanitizePublicReport } from "@/lib/db/supabase";
import { calculateCostReport } from "@/lib/engine/cost-engine";
import { WorkloadLine } from "@/types/workload";

describe("Public Report Privacy", () => {
  it("14. strips email, company_name, role, and internal id from public reports", () => {
    const workloads: WorkloadLine[] = [
      {
        id: "w1",
        name: "Support",
        provider: "openai",
        modelId: "gpt-6.3-astra",
        requestsPerMonth: 10_000,
        avgInputTokens: 1000,
        avgOutputTokens: 200,
        taskType: "chat",
        qualityRequirement: "good_enough",
        repeatedPrefixPct: 20,
        batchEligiblePct: 0,
      },
    ];

    const sanitized = sanitizePublicReport({
      id: "internal-uuid-123",
      public_id: "abc12345",
      workload_data: workloads,
      calculation_results: calculateCostReport(workloads),
      created_at: "2026-12-23T00:00:00Z",
      email: "founder@secret-startup.com",
      company_name: "Secret Startup Inc",
      role: "CTO",
    });

    expect(sanitized.publicId).toBe("abc12345");
    expect("email" in sanitized).toBe(false);
    expect("company_name" in sanitized).toBe(false);
    expect("role" in sanitized).toBe(false);
    expect("id" in sanitized).toBe(false);
    expect(sanitized.workloads).toHaveLength(1);
    expect(sanitized.calculationResults.totalCurrentMonthlyCost).toBeGreaterThan(0);
  });
});
