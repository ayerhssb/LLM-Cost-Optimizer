import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  INTAKE_SYSTEM_PROMPT,
  parseAndValidateIntakeJson,
} from "@/lib/ai/intake-schema";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const RequestSchema = z.object({
  description: z
    .string()
    .trim()
    .min(10, "Please enter at least 10 characters describing your workload.")
    .max(2000, "Description must be 2,000 characters or fewer."),
});

const GroqCompletionSchema = z.object({
  choices: z.array(
    z.object({
      message: z.object({
        content: z.string().nullable(),
      }),
    })
  ),
});

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "openai/gpt-oss-20b";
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

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === "gsk_your-groq-api-key") {
    return NextResponse.json(
      {
        error:
          "AI extraction is not configured on this server (missing GROQ_API_KEY). You can still enter workloads manually below.",
        fallbackToManual: true,
      },
      { status: 503 }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        temperature: 0.1,
        max_completion_tokens: 1200,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: INTAKE_SYSTEM_PROMPT },
          { role: "user", content: parsedReq.data.description },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error("Groq extraction request failed", {
        status: response.status,
      });
      return NextResponse.json(
        {
          error:
            response.status === 429
              ? "Groq's free-tier request limit was reached. Please try again later or enter workloads manually."
              : "Groq extraction is temporarily unavailable. Please enter workloads manually.",
          fallbackToManual: true,
        },
        { status: response.status === 429 ? 429 : 502 }
      );
    }

    const completionResult = GroqCompletionSchema.safeParse(
      await response.json()
    );
    if (!completionResult.success) {
      console.error("Groq returned an invalid completion response");
      return NextResponse.json(
        {
          error:
            "Groq returned an invalid response. Please enter workloads manually.",
          fallbackToManual: true,
        },
        { status: 502 }
      );
    }

    const content = completionResult.data.choices[0]?.message.content;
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
    const isTimeout = err instanceof Error && err.name === "AbortError";
    if (!isTimeout) {
      console.error("Groq extraction request failed", err);
    }
    return NextResponse.json(
      {
        error: isTimeout
          ? "AI extraction timed out after 12 seconds. Please enter your workloads manually."
          : "Could not connect to Groq. Please enter workloads manually.",
        fallbackToManual: true,
      },
      { status: isTimeout ? 504 : 502 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
