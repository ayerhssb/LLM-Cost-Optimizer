import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How TokenTrim by Meterline handles workload data, saved reports, and email addresses.",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight text-navy-950">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-navy-500">
          Last updated: December 23, 2026
        </p>

        <Card className="mt-8">
          <CardContent className="space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-navy-700">
            <section>
              <h2 className="text-base font-semibold text-navy-900">
                1. Local-First Workload Editing
              </h2>
              <p className="mt-2">
                When you enter or edit workloads in the TokenTrim analyzer, your
                form state is stored locally in your browser&apos;s{" "}
                <code>localStorage</code> so your progress survives page
                reloads.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-navy-900">
                2. Plain-English AI Intake
              </h2>
              <p className="mt-2">
                If you use the optional plain-English intake box, the text you
                submit is sent to our server and forwarded to the OpenAI API
                solely to extract structured workload parameters. Do not include
                passwords, API keys, or sensitive customer PII in the
                description box.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-navy-900">
                3. Saved &amp; Shareable Reports
              </h2>
              <p className="mt-2">
                When you click &ldquo;Share Report&rdquo; or save a report via
                email, we store the workload parameters and deterministic cost
                calculation in our PostgreSQL database (hosted on Supabase).
                Public report URLs (<code>/results/[id]</code>) contain only
                workload volumes, model selections, and savings figures.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-navy-900">
                4. Email &amp; Lead Information
              </h2>
              <p className="mt-2">
                If you submit your email address, company name, role, or spend
                band to receive a report copy or request a Meterline call, that
                information is stored in a separate private table and is{" "}
                <strong>never</strong> exposed on public report URLs or in
                Open Graph metadata.
              </p>
            </section>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
