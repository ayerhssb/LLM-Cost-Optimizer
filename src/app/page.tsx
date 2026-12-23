import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cpu,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const EXAMPLE_LEVERS = [
  {
    label: "Current Spend (GPT-4o, 120k req/mo)",
    amount: "$4,800",
    barWidth: "100%",
    color: "bg-navy-300",
    note: "Baseline list price",
  },
  {
    label: "1. Model Downgrade (to GPT-4o mini / Flash)",
    amount: "-$2,920",
    barWidth: "39%",
    color: "bg-teal-600",
    note: "Matches quality tier for support & tagging",
  },
  {
    label: "2. Prompt Caching (60% repeated system prompt)",
    amount: "-$410",
    barWidth: "30%",
    color: "bg-teal-500",
    note: "Provider-verified cache read pricing",
  },
  {
    label: "3. Batch Processing (nightly jobs)",
    amount: "-$280",
    barWidth: "24%",
    color: "bg-teal-400",
    note: "50% off eligible async traffic",
  },
  {
    label: "4. Intelligent Routing (35% simple queries)",
    amount: "-$150",
    barWidth: "21%",
    color: "bg-emerald-500",
    note: "Optimized monthly spend: $1,040/mo",
  },
];

const PROVIDERS = [
  {
    name: "OpenAI",
    models: "GPT-4o, o3-mini, GPT-4o mini",
    note: "Prompt caching & 50% batch",
  },
  {
    name: "Anthropic",
    models: "Claude 3 Opus, 3.7 Sonnet, 3.5 Haiku",
    note: "Cache write/read & 50% batch",
  },
  {
    name: "Google Gemini",
    models: "Gemini 2.5 Pro, 2.0 Flash, Flash-Lite",
    note: "1M context & 50% batch",
  },
  {
    name: "Mistral",
    models: "Mistral Large, Small, Ministral 3B",
    note: "EU-hosted & 50% batch",
  },
  {
    name: "DeepSeek",
    models: "DeepSeek R1, DeepSeek V3",
    note: "Automatic context caching",
  },
  {
    name: "Groq (Open-Weight)",
    models: "Llama 3.3 70B, Qwen QwQ 32B, Llama 3.1 8B",
    note: "Fast LPU inference & 25% batch",
  },
];

