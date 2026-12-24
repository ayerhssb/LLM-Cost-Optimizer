import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ResultsDashboard } from "@/components/results/results-dashboard";
import { getSupabaseAdmin, sanitizePublicReport } from "@/lib/db/supabase";
import { formatCompactCurrency } from "@/lib/utils";
import { PublicReportData } from "@/types/workload";

export const dynamic = "force-dynamic";

async function fetchPublicReport(
  publicId: string
): Promise<PublicReportData | null> {
  if (!/^[A-Za-z0-9_-]{4,32}$/.test(publicId)) {
    return null;
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("reports")
    .select("public_id, workload_data, calculation_results, created_at")
    .eq("public_id", publicId)
    .single();

  if (error || !data) {
    return null;
  }

  return sanitizePublicReport(data);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ publicId: string }>;
}): Promise<Metadata> {
  const { publicId } = await params;
  const report = await fetchPublicReport(publicId);

  if (!report) {
    return {
      title: "Report Not Found",
    };
  }

  const monthlySavings = formatCompactCurrency(
    report.calculationResults.totalMonthlySavings
  );
  const annualSavings = formatCompactCurrency(
    report.calculationResults.totalAnnualSavings
  );

  const title = `Save ${monthlySavings}/mo (${annualSavings}/yr) on LLM APIs`;
  const description = `Deterministic LLM cost audit across ${report.workloads.length} workload(s). See model downgrades, caching, batching, and routing savings.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function PublicReportPage({
  params,
}: {
  params: Promise<{ publicId: string }>;
}) {
  const { publicId } = await params;
  const report = await fetchPublicReport(publicId);

  if (!report) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-navy-100 bg-white p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-xs text-navy-600">
            <Lock className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>
              Public Report ID: <strong className="font-mono">{report.publicId}</strong> •
              Private contact details are never included in public reports.
            </span>
          </div>
          <Link
            href="/analyze"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            Run your own LLM cost audit
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <ResultsDashboard
          report={report.calculationResults}
          workloads={report.workloads}
          initialPublicId={report.publicId}
          isPublicView={true}
        />
      </main>

      <Footer />
    </div>
  );
}
