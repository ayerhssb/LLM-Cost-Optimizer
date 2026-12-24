import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import {
  INTAKE_SYSTEM_PROMPT,
  parseAndValidateIntakeJson,
} from "@/lib/ai/intake-schema";
import {
  canSpendAiBudget,
  checkRateLimit,
  getClientIp,
  recordAiTokenSpend,
} from "@/lib/security/rate-limit";

const RequestSchema = z.object({
  description: z
    .string()
    .trim()
    .min(10, "Please enter at least 10 characters describing your workload.")
    .max(2000, "Description must be 2,000 characters or fewer."),
});

const AI_TIMEOUT_MS = 12_000;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rate = checkRateLimit(`ai-intake:${ip}`, 15, 15 * 60 * 1000);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded. Please try again in ${rate.retryAfterSeconds}s or enter your workloads manually.`,
        fallbackToManual: true,
      },
      { status: 429 }
    );
  }

  const budget = canSpendAiBudget();
  if (!budget.allowed) {
    return NextResponse.json(
      {
        error:
          "Daily AI extraction budget cap reached ($5.00/day). Please use the manual workload form below.",
        fallbackToManual: true,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body.", fallbackToManual: true },
      { status: 400 }
    );
  }

  const parsedReq = RequestSchema.safeParse(body);
  if (!parsedReq.success) {
    return NextResponse.json(
      {
        error: parsedReq.error.issues[0]?.message || "Invalid input.",
        fallbackToManual: false,
      },
      { status: 400 }
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === "sk-your-openai-api-key") {
    return NextResponse.json(
      {
        error:
          "AI extraction is not configured on this server (missing OPENAI_API_KEY). You can still enter workloads manually below.",
        fallbackToManual: true,
      },
      { status: 503 }
    );
  }

  const openai = new OpenAI({ apiKey });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const completion = await openai.chat.completions.create(
      {
        model: "gpt-4o-mini",
        temperature: 0.1,
        max_tokens: 1200,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: INTAKE_SYSTEM_PROMPT },
          { role: "user", content: parsedReq.data.description },
        ],
      },
      { signal: controller.signal }
    );

    clearTimeout(timeout);

    if (completion.usage) {
      recordAiTokenSpend(
        completion.usage.prompt_tokens ?? 0,
        completion.usage.completion_tokens ?? 0
      );
    }

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        {
          error:
            "AI returned an empty response. Please review or enter workloads manually.",
          fallbackToManual: true,
        },
        { status: 422 }
      );
    }

    const validated = parseAndValidateIntakeJson(content);
    if (!validated.success) {
      return NextResponse.json(
        {
          error:
            "AI output could not be validated against the workload schema. Falling back to manual entry.",
          fallbackToManual: true,
        },
        { status: 422 }
      );
    }

    return NextResponse.json(validated.data, { status: 200 });
  } catch (err) {
    clearTimeout(timeout);
    const isTimeout = err instanceof Error && err.name === "AbortError";
    return NextResponse.json(
      {
        error: isTimeout
          ? "AI extraction timed out after 12 seconds. Please enter your workloads manually."
          : "AI extraction failed. Please enter your workloads manually.",
        fallbackToManual: true,
      },
      { status: isTimeout ? 504 : 502 }
    );
  }
}