const FAQS = [
  {
    q: "How accurate is this?",
    a: "Every model price, cache discount, and batch rate is sourced directly from official provider pricing pages and verified against published benchmarks. All cost math is 100% deterministic code—never estimated by an LLM.",
  },
  {
    q: "Is my data stored?",
    a: "Your workload form lives in your browser's localStorage while you work. We only store your workload and calculated results in our database if you explicitly save or share a report. Public report URLs never include your email or company name.",
  },
  {
    q: "Do I need an account or API key to use TokenTrim?",
    a: "No. TokenTrim is free and requires no login and no LLM API keys from you. You only enter your email if you want a copy of your report sent to your inbox.",
  },
  {
    q: "How do you avoid double-counting savings?",
    a: "We apply optimization levers strictly sequentially: (1) Model Downgrade, (2) Prompt Caching on the selected model, (3) Batch Pricing on remaining spend, (4) Intelligent Routing on remaining spend, and (5) Meterline Committed Capacity.",
  },
  {
    q: "What is Meterline Committed Capacity?",
    a: "Meterline offers committed-use API capacity at a discount alongside an intelligent routing gateway. In this tool, committed capacity is modeled as an assignment assumption of 20% off remaining list-price spend, clearly separated from provider-direct savings.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-navy-100 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Badge variant="teal" className="mb-4">
                  Free LLM Cost Audit • No Login Required
                </Badge>
                <h1 className="text-4xl font-bold tracking-tight text-navy-950 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
                  Stop Overpaying for LLM APIs.
                </h1>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-navy-600">
                  Most engineering teams pick a frontier model at launch and
                  never revisit it. Describe your workloads in plain English and
                  get a deterministic breakdown of savings from model
                  downgrades, prompt caching, batching, and routing.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href="/analyze"
                    className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-teal-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
                  >
                    Analyze My LLM Costs
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/#how-it-works"
                    className="inline-flex items-center gap-2 rounded-lg border border-navy-200 bg-white px-6 py-3.5 text-base font-semibold text-navy-800 hover:bg-navy-50 transition-colors"
                  >
                    See How It Works
                  </Link>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-navy-500">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2
                      className="h-4 w-4 text-teal-600"
                      aria-hidden="true"
                    />
                    6+ providers &amp; 17 verified models
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2
                      className="h-4 w-4 text-teal-600"
                      aria-hidden="true"
                    />
                    Zero double-counting math
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2
                      className="h-4 w-4 text-teal-600"
                      aria-hidden="true"
                    />
                    Shareable public reports
                  </span>
                </div>
              </div>

              {/* Example Savings Visualization */}
              <div className="lg:col-span-5">
                <Card className="border-navy-200/80 shadow-card-hover">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between border-b border-navy-100 pb-4">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-navy-400">
                          Example Audit
                        </p>
                        <p className="text-sm font-semibold text-navy-900">
                          B2B SaaS Support + Nightly Tagging
                        </p>
                      </div>
                      <Badge variant="teal">78% Saved</Badge>
                    </div>

                    <div className="mt-5 space-y-4">
                      {EXAMPLE_LEVERS.map((item) => (
                        <div key={item.label} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-navy-800">
                              {item.label}
                            </span>
                            <span className="font-mono font-semibold text-navy-900 tabular-nums">
                              {item.amount}
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-navy-100">
                            <div
                              className={`h-full rounded-full ${item.color}`}
                              style={{ width: item.barWidth }}
                            />
                          </div>
                          <p className="text-[11px] text-navy-400">
                            {item.note}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 flex items-center justify-between rounded-lg bg-navy-50 px-4 py-3">
                      <span className="text-xs font-medium text-navy-600">
                        Projected Annual Savings
                      </span>
                      <span className="font-mono text-lg font-bold text-teal-700 tabular-nums">
                        $45,120 / yr
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Section */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
              Built for engineers who verify the math.
            </h2>
            <p className="mt-3 text-navy-600">
              No vague AI guesses. TokenTrim separates plain-English intake from
              deterministic financial modeling.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardContent className="p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-navy-900">
                  Plain-English Workload Intake
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-600">
                  Describe your setup naturally—like &ldquo;40k support chats a
                  month on GPT-4o&rdquo;. We extract structured fields, flag
                  inferred values, and let you edit everything before
                  calculating.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-navy-900">
                  Sequential, Non-Overlapping Math
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-600">
                  We never add percentages blindly. Caching and batch discounts
                  are computed on the recommended model&apos;s remaining spend,
                  in strict sequential order.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-navy-900">
                  Source-Backed Model Tiers
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-600">
                  Every downgrade recommendation is constrained by your task
                  type and quality requirement, with links to official pricing
                  pages and public benchmarks.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-navy-100 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
                How TokenTrim works
              </h2>
              <p className="mt-3 text-navy-600">
                Go from a rough description of your API usage to an
                audit-ready optimization report in under two minutes.
              </p>
            </div>

            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {[
                {
                  step: "01",
                  icon: Cpu,
                  title: "Describe or enter your workloads",
                  desc: "Paste a plain-English summary or add workload lines manually with request volume, token sizes, task type, and quality floor.",
                },
                {
                  step: "02",
                  icon: TrendingDown,
                  title: "Run deterministic lever analysis",
                  desc: "Our cost engine evaluates model downgrades, prompt caching, batch APIs, intelligent routing, and committed capacity sequentially.",
                },
                {
                  step: "03",
                  icon: BarChart3,
                  title: "Compare models & share the report",
                  desc: "Inspect the top 3 model alternatives per workload, view interactive charts, and share a privacy-safe public URL with your team.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="relative rounded-xl border border-navy-100 bg-[#f8fafc] p-6"
                >
                  <span className="font-mono text-xs font-semibold text-teal-700">
                    STEP {item.step}
                  </span>
                  <div className="mt-3 flex items-center gap-2.5">
                    <item.icon
                      className="h-5 w-5 text-navy-800"
                      aria-hidden="true"
                    />
                    <h3 className="font-semibold text-navy-900">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-navy-600">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Supported Providers */}
        <section
          id="providers"
          className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
                6 providers, flagship to smallest
              </h2>
              <p className="mt-2 text-navy-600">
                Centralized pricing catalog verified against official provider
                documentation.
              </p>
            </div>
            <Link
              href="/analyze"
              className="text-sm font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              Compare models in the analyzer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROVIDERS.map((p) => (
              <Card key={p.name} className="hover:shadow-card-hover transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-navy-900">{p.name}</h3>
                    <Badge variant="outline">{p.note}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-navy-600">{p.models}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section
          id="faq"
          className="border-t border-navy-100 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">
              Frequently asked questions
            </h2>
            <div className="mt-8 divide-y divide-navy-100">
              {FAQS.map((faq) => (
                <div key={faq.q} className="py-5">
                  <h3 className="text-base font-semibold text-navy-900">
                    {faq.q}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-600">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>

            {/* Bottom CTA */}
            <div className="mt-12 rounded-2xl bg-navy-900 p-8 text-white sm:p-10">
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-xl font-bold sm:text-2xl">
                    Ready to see your real LLM savings?
                  </h3>
                  <p className="mt-2 text-sm text-navy-200 max-w-lg">
                    Takes 60 seconds. No credit card, no login, and no API keys
                    required.
                  </p>
                </div>
                <Link
                  href="/analyze"
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-teal-500 px-6 py-3 text-sm font-semibold text-navy-950 hover:bg-teal-400 transition-colors"
                >
                  Analyze My LLM Costs
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-navy-300">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Public reports strip email &amp; company name automatically.
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
