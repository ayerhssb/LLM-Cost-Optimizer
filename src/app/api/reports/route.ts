import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { WorkloadLineSchema } from "@/types/workload";
import { calculateCostReport } from "@/lib/engine/cost-engine";
import {
  generatePublicId,
  getSupabaseAdmin,
  sanitizePublicReport,
} from "@/lib/db/supabase";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const CreateReportSchema = z.object({
  workloads: z.array(WorkloadLineSchema).min(1).max(20),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rate = checkRateLimit(`create-report:${ip}`, 20, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CreateReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid workload payload.",
        details: parsed.error.issues[0]?.message,
      },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Database persistence is not configured (missing Supabase credentials). Your local results remain available.",
      },
      { status: 503 }
    );
  }

  // Always compute results deterministically on the server
  const calculationResults = calculateCostReport(parsed.data.workloads);
  const publicId = generatePublicId();

  const { data, error } = await supabase
    .from("reports")
    .insert({
      public_id: publicId,
      workload_data: parsed.data.workloads,
      calculation_results: calculationResults,
    })
    .select("public_id, created_at")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to save report to database." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      publicId: data.public_id,
      reportUrl: `/results/${data.public_id}`,
      createdAt: data.created_at,
    },
    { status: 201 }
  );
}

export async function GET(req: NextRequest) {
  const publicId = req.nextUrl.searchParams.get("publicId");
  if (!publicId || !/^[A-Za-z0-9_-]{4,32}$/.test(publicId)) {
    return NextResponse.json({ error: "Invalid report ID." }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const { data, error } = await supabase
    .from("reports")
    .select("public_id, workload_data, calculation_results, created_at")
    .eq("public_id", publicId)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Report not found." }, { status: 404 });
  }

  return NextResponse.json(sanitizePublicReport(data), { status: 200 });
}
