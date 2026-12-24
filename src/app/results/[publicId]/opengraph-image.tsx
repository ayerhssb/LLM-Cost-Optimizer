import { ImageResponse } from "next/og";
import { getSupabaseAdmin, sanitizePublicReport } from "@/lib/db/supabase";
import { formatCompactCurrency } from "@/lib/utils";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ publicId: string }>;
}) {
  const { publicId } = await params;

  let monthlySavings = "$0";
  let annualSavings = "$0";
  let currentSpend = "$0";
  let workloadCount = 0;

  const supabase = getSupabaseAdmin();
  if (supabase && /^[A-Za-z0-9_-]{4,32}$/.test(publicId)) {
    const { data } = await supabase
      .from("reports")
      .select("public_id, workload_data, calculation_results, created_at")
      .eq("public_id", publicId)
      .single();

    if (data) {
      const sanitized = sanitizePublicReport(data);
      monthlySavings = formatCompactCurrency(
        sanitized.calculationResults.totalMonthlySavings
      );
      annualSavings = formatCompactCurrency(
        sanitized.calculationResults.totalAnnualSavings
      );
      currentSpend = formatCompactCurrency(
        sanitized.calculationResults.totalCurrentMonthlyCost
      );
      workloadCount = sanitized.workloads.length;
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#091929",
          color: "#ffffff",
          padding: "64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              backgroundColor: "#199473",
              color: "#ffffff",
              padding: "10px 18px",
              borderRadius: "10px",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            TokenTrim by Meterline
          </div>
          <span style={{ color: "#9fb3c8", fontSize: "22px" }}>
            LLM Cost Optimization Report
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ fontSize: "28px", color: "#8eedc7", fontWeight: 600 }}>
            Identified Annual Savings
          </div>
          <div style={{ fontSize: "96px", fontWeight: 800, lineHeight: 1 }}>
            {annualSavings} / yr
          </div>
          <div style={{ fontSize: "34px", color: "#d9e2ec", marginTop: "8px" }}>
            {monthlySavings}/mo saved from {currentSpend}/mo baseline across{" "}
            {workloadCount} workload{workloadCount === 1 ? "" : "s"}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #243b53",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#9fb3c8",
          }}
        >
          <span>Model Downgrade • Prompt Caching • Batching • Routing</span>
          <span>Report #{publicId}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
