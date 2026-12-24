"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ExternalLink,
  Loader2,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SavingsCharts } from "@/components/results/savings-charts";
import { LeadCaptureCard } from "@/components/results/lead-capture-card";
import { PROVIDER_META } from "@/lib/models/catalog";
import { CostReportResult, WorkloadLine } from "@/types/workload";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils";

interface ResultsDashboardProps {
  report: CostReportResult;
  workloads: WorkloadLine[];
  initialPublicId?: string | null;
  isPublicView?: boolean;
}

export function ResultsDashboard({
  report,
  workloads,
  initialPublicId = null,
  isPublicView = false,
}: ResultsDashboardProps) {
  const [publicId, setPublicId] = useState<string | null>(initialPublicId);
  const [sharing, setSharing] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);

  const isHighSavings = report.totalMonthlySavings >= 1000;
  const isLowSavings = report.totalMonthlySavings < 50;

  async function handleShare() {
    setShareError(null);
    if (publicId) {
      const url = `${window.location.origin}/results/${publicId}`;
      await navigator.clipboard?.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 3000);
      return;
    }

    setSharing(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workloads }),
      });
      const data = await res.json();
      if (!res.ok) {
        setShareError(data.error || "Unable to create shareable link.");
        return;
      }
      setPublicId(data.publicId);
      const url = `${window.location.origin}/results/${data.publicId}`;
      await navigator.clipboard?.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 3000);
    } catch {
      setShareError("Network error while creating public report URL.");
    } finally {
      setSharing(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header & Share Action */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-navy-950">
            Cost Optimization Report
          </h2>
          <p className="text-sm text-navy-500">
            Deterministic analysis across {report.workloads.length} workload
            {report.workloads.length === 1 ? "" : "s"} with sequential lever
            ordering.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {publicId && !isPublicView && (
            <Link
              href={`/results/${publicId}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800"
            >
              Open public link
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
          <Button
            type="button"
            variant="navy"
            onClick={handleShare}
            disabled={sharing}
          >
            {sharing ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : shareCopied ? (
              <Check className="h-4 w-4 text-teal-300" aria-hidden="true" />
            ) : (
              <Share2 className="h-4 w-4" aria-hidden="true" />
            )}
            {shareCopied ? "Public URL Copied!" : "Share Report"}
          </Button>
        </div>
      </div>

      {shareError && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900"
        >
          {shareError}
        </div>
      )}

      {/* Top Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-navy-400">
              Current Monthly Spend
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-navy-900 tabular-nums">
              {formatCompactCurrency(report.totalCurrentMonthlyCost)}
            </p>
            <p className="mt-1 text-xs text-navy-500">
              Baseline provider list pricing
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-navy-400">
              Optimized Monthly Spend
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-teal-700 tabular-nums">
              {formatCompactCurrency(report.totalOptimizedMonthlyCost)}
            </p>
            <p className="mt-1 text-xs text-navy-500">
              After downgrade, cache, batch &amp; routing
            </p>
          </CardContent>
        </Card>

        <Card className="border-teal-200 bg-teal-50/40">
          <CardContent className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-teal-700">
              Monthly Savings
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-teal-800 tabular-nums">
              {formatCompactCurrency(report.totalMonthlySavings)}
            </p>
            <p className="mt-1 text-xs text-teal-700">
              {report.totalCurrentMonthlyCost > 0
                ? `${Math.round(
                    (report.totalMonthlySavings /
                      report.totalCurrentMonthlyCost) *
                      100
                  )}% reduction`
                : "0% reduction"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-navy-200 bg-navy-900 text-white">
          <CardContent className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-navy-300">
              Annual Savings
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-teal-300 tabular-nums">
              {formatCompactCurrency(report.totalAnnualSavings)}
            </p>
            <p className="mt-1 text-xs text-navy-300">
              Up to{" "}
              {formatCompactCurrency(report.totalAnnualSavingsWithCommitted)}/yr
              with Meterline*
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Meterline Conversion / Honest Savings Banner */}
      {isHighSavings ? (
        <Card className="border-teal-300 bg-gradient-to-r from-navy-900 to-navy-800 text-white">
          <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <Badge variant="teal" className="mb-2">
                High-Impact Savings Opportunity
              </Badge>
              <h3 className="text-lg font-bold">
                Capture an extra{" "}
                {formatCompactCurrency(report.leverTotals.committed_capacity)}
                /mo with Meterline Committed Capacity
              </h3>
              <p className="mt-1 text-sm text-navy-200 max-w-2xl">
                With over $1,000/mo in direct savings, your workloads qualify
                for committed-use capacity pricing (modeled here as an
                assignment assumption of 20% off remaining list-price spend)
                plus an automated routing gateway.
              </p>
            </div>
            <a
              href="#lead-capture"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-teal-500 px-5 py-3 text-sm font-semibold text-navy-950 hover:bg-teal-400 transition-colors"
            >
              Book a Meterline Call
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </CardContent>
        </Card>
      ) : isLowSavings ? (
        <Card className="border-navy-200 bg-navy-50">
          <CardContent className="flex items-start gap-3 p-5">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                Your current setup is already well-optimized
              </h3>
              <p className="mt-1 text-xs text-navy-600">
                Direct list-price optimizations total under $50/month. We don&apos;t
                invent artificial savings—sign up below to get notified if
                providers cut prices for your models.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Recharts Visualizations */}
      <SavingsCharts report={report} />

      {/* Per-Workload Breakdown & Top 3 Model Comparison */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-navy-900">
          Workload Breakdown &amp; Model Alternatives
        </h3>

        {report.workloads.map((wl) => (
          <Card key={wl.workloadId}>
            <CardHeader className="border-b border-navy-100 pb-4">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <CardTitle className="text-base">{wl.workloadName}</CardTitle>
                  <p className="mt-1 text-xs text-navy-500">
                    {PROVIDER_META[wl.currentProvider].name} •{" "}
                    {wl.currentModelName} →{" "}
                    <span className="font-semibold text-teal-700">
                      {wl.recommendedModelName}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-4 text-right">
                  <div>
                    <p className="text-[11px] uppercase text-navy-400">
                      Current
                    </p>
                    <p className="font-mono text-sm font-semibold text-navy-800 tabular-nums">
                      {formatCurrency(wl.currentMonthlyCost)}/mo
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase text-teal-700">
                      Optimized
                    </p>
                    <p className="font-mono text-sm font-bold text-teal-700 tabular-nums">
                      {formatCurrency(wl.optimizedMonthlyCost)}/mo
                    </p>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6 p-6">
              {!wl.pricingAvailable && wl.pricingWarning ? (
                <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{wl.pricingWarning}</span>
                </div>
              ) : (
                <>
                  <p className="text-sm text-navy-700">
                    <span className="font-semibold text-navy-900">
                      Recommendation:{" "}
                    </span>
                    {wl.recommendationReason}
                  </p>

                  {/* Sequential Lever Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-navy-100 text-navy-500">
                          <th className="py-2 pr-4 font-medium">
                            Sequential Lever
                          </th>
                          <th className="py-2 pr-4 font-medium">Remaining Before</th>
                          <th className="py-2 pr-4 font-medium">Savings</th>
                          <th className="py-2 pr-4 font-medium">Remaining After</th>
                          <th className="py-2 font-medium">Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-navy-50">
                        {wl.levers.map((step) => (
                          <tr key={step.lever}>
                            <td className="py-2.5 pr-4 font-medium text-navy-900">
                              {step.label}
                              {step.isAssumedOffer && (
                                <Badge variant="outline" className="ml-1.5 text-[10px]">
                                  Assumed 20%
                                </Badge>
                              )}
                            </td>
                            <td className="py-2.5 pr-4 font-mono tabular-nums text-navy-600">
                              {formatCurrency(step.costBefore)}
                            </td>
                            <td className="py-2.5 pr-4 font-mono font-semibold tabular-nums text-teal-700">
                              -{formatCurrency(step.savings)}
                            </td>
                            <td className="py-2.5 pr-4 font-mono tabular-nums text-navy-900">
                              {formatCurrency(step.costAfter)}
                            </td>
                            <td className="py-2.5 text-navy-500">
                              {step.explanation}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Top 3 Model Alternatives */}
                  {wl.topAlternatives.length > 0 && (
                    <div>
                      <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-navy-500">
                        Top 3 Eligible Model Options
                      </h4>
                      <div className="grid gap-3 md:grid-cols-3">
                        {wl.topAlternatives.map((alt, i) => (
                          <div
                            key={alt.modelId}
                            className={`rounded-lg border p-3.5 text-xs ${
                              i === 0
                                ? "border-teal-300 bg-teal-50/40"
                                : "border-navy-100 bg-[#f8fafc]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-navy-900">
                                {alt.displayName}
                              </span>
                              <Badge variant={i === 0 ? "teal" : "outline"}>
                                {alt.qualityTier.replace("_", "-")}
                              </Badge>
                            </div>
                            <p className="mt-1 text-navy-500">
                              {PROVIDER_META[alt.provider].name} • $
                              {alt.inputPer1M}/M in, ${alt.outputPer1M}/M out
                            </p>
                            <p className="mt-2 font-mono text-sm font-bold text-navy-900 tabular-nums">
                              {formatCurrency(alt.estimatedMonthlyCost)}/mo
                            </p>
                            <p className="mt-1.5 text-[11px] text-navy-600">
                              {alt.tradeOffs}
                            </p>
                            <div className="mt-2 flex gap-3 text-[11px]">
                              <a
                                href={alt.pricingSourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-teal-700 hover:underline"
                              >
                                Pricing source
                              </a>
                              <a
                                href={alt.tierSourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-navy-600 hover:underline"
                              >
                                Tier benchmark
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Lead Capture (only on interactive analyzer, or optional CTA on public view) */}
      {!isPublicView && (
        <div id="lead-capture">
          <LeadCaptureCard
            workloads={workloads}
            publicId={publicId}
            isLowSavings={isLowSavings}
            onReportSaved={(id) => setPublicId(id)}
          />
        </div>
      )}
    </div>
  );
}
