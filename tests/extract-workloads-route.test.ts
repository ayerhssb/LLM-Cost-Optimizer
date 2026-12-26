import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/extract-workloads/route";

const originalGroqApiKey = process.env.GROQ_API_KEY;

function makeRequest(ip: string) {
  return new NextRequest("http://localhost/api/extract-workloads", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify({
      description:
        "We use GPT-6 Luna for chat with 1000 requests, 500 input and 100 output tokens.",
    }),
  });
}

afterEach(() => {
  if (originalGroqApiKey === undefined) {
    delete process.env.GROQ_API_KEY;
  } else {
    process.env.GROQ_API_KEY = originalGroqApiKey;
  }
  vi.unstubAllGlobals();
});

describe("POST /api/extract-workloads", () => {
  it("uses Groq with the configured server-side key and free-tier model", async () => {
    process.env.GROQ_API_KEY = "gsk_test_key";
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  workloads: [
                    {
                      name: "Chat",
                      provider: "openai",
                      modelId: "gpt-6-luna",
                      requestsPerMonth: 1000,
                      avgInputTokens: 500,
                      avgOutputTokens: 100,
                      taskType: "chat",
                      qualityRequirement: "good_enough",
                      repeatedPrefixPct: 0,
                      batchEligiblePct: 0,
                      inferredFields: [],
                      missingFields: [],
                    },
                  ],
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest("test-groq-success"));
    const body = await response.json();
    const [, options] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ];

    expect(response.status).toBe(200);
    expect(body.workloads[0].modelId).toBe("gpt-6-luna");
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://api.groq.com/openai/v1/chat/completions"
    );
    expect(options.headers).toMatchObject({
      Authorization: "Bearer gsk_test_key",
    });
    expect(JSON.parse(String(options.body)).model).toBe("openai/gpt-oss-20b");
  });

  it("returns manual-entry fallback when no Groq key is configured", async () => {
    delete process.env.GROQ_API_KEY;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest("test-groq-missing-key"));
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.fallbackToManual).toBe(true);
    expect(body.error).toContain("GROQ_API_KEY");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
