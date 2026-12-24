import { z } from "zod";
import {
  PROVIDERS,
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
} from "@/types/workload";
import { getModelById, getModelsByProvider } from "@/lib/models/catalog";

export const ExtractedWorkloadSchema = z.object({
  name: z.string().max(100).default("Workload"),
  provider: z.enum(PROVIDERS).nullable(),
  modelId: z.string().nullable(),
  requestsPerMonth: z.number().min(0).max(1_000_000_000).nullable(),
  avgInputTokens: z.number().min(1).max(2_000_000).nullable(),
  avgOutputTokens: z.number().min(0).max(500_000).nullable(),
  taskType: z.enum(TASK_TYPES).nullable(),
  qualityRequirement: z.enum(QUALITY_REQUIREMENTS).nullable(),
  repeatedPrefixPct: z.number().min(0).max(100).nullable(),
  batchEligiblePct: z.number().min(0).max(100).nullable(),
  inferredFields: z.array(z.string()).default([]),
  missingFields: z.array(z.string()).default([]),
});

export const IntakeExtractionResponseSchema = z.object({
  workloads: z.array(ExtractedWorkloadSchema).min(1).max(10),
});

export type ExtractedWorkload = z.infer<typeof ExtractedWorkloadSchema>;
export type IntakeExtractionResponse = z.infer<
  typeof IntakeExtractionResponseSchema
>;

export const INTAKE_SYSTEM_PROMPT = `You are a structured workload extractor for an LLM API cost calculator.
Your ONLY job is to extract structured workload parameters from a user's plain-English description.

Return a single JSON object with a "workloads" array (1 to 10 items). Each item must have:
- "name": short descriptive label (e.g., "Support Bot", "Nightly Ticket Tagging")
- "provider": one of ["openai", "anthropic", "google", "mistral", "deepseek", "groq"] or null if unspecified
- "modelId": exact model ID if mentioned or clearly implied (e.g. "gpt-4o", "gpt-4o-mini", "o3-mini", "claude-3-7-sonnet-20250219", "claude-3-opus-20240229", "claude-3-5-haiku-20241022", "gemini-2.5-pro", "gemini-2.0-flash", "gemini-2.0-flash-lite", "mistral-large-latest", "mistral-small-latest", "ministral-3b-latest", "deepseek-reasoner", "deepseek-chat", "llama-3.3-70b-versatile", "qwen-qwq-32b", "llama-3.1-8b-instant"), or null if unclear
- "requestsPerMonth": integer or null. NEVER invent a number if not stated or directly implied (e.g. "daily" = *30)
- "avgInputTokens": integer or null. NEVER invent token counts if the user did not mention prompt/token/word length
- "avgOutputTokens": integer or null. NEVER invent output token counts if not mentioned
- "taskType": one of ["chat", "classification", "summarization", "code_generation", "rag_qa", "agentic"] or null
- "qualityRequirement": one of ["frontier", "good_enough", "cheapest"] or null
- "repeatedPrefixPct": number 0-100 or null (e.g., if user mentions "long system prompt" or "shared context", infer ~50-70 and include "repeatedPrefixPct" in inferredFields; if not mentioned, return null)
- "batchEligiblePct": number 0-100 or null (e.g., if user mentions "nightly", "async", or "batch", infer 100 and include "batchEligiblePct" in inferredFields; if not mentioned, return null)
- "inferredFields": array of field names whose values you inferred rather than read verbatim
- "missingFields": array of field names that were not provided and returned as null

Strict rules:
1. Do NOT invent missing request volumes or token counts. Return null when absent.
2. Do NOT perform cost math or recommend cheaper models.
3. Output valid JSON only, with no markdown fences.`;

export function parseAndValidateIntakeJson(rawContent: string): {
  success: true;
  data: IntakeExtractionResponse;
} | {
  success: false;
  error: string;
} {
  try {
    const cleaned = rawContent
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "");

    const parsedJson = JSON.parse(cleaned);
    const validated = IntakeExtractionResponseSchema.safeParse(parsedJson);

    if (!validated.success) {
      return {
        success: false,
        error: `Schema validation failed: ${validated.error.issues
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join("; ")}`,
      };
    }

    // Normalize modelId against catalog so invalid model IDs become null + needs review
    const normalizedWorkloads = validated.data.workloads.map((w) => {
      if (w.modelId && !getModelById(w.modelId)) {
        const fallbackModel = w.provider
          ? getModelsByProvider(w.provider)[0]?.id ?? null
          : null;
        return {
          ...w,
          modelId: fallbackModel,
          inferredFields: fallbackModel
            ? Array.from(new Set([...w.inferredFields, "modelId"]))
            : w.inferredFields,
          missingFields: fallbackModel
            ? w.missingFields
            : Array.from(new Set([...w.missingFields, "modelId"])),
        };
      }
      return w;
    });

    return {
      success: true,
      data: { workloads: normalizedWorkloads },
    };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? `Invalid JSON from extraction model: ${err.message}`
          : "Invalid JSON from extraction model",
    };
  }
}
