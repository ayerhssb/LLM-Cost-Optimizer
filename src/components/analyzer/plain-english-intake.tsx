"use client";

import { useState } from "react";
import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ExtractedWorkload } from "@/lib/ai/intake-schema";
import { getModelById, getModelsByProvider } from "@/lib/models/catalog";
import { ProviderId, WorkloadLine } from "@/types/workload";

const EXAMPLE_DESCRIPTION =
  "We use Groq GPT-OSS 20B for customer support. We receive around 50,000 requests per month. Average prompt size is 2,000 tokens with a long system prompt, and output is around 500 tokens. We also have a nightly ticket classification job tagging 200,000 tickets a month with 600 input tokens and 40 output tokens.";

interface PlainEnglishIntakeProps {
  onExtracted: (workloads: WorkloadLine[]) => void;
}

export function PlainEnglishIntake({ onExtracted }: PlainEnglishIntakeProps) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (description.trim().length < 10) {
      setError("Please describe your workload in at least 10 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/extract-workloads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(
          data.error ||
            "Could not extract workloads automatically. Please enter them manually below."
        );
        return;
      }

      const extracted: ExtractedWorkload[] = data.workloads ?? [];
      if (extracted.length === 0) {
        setError(
          "No workloads were detected. Please enter your workload manually below."
        );
        return;
      }

      const mapped: WorkloadLine[] = extracted.map((item, idx) => {
        const mentionedModel = item.modelId
          ? getModelById(item.modelId)
          : undefined;
        const provider: ProviderId =
          item.provider ?? mentionedModel?.provider ?? "groq";
        const models = getModelsByProvider(provider);
        const modelId =
          mentionedModel?.provider === provider
            ? mentionedModel.id
            : provider === "groq"
              ? "openai/gpt-oss-20b"
              : models[0]?.id ?? "openai/gpt-oss-20b";

        const hasMissing =
          item.requestsPerMonth === null ||
          item.avgInputTokens === null ||
          item.avgOutputTokens === null ||
          item.provider === null ||
          item.modelId === null ||
          item.taskType === null;

        const inferred = new Set(item.inferredFields ?? []);
        if (item.provider === null) inferred.add("provider");
        if (item.modelId === null) inferred.add("modelId");

        return {
          id: `ai-${Date.now()}-${idx}`,
          name: item.name || `Workload ${idx + 1}`,
          provider,
          modelId,
          requestsPerMonth: item.requestsPerMonth ?? 0,
          avgInputTokens: item.avgInputTokens ?? 1000,
          avgOutputTokens: item.avgOutputTokens ?? 250,
          taskType: item.taskType ?? "chat",
          qualityRequirement: item.qualityRequirement ?? "good_enough",
          repeatedPrefixPct: item.repeatedPrefixPct ?? 0,
          batchEligiblePct: item.batchEligiblePct ?? 0,
          inferredFields: Array.from(inferred),
          needsReview: hasMissing || inferred.size > 0,
        };
      });

      onExtracted(mapped);
      setSuccessMsg(
        `Extracted ${mapped.length} workload${mapped.length > 1 ? "s" : ""}. Please review any highlighted or inferred fields before calculating.`
      );
    } catch {
      setError(
        "Network error while contacting the extraction service. Please use the manual form below."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-teal-200/80 bg-white">
      <CardContent className="p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-navy-900">
                Describe your workload in plain English
              </h2>
              <p className="text-xs text-navy-500">
                AI extracts structured fields for you to review—never used for
                cost math.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDescription(EXAMPLE_DESCRIPTION);
              setError(null);
              setSuccessMsg(null);
            }}
            className="self-start text-xs font-medium text-teal-700 hover:text-teal-800 underline underline-offset-2 sm:self-auto"
          >
            Load example prompt
          </button>
        </div>

        <form onSubmit={handleAnalyze} className="mt-4 space-y-3">
          <div>
            <label htmlFor="plain-english-input" className="sr-only">
              Describe your LLM workloads
            </label>
            <textarea
              id="plain-english-input"
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder='e.g. "We run a support bot on Groq GPT-OSS 20B with 40k chats/month, ~2,000 input tokens with a long system prompt, 400 output tokens, plus a nightly job tagging 100k tickets."'
              className="w-full rounded-lg border border-navy-200 bg-[#f8fafc] px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-navy-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
            <div className="mt-1 flex justify-between text-[11px] text-navy-400">
              <span>Max 2,000 characters. Do not paste API keys or PII.</span>
              <span>{description.length}/2000</span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs font-medium text-teal-900"
            >
              {successMsg}
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Extracting Workloads...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Analyze Description
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
