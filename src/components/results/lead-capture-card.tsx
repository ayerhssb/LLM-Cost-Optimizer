"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WorkloadLine } from "@/types/workload";

interface LeadCaptureCardProps {
  workloads: WorkloadLine[];
  publicId: string | null;
  isLowSavings: boolean;
  onReportSaved: (publicId: string) => void;
}

export function LeadCaptureCard({
  workloads,
  publicId,
  isLowSavings,
  onReportSaved,
}: LeadCaptureCardProps) {
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [monthlySpendBand, setMonthlySpendBand] = useState("");
  const [loadingAction, setLoadingAction] = useState<"save" | "retry" | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [savedResult, setSavedResult] = useState<{
    reportUrl: string;
    publicId: string;
    emailSent: boolean;
    emailNote?: string;
  } | null>(null);

  async function submitLead(retryEmail: boolean) {
    setError(null);
    setLoadingAction(retryEmail ? "retry" : "save");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          companyName,
          role,
          monthlySpendBand,
          publicId: retryEmail ? savedResult?.publicId : publicId || undefined,
          retryEmail,
          workloads,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error ||
            "Could not save your report right now. Your results above remain available."
        );
        return;
      }

      if (data.publicId) {
        onReportSaved(data.publicId);
      }
      setSavedResult({
        reportUrl: data.reportUrl,
        publicId: data.publicId,
        emailSent: data.emailSent,
        emailNote: data.emailNote,
      });
    } catch {
      setError(
        "Network error while saving report. Your calculated results remain visible above."
      );
    } finally {
      setLoadingAction(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitLead(false);
  }

  async function handleRetryEmail(e: React.FormEvent) {
    e.preventDefault();
    await submitLead(true);
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20";

  return (
    <Card className="border-navy-200 bg-white">
      <CardContent className="p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-navy-900">
              {isLowSavings
                ? "Get notified when model prices drop for your stack"
                : "Email me this cost optimization report"}
            </h3>
            <p className="mt-1 text-sm text-navy-600">
              {isLowSavings
                ? "Your setup is already efficient. Leave your email and we will send your saved report link and alert you when provider prices drop."
                : "Receive a permanent link to this report in your inbox. Your email and company name are never shown on public report URLs."}
            </p>
          </div>
        </div>

        {savedResult ? (
          <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
              Report saved!
            </div>
            {savedResult.emailNote && (
              <p className="mt-1 text-xs text-teal-800">{savedResult.emailNote}</p>
            )}
            {savedResult.emailSent && (
              <p className="mt-1 text-xs text-teal-800">
                Email sent to {email}.
              </p>
            )}
            <p className="mt-2 text-xs">
              Permanent public link:{" "}
              <Link
                href={savedResult.reportUrl}
                className="font-semibold underline underline-offset-2"
              >
                {savedResult.reportUrl}
              </Link>
            </p>
            <form
              onSubmit={handleRetryEmail}
              className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]"
            >
              <div>
                <label
                  htmlFor="lead-retry-email"
                  className="block text-xs font-medium text-navy-700"
                >
                  Change recipient or retry email
                </label>
                <input
                  id="lead-retry-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={loadingAction !== null}>
                  {loadingAction === "retry"
                    ? "Sending..."
                    : savedResult.emailSent
                      ? "Resend Email"
                      : "Retry Email"}
                </Button>
              </div>
              <p className="text-xs text-navy-600 sm:col-span-2">
                You can also fix the server&apos;s Resend settings and retry here.
              </p>
            </form>
            {error && (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              >
                {error}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lead-email"
                className="block text-xs font-medium text-navy-700"
              >
                Work Email <span className="text-red-600">*</span>
              </label>
              <input
                id="lead-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="lead-company"
                className="block text-xs font-medium text-navy-700"
              >
                Company Name (optional)
              </label>
              <input
                id="lead-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Acme Corp"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="lead-role"
                className="block text-xs font-medium text-navy-700"
              >
                Role (optional)
              </label>
              <input
                id="lead-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="CTO / Staff Engineer"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="lead-spend"
                className="block text-xs font-medium text-navy-700"
              >
                Monthly LLM Spend Band (optional)
              </label>
              <select
                id="lead-spend"
                value={monthlySpendBand}
                onChange={(e) => setMonthlySpendBand(e.target.value)}
                className={inputClass}
              >
                <option value="">Select spend band...</option>
                <option value="under_500">Under $500 / mo</option>
                <option value="500_2500">$500 – $2,500 / mo</option>
                <option value="2500_10000">$2,500 – $10,000 / mo</option>
                <option value="10000_plus">$10,000+ / mo</option>
              </select>
            </div>

            {error && (
              <div
                role="alert"
                className="sm:col-span-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              >
                {error}
              </div>
            )}

            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" disabled={loadingAction !== null}>
                {loadingAction === "save" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Saving &amp; Sending...
                  </>
                ) : (
                  "Save & Email Report"
                )}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
