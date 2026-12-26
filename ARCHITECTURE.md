# Architecture — TokenTrim by Meterline

## System Architecture

```mermaid
flowchart TD
  U["User Browser (Next.js App Router + localStorage)"] -->|"1. Plain-English text"| AI["POST /api/extract-workloads"]
  AI -->|"IP rate limit + provider free-tier quota (12s timeout)"| GROQ["Groq openai/gpt-oss-20b"]
  GROQ -->|"JSON validated by Zod"| U
  U -->|"2. Review & edit workloads"| ENG["Deterministic Cost Engine (TypeScript)"]
  ENG -->|"Pure calculation"| DASH["Results Dashboard & Recharts"]
  U -->|"3. Share Report"| REP["POST /api/reports"]
  REP -->|"Server-side recalculation"| SB[("Supabase PostgreSQL: reports")]
  U -->|"4. Email Report (after results)"| LEAD["POST /api/leads"]
  LEAD --> SB_L[("Supabase PostgreSQL: leads")]
  LEAD --> RES["Resend Transactional Email"]
  PUB["Public Visitor /results/[id]"] -->|"Sanitized query (no PII)"| SB
  PUB --> OG["Dynamic OG Image (next/og)"]
```

## Data Flow (Plain-English Input → Final Report)

1. **Intake:** The user enters a plain-English description in `/analyze`. `POST /api/extract-workloads` enforces a per-IP request limit, then calls Groq's free-tier `openai/gpt-oss-20b` model with a 12-second timeout. Groq applies its own free-plan quotas; reaching them returns a manual-entry fallback.
2. **Validation & Review:** The server validates the JSON against `IntakeExtractionResponseSchema` (Zod). Missing numeric fields remain `null` and are flagged as `needsReview` in the UI so the user reviews and edits all fields before calculation.
3. **Deterministic Calculation:** Once all `WorkloadLine` items pass `WorkloadLineSchema`, `calculateCostReport()` computes baseline cost and applies the 5 optimization levers sequentially without double-counting.
4. **Persistence & Sharing:** Clicking **Share Report** sends workloads to `POST /api/reports`, which recomputes results server-side (never trusting client totals), stores them in Supabase `reports`, and returns a short `publicId`.
5. **Lead Capture & Public Separation:** Submitting the post-results email form calls `POST /api/leads`, stores contact details in `leads` linked to `report_id`, and sends an email via Resend. Public routes (`/results/[publicId]` and `opengraph-image.tsx`) pass rows through `sanitizePublicReport()`, guaranteeing email and company name are never exposed.

## Why This Stack

- **Next.js (App Router) + TypeScript:** End-to-end type safety from Zod schemas to API routes and React components, plus built-in `next/og` image generation for shareable link previews.
- **Tailwind CSS + Lucide + Recharts:** Clean, accessible UI without heavy dashboard templates; Recharts provides responsive SVG charts with custom tooltips.
- **Supabase PostgreSQL:** Managed Postgres with JSONB columns for flexible workload snapshots and strict RLS + service-role server access.
- **Vitest + React Testing Library:** Fast, zero-config TypeScript unit testing for the cost engine and validation layer.

## AI Cost & Latency Controls

- **Model choice:** `openai/gpt-oss-20b` is served by Groq and selected to use Groq's free tier rather than paid OpenAI API inference.
- **Input & output bounds:** Description capped at 2,000 characters; `max_tokens: 1200`.
- **Timeout:** `AbortController` aborts Groq calls after 12 seconds and falls back to manual entry.
- **Rate limiting:** 15 requests / 15 min per IP, in addition to the provider's free-tier quotas. Per-process in-memory IP limits are not shared across serverless instances.

## Scaling to 10,000 Reports / Day

1. **Distributed rate limiting:** Replace the in-memory IP map with Upstash Redis so limits are shared across serverless instances.
2. **Database connection pooling & caching:** Use Supabase's Supavisor pooler and add `Cache-Control` / ISR on immutable `/results/[publicId]` pages and OG images.
3. **Async email queue:** Offload Resend email delivery to a lightweight background queue (e.g., Inngest or Vercel Queues) so lead capture responses stay under 100ms.
