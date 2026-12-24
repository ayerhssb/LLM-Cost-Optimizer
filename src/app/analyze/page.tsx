"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PlainEnglishIntake } from "@/components/analyzer/plain-english-intake";
import {
  WorkloadErrors,
  WorkloadForm,
  createEmptyWorkload,
} from "@/components/analyzer/workload-form";
import { ResultsDashboard } from "@/components/results/results-dashboard";
import { calculateCostReport } from "@/lib/engine/cost-engine";
import { CostReportResult, WorkloadLine, WorkloadLineSchema } from "@/types/workload";

const STORAGE_KEY = "tokentrim_workloads_v1";

export default function AnalyzePage() {
  const [workloads, setWorkloads] = useState<WorkloadLine[]>(() => [
    createEmptyWorkload(1),
  ]);
  const [hydrated, setHydrated] = useState(false);
  const [errors, setErrors] = useState<WorkloadErrors>({});
  const [report, setReport] = useState<CostReportResult | null>(null);

  // Restore persisted form state on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setWorkloads(parsed);
        }
      }
    } catch {
      // Ignore malformed localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist form state on every change
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch {
      // Ignore quota errors
    }
  }, [workloads, hydrated]);

  function handleExtracted(extracted: WorkloadLine[]) {
    setWorkloads(extracted);
    setErrors({});
    setReport(null);
  }

  function handleWorkloadsChange(updated: WorkloadLine[]) {
    setWorkloads(updated);
    if (report) {
      setReport(null);
    }
  }

  function handleCalculate() {
    const nextErrors: WorkloadErrors = {};
    let hasError = false;

    for (const wl of workloads) {
      const parsed = WorkloadLineSchema.safeParse(wl);
      if (!parsed.success) {
        hasError = true;
        const fieldErrs: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const field = String(issue.path[0] ?? "form");
          fieldErrs[field] = issue.message;
        }
        nextErrors[wl.id] = fieldErrs;
      }
    }

    setErrors(nextErrors);
    if (hasError) {
      setReport(null);
      return;
    }

    const computed = calculateCostReport(workloads);
    setReport(computed);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-navy-950">
            LLM Cost &amp; Optimization Analyzer
          </h1>
          <p className="mt-2 text-sm text-navy-600">
            Describe your workloads in plain English or enter them directly
            below. Results are calculated deterministically with zero
            double-counting.
          </p>
        </div>

        <div className="space-y-8">
          <PlainEnglishIntake onExtracted={handleExtracted} />

          <WorkloadForm
            workloads={workloads}
            errors={errors}
            onChange={handleWorkloadsChange}
            onCalculate={handleCalculate}
          />

          {Object.keys(errors).length > 0 && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              Please fix the highlighted validation errors before calculating
              your cost report.
            </div>
          )}

          {report && (
            <div className="border-t border-navy-200 pt-10">
              <ResultsDashboard report={report} workloads={workloads} />
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
