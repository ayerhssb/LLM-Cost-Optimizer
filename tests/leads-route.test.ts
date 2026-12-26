import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { getSupabaseAdmin, sendEmail } = vi.hoisted(() => ({
  getSupabaseAdmin: vi.fn(),
  sendEmail: vi.fn(),
}));

vi.mock("@/lib/db/supabase", () => ({
  generatePublicId: vi.fn(() => "generated-id"),
  getSupabaseAdmin,
}));

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: { send: sendEmail },
  })),
}));

import { POST } from "@/app/api/leads/route";

const originalResendApiKey = process.env.RESEND_API_KEY;
const originalResendFromEmail = process.env.RESEND_FROM_EMAIL;

afterEach(() => {
  vi.clearAllMocks();
  if (originalResendApiKey === undefined) {
    delete process.env.RESEND_API_KEY;
  } else {
    process.env.RESEND_API_KEY = originalResendApiKey;
  }
  if (originalResendFromEmail === undefined) {
    delete process.env.RESEND_FROM_EMAIL;
  } else {
    process.env.RESEND_FROM_EMAIL = originalResendFromEmail;
  }
});

describe("POST /api/leads email retry", () => {
  it("resends using the saved report without inserting another lead", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.RESEND_FROM_EMAIL = "TokenTrim <onboarding@resend.dev>";
    sendEmail.mockResolvedValue({ data: { id: "email-id" }, error: null });

    const savedWorkload = {
      id: "test-1",
      name: "Test workload",
      provider: "openai",
      modelId: "gpt-6.3-astra",
      requestsPerMonth: 100_000,
      avgInputTokens: 2000,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "frontier",
      repeatedPrefixPct: 0,
      batchEligiblePct: 0,
    };
    const reportQuery = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({
        data: {
          id: "report-row-id",
          public_id: "saved-report",
          workload_data: [savedWorkload],
        },
        error: null,
      }),
    };
    const insertLead = vi.fn();
    const supabase = {
      from: vi.fn((table: string) =>
        table === "reports" ? reportQuery : { insert: insertLead }
      ),
    };
    getSupabaseAdmin.mockReturnValue(supabase);

    const response = await POST(
      new NextRequest("http://localhost/api/leads", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "leads-email-retry-test",
        },
        body: JSON.stringify({
          email: "corrected@example.com",
          publicId: "saved-report",
          retryEmail: true,
          workloads: [savedWorkload],
        }),
      })
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.publicId).toBe("saved-report");
    expect(body.emailSent).toBe(true);
    expect(reportQuery.eq).toHaveBeenCalledWith("public_id", "saved-report");
    expect(sendEmail).toHaveBeenCalledOnce();
    expect(sendEmail.mock.calls[0][0].to).toBe("corrected@example.com");
    expect(insertLead).not.toHaveBeenCalled();
  });
});
