"use client";

import { Copy, Plus, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  PROVIDER_META,
  QUALITY_REQ_LABELS,
  TASK_TYPE_LABELS,
  getModelsByProvider,
} from "@/lib/models/catalog";
import {
  PROVIDERS,
  ProviderId,
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
  WorkloadLine,
} from "@/types/workload";

export type WorkloadErrors = Record<string, Record<string, string>>;

interface WorkloadFormProps {
  workloads: WorkloadLine[];
  errors: WorkloadErrors;
  onChange: (updated: WorkloadLine[]) => void;
  onCalculate: () => void;
}

export function createEmptyWorkload(index = 1): WorkloadLine {
  return {
    id: `wl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: `Workload ${index}`,
    provider: "groq",
    modelId: "openai/gpt-oss-20b",
    requestsPerMonth: 50000,
    avgInputTokens: 1500,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixPct: 40,
    batchEligiblePct: 0,
    inferredFields: [],
    needsReview: false,
  };
}

export function WorkloadForm({
  workloads,
  errors,
  onChange,
  onCalculate,
}: WorkloadFormProps) {
  function updateLine(index: number, patch: Partial<WorkloadLine>) {
    const next = workloads.map((item, i) => {
      if (i !== index) return item;
      const merged = { ...item, ...patch };
      if (patch.provider && patch.provider !== item.provider) {
        const providerModels = getModelsByProvider(patch.provider);
        merged.modelId = providerModels[0]?.id ?? "";
      }
      return merged;
    });
    onChange(next);
  }

  function addLine() {
    onChange([...workloads, createEmptyWorkload(workloads.length + 1)]);
  }

  function duplicateLine(index: number) {
    const source = workloads[index];
    if (!source) return;
    const copy: WorkloadLine = {
      ...source,
      id: `wl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: source.name ? `${source.name} (Copy)` : `Workload ${workloads.length + 1}`,
      inferredFields: [],
      needsReview: false,
    };
    const next = [...workloads];
    next.splice(index + 1, 0, copy);
    onChange(next);
  }

  function removeLine(index: number) {
    if (workloads.length <= 1) return;
    onChange(workloads.filter((_, i) => i !== index));
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20";

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-navy-900">
            Workload Lines ({workloads.length})
          </h2>
          <p className="text-xs text-navy-500">
            Add one line per distinct prompt, feature, or background job.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addLine}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Workload
        </Button>
      </div>

      {workloads.map((wl, index) => {
        const lineErrors = errors[wl.id] ?? {};
        const models = getModelsByProvider(wl.provider);
        const inferred = new Set(wl.inferredFields ?? []);

        const renderBadge = (field: string) =>
          inferred.has(field) ? (
            <Badge variant="amber" className="ml-1.5 text-[10px] py-0 px-1.5">
              AI inferred
            </Badge>
          ) : null;

        return (
          <Card
            key={wl.id}
            className={
              wl.needsReview ? "border-amber-300 ring-1 ring-amber-200" : ""
            }
          >
            <CardContent className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-100 pb-4">
                <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-white">
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    aria-label={`Workload ${index + 1} name`}
                    value={wl.name}
                    onChange={(e) =>
                      updateLine(index, {
                        name: e.target.value,
                        needsReview: false,
                      })
                    }
                    placeholder="e.g., Customer Support Chat"
                    className="w-full max-w-xs rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-navy-900 hover:border-navy-200 focus:border-teal-600 focus:bg-white focus:outline-none"
                  />
                  {wl.needsReview && (
                    <Badge variant="amber" className="gap-1">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      Needs review
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => duplicateLine(index)}
                    aria-label={`Duplicate workload ${index + 1}`}
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Duplicate
                  </Button>
                  {workloads.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeLine(index)}
                      aria-label={`Remove workload ${index + 1}`}
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Provider */}
                <div>
                  <label
                    htmlFor={`provider-${wl.id}`}
                    className="block text-xs font-medium text-navy-700"
                  >
                    Provider {renderBadge("provider")}
                  </label>
                  <select
                    id={`provider-${wl.id}`}
                    value={wl.provider}
                    onChange={(e) =>
                      updateLine(index, {
                        provider: e.target.value as ProviderId,
                        needsReview: false,
                      })
                    }
                    className={inputClass}
                  >
                    {PROVIDERS.map((p) => (
                      <option key={p} value={p}>
                        {PROVIDER_META[p].name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Current Model */}
                <div>
                  <label
                    htmlFor={`model-${wl.id}`}
                    className="block text-xs font-medium text-navy-700"
                  >
                    Current Model {renderBadge("modelId")}
                  </label>
                  <select
                    id={`model-${wl.id}`}
                    value={wl.modelId}
                    onChange={(e) =>
                      updateLine(index, {
                        modelId: e.target.value,
                        needsReview: false,
                      })
                    }
                    className={inputClass}
                  >
                    {models.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.displayName} ($
                        {m.pricing.inputPer1M ?? "?"}/$
                        {m.pricing.outputPer1M ?? "?"})
                      </option>
                    ))}
                  </select>
                  {lineErrors.modelId && (
                    <p className="mt-1 text-xs text-red-600">
                      {lineErrors.modelId}
                    </p>
                  )}
                </div>

                {/* Task Type */}
                <div>
                  <label
                    htmlFor={`task-${wl.id}`}
                    className="block text-xs font-medium text-navy-700"
                  >
                    Task Type {renderBadge("taskType")}
                  </label>
                  <select
                    id={`task-${wl.id}`}
                    value={wl.taskType}
                    onChange={(e) =>
                      updateLine(index, {
                        taskType: e.target.value as WorkloadLine["taskType"],
                        needsReview: false,
                      })
                    }
                    className={inputClass}
                  >
                    {TASK_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {TASK_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Requests per Month */}
                <div>
                  <label
                    htmlFor={`reqs-${wl.id}`}
                    className="block text-xs font-medium text-navy-700"
                  >
                    Requests / Month {renderBadge("requestsPerMonth")}
                  </label>
                  <input
                    id={`reqs-${wl.id}`}
                    type="number"
                    min={0}
                    step={100}
                    value={
                      Number.isNaN(wl.requestsPerMonth)
                        ? ""
                        : wl.requestsPerMonth
                    }
                    onChange={(e) =>
                      updateLine(index, {
                        requestsPerMonth:
                          e.target.value === "" ? NaN : Number(e.target.value),
                        needsReview: false,
                      })
                    }
                    className={inputClass}
                  />
                  {lineErrors.requestsPerMonth && (
                    <p className="mt-1 text-xs text-red-600">
                      {lineErrors.requestsPerMonth}
                    </p>
                  )}
                </div>

                {/* Avg Input Tokens */}
                <div>
                  <label
                    htmlFor={`in-tok-${wl.id}`}
                    className="block text-xs font-medium text-navy-700"
                  >
                    Avg Input Tokens / Req {renderBadge("avgInputTokens")}
                  </label>
                  <input
                    id={`in-tok-${wl.id}`}
                    type="number"
                    min={1}
                    step={50}
                    value={
                      Number.isNaN(wl.avgInputTokens) ? "" : wl.avgInputTokens
                    }
                    onChange={(e) =>
                      updateLine(index, {
                        avgInputTokens:
                          e.target.value === "" ? NaN : Number(e.target.value),
                        needsReview: false,
                      })
                    }
                    className={inputClass}
                  />
                  {lineErrors.avgInputTokens && (
                    <p className="mt-1 text-xs text-red-600">
                      {lineErrors.avgInputTokens}
                    </p>
                  )}
                </div>

                {/* Avg Output Tokens */}
                <div>
                  <label
                    htmlFor={`out-tok-${wl.id}`}
                    className="block text-xs font-medium text-navy-700"
                  >
                    Avg Output Tokens / Req {renderBadge("avgOutputTokens")}
                  </label>
                  <input
                    id={`out-tok-${wl.id}`}
                    type="number"
                    min={0}
                    step={50}
                    value={
                      Number.isNaN(wl.avgOutputTokens) ? "" : wl.avgOutputTokens
                    }
                    onChange={(e) =>
                      updateLine(index, {
                        avgOutputTokens:
                          e.target.value === "" ? NaN : Number(e.target.value),
                        needsReview: false,
                      })
                    }
                    className={inputClass}
                  />
                  {lineErrors.avgOutputTokens && (
                    <p className="mt-1 text-xs text-red-600">
                      {lineErrors.avgOutputTokens}
                    </p>
                  )}
                </div>

                {/* Quality Requirement */}
                <div>
                  <label
                    htmlFor={`quality-${wl.id}`}
                    className="block text-xs font-medium text-navy-700"
                  >
                    Quality Requirement {renderBadge("qualityRequirement")}
                  </label>
                  <select
                    id={`quality-${wl.id}`}
                    value={wl.qualityRequirement}
                    onChange={(e) =>
                      updateLine(index, {
                        qualityRequirement: e.target
                          .value as WorkloadLine["qualityRequirement"],
                        needsReview: false,
                      })
                    }
                    className={inputClass}
                  >
                    {QUALITY_REQUIREMENTS.map((q) => (
                      <option key={q} value={q}>
                        {QUALITY_REQ_LABELS[q]}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Repeated Prefix % */}
                <div>
                  <label
                    htmlFor={`prefix-${wl.id}`}
                    className="block text-xs font-medium text-navy-700"
                  >
                    Repeated Input Prefix (%) {renderBadge("repeatedPrefixPct")}
                  </label>
                  <input
                    id={`prefix-${wl.id}`}
                    type="number"
                    min={0}
                    max={100}
                    value={
                      Number.isNaN(wl.repeatedPrefixPct)
                        ? ""
                        : wl.repeatedPrefixPct
                    }
                    onChange={(e) =>
                      updateLine(index, {
                        repeatedPrefixPct:
                          e.target.value === "" ? NaN : Number(e.target.value),
                        needsReview: false,
                      })
                    }
                    className={inputClass}
                  />
                  {lineErrors.repeatedPrefixPct && (
                    <p className="mt-1 text-xs text-red-600">
                      {lineErrors.repeatedPrefixPct}
                    </p>
                  )}
                </div>

                {/* Batch Eligible % */}
                <div>
                  <label
                    htmlFor={`batch-${wl.id}`}
                    className="block text-xs font-medium text-navy-700"
                  >
                    Batch-Eligible Traffic (%) {renderBadge("batchEligiblePct")}
                  </label>
                  <input
                    id={`batch-${wl.id}`}
                    type="number"
                    min={0}
                    max={100}
                    value={
                      Number.isNaN(wl.batchEligiblePct)
                        ? ""
                        : wl.batchEligiblePct
                    }
                    onChange={(e) =>
                      updateLine(index, {
                        batchEligiblePct:
                          e.target.value === "" ? NaN : Number(e.target.value),
                        needsReview: false,
                      })
                    }
                    className={inputClass}
                  />
                  {lineErrors.batchEligiblePct && (
                    <p className="mt-1 text-xs text-red-600">
                      {lineErrors.batchEligiblePct}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}

      <div className="flex items-center justify-between pt-2">
        <p className="text-xs text-navy-500">
          Form state is saved automatically in your browser.
        </p>
        <Button type="button" size="lg" onClick={onCalculate}>
          Calculate Cost &amp; Savings
        </Button>
      </div>
    </div>
  );
}
