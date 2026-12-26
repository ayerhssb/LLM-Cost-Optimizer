import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { WorkloadLineSchema } from "@/types/workload";
import { calculateCostReport } from "@/lib/engine/cost-engine";
import { generatePublicId, getSupabaseAdmin } from "@/lib/db/supabase";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { formatCompactCurrency } from "@/lib/utils";

const LeadRequestSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(200),
  companyName: z.string().trim().max(120).optional().default(""),
  role: z.string().trim().max(100).optional().default(""),
  monthlySpendBand: z.string().trim().max(60).optional().default(""),
  publicId: z.string().trim().max(32).optional(),
  retryEmail: z.boolean().optional().default(false),
  workloads: z.array(WorkloadLineSchema).min(1).max(20),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rate = checkRateLimit(`lead-submit:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many submissions. Please try again in ${rate.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = LeadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid form data." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Database is not configured (missing Supabase credentials). Your calculated results remain accessible on this page.",
      },
      { status: 503 }
    );
  }

  let calculationResults = calculateCostReport(parsed.data.workloads);
  let reportRowId: string | null = null;
  let finalPublicId = parsed.data.publicId || "";

  if (parsed.data.retryEmail) {
    if (!finalPublicId) {
      return NextResponse.json(
        { error: "A saved report is required before retrying email." },
        { status: 400 }
      );
    }

    const { data: existingReport, error: reportLookupErr } = await supabase
      .from("reports")
      .select("id, public_id, workload_data")
      .eq("public_id", finalPublicId)
      .maybeSingle();

    if (reportLookupErr) {
      console.error("Supabase report lookup for email retry failed", {
        code: reportLookupErr.code,
        message: reportLookupErr.message,
        details: reportLookupErr.details,
        hint: reportLookupErr.hint,
      });
      return NextResponse.json(
        { error: "Could not load the saved report for email retry." },
        { status: 500 }
      );
    }

    if (!existingReport) {
      return NextResponse.json(
        { error: "The saved report could not be found." },
        { status: 404 }
      );
    }

    const savedWorkloads = z
      .array(WorkloadLineSchema)
      .min(1)
      .max(20)
      .safeParse(existingReport.workload_data);
    if (!savedWorkloads.success) {
      console.error("Saved report has invalid workload data", {
        publicId: existingReport.public_id,
      });
      return NextResponse.json(
        { error: "The saved report data is invalid and cannot be emailed." },
        { status: 500 }
      );
    }

    reportRowId = existingReport.id;
    finalPublicId = existingReport.public_id;
    calculationResults = calculateCostReport(savedWorkloads.data);
  } else {
    if (finalPublicId) {
      const { data: existingReport } = await supabase
        .from("reports")
        .select("id, public_id")
        .eq("public_id", finalPublicId)
        .single();

      if (existingReport) {
        reportRowId = existingReport.id;
      }
    }

    if (!reportRowId) {
      finalPublicId = generatePublicId();
      const { data: createdReport, error: reportErr } = await supabase
        .from("reports")
        .insert({
          public_id: finalPublicId,
          workload_data: parsed.data.workloads,
          calculation_results: calculationResults,
        })
        .select("id, public_id")
        .single();

      if (reportErr || !createdReport) {
        if (reportErr) {
          console.error("Supabase report insert failed", {
            code: reportErr.code,
            message: reportErr.message,
            details: reportErr.details,
            hint: reportErr.hint,
          });
        }
        return NextResponse.json(
          { error: "Failed to save report." },
          { status: 500 }
        );
      }
      reportRowId = createdReport.id;
    }
  }

  if (!parsed.data.retryEmail) {
    const { error: leadErr } = await supabase.from("leads").insert({
      email: parsed.data.email,
      company_name: parsed.data.companyName || null,
      role: parsed.data.role || null,
      monthly_spend_band: parsed.data.monthlySpendBand || null,
      report_id: reportRowId,
    });

    if (leadErr) {
      console.error("Supabase lead insert failed", {
        code: leadErr.code,
        message: leadErr.message,
        details: leadErr.details,
        hint: leadErr.hint,
      });
      return NextResponse.json(
        { error: "Failed to save lead information." },
        { status: 500 }
      );
    }
  }

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin || "http://localhost:3000";
  const reportUrl = `${appUrl}/results/${finalPublicId}`;

  // Send transactional email via Resend (non-blocking if email fails)
  let emailSent = false;
  let emailNote: string | undefined;
  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "TokenTrim <onboarding@resend.dev>";

  if (resendKey && resendKey !== "re_your-resend-api-key") {
    try {
      const resend = new Resend(resendKey);
      const { error: emailError } = await resend.emails.send({
        from: fromEmail,
        to: parsed.data.email,
        subject: `Your LLM Cost Optimization Report — Save ${formatCompactCurrency(
          calculationResults.totalMonthlySavings
        )}/mo`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #102a43; max-width: 560px; margin: 0 auto; padding: 24px;">
            <h2 style="margin-bottom: 8px;">Your TokenTrim Cost Audit is Ready</h2>
            <p style="color: #486581; font-size: 14px; line-height: 1.5;">
              We analyzed ${calculationResults.workloads.length} LLM workload(s) and found
              <strong>${formatCompactCurrency(calculationResults.totalMonthlySavings)}/month</strong>
              (${formatCompactCurrency(calculationResults.totalAnnualSavings)}/year) in direct list-price optimizations.
            </p>
            <div style="background: #f0f4f8; border-radius: 8px; padding: 16px; margin: 20px 0;">
              <p style="margin: 0 0 6px; font-size: 13px; color: #486581;">Current Monthly Spend: <strong>${formatCompactCurrency(calculationResults.totalCurrentMonthlyCost)}</strong></p>
              <p style="margin: 0; font-size: 13px; color: #147d64;">Optimized Monthly Spend: <strong>${formatCompactCurrency(calculationResults.totalOptimizedMonthlyCost)}</strong></p>
            </div>
            <p style="margin: 24px 0;">
              <a href="${reportUrl}" style="background: #199473; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                View Saved Report
              </a>
            </p>
            <p style="color: #829ab1; font-size: 12px;">
              Direct link: <a href="${reportUrl}" style="color: #199473;">${reportUrl}</a>
            </p>
          </div>
        `,
      });
      if (emailError) {
        console.error("Resend report email failed", {
          name: emailError.name,
          message: emailError.message,
        });
        emailNote = "Report saved, but email delivery failed.";
      } else {
        emailSent = true;
      }
    } catch (error) {
      console.error("Resend report email threw an error", error);
      emailNote = "Report saved, but email delivery encountered an error.";
    }
  } else {
    emailNote =
      "Report saved! Email delivery is disabled until RESEND_API_KEY is configured.";
  }

  return NextResponse.json(
    {
      publicId: finalPublicId,
      reportUrl: `/results/${finalPublicId}`,
      emailSent,
      emailNote,
    },
    { status: 201 }
  );
}
