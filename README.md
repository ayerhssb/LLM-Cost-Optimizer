# TokenTrim by Meterline — LLM Cost Optimizer

TokenTrim is a free SaaS web application built for engineering teams, founders, and AI product builders who want to cut monthly LLM API bills without guesswork. Users describe their workloads in plain English (or enter them manually) and receive a deterministic, source-backed cost optimization report covering model downgrades, prompt caching, batch processing, intelligent routing, and committed capacity.

- **Deployed URL:** `https://llm-cost-optimizer-xi-steel.vercel.app/`

## Screenshots

### Landing Page

![TokenTrim landing page](docs/screenshots/landing.png)

### Workload Analyzer

![Analyzer with a plain-English workload prompt](docs/screenshots/analyzer1.png)

![Analyzer with extracted workloads ready for review](docs/screenshots/analyzer2.png)

### Results

![Cost report summary and charts](docs/screenshots/result1.png)

![Workload recommendations and model alternatives](docs/screenshots/result2.png)

### Save and Email Report

![Lead capture form before saving a report](docs/screenshots/notif1.png)

![Saved report and email confirmation with recipient redacted](docs/screenshots/notif2.png)

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

In PowerShell, copy the example file into the project root:

```powershell
Copy-Item .env.example .env.local
```

Open `.env.local` in the project root and set:

```env
GROQ_API_KEY=gsk_your_real_key_here
```

Create a Groq account, then create/copy an API key from [GroqCloud API Keys](https://console.groq.com/keys). Keep the key private: do not add `NEXT_PUBLIC_` to its name, paste it into source code, commit `.env.local`, or share it in chat. `.env.local` is git-ignored. Restart the dev server after changing environment variables.

The app uses Groq's `openai/gpt-oss-20b` through the Groq API for plain-English extraction. Groq's free plan has provider-enforced rate and usage limits that can change; extraction falls back to the manual form when those limits are reached. No OpenAI API key or OpenAI API billing is used for extraction. If Groq is not configured, manual entry and cost calculations still work.

Other optional integrations:

| Variable | Required | Where to get it |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional (save/share reports) | Supabase Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional (save/share reports) | Supabase Project Settings → API (server-only) |
| `RESEND_API_KEY` | Optional (email delivery) | [Resend API Keys](https://resend.com/api-keys) |
| `RESEND_FROM_EMAIL` | Optional (email delivery) | Verified sender domain in Resend |
| `NEXT_PUBLIC_APP_URL` | Recommended | `http://localhost:3000` locally or your Vercel URL |

Run the database migration in `supabase/migrations/001_initial_schema.sql` against your Supabase PostgreSQL instance.

### 3. Run locally

```bash
npm run dev
```

### 4. Run tests, typecheck, and lint

```bash
npm test
npm run typecheck
npm run lint
```

## Decisions (5 Key Engineering Trade-offs)

1. **Next.js App Router + TypeScript for unified full-stack delivery:** Keeping the frontend, API routes (`/api/extract-workloads`, `/api/reports`, `/api/leads`), and dynamic Open Graph image generation (`opengraph-image.tsx`) in one typed codebase eliminates CORS overhead and keeps server-only secrets (`GROQ_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`) strictly out of the client bundle.
2. **Strict separation between AI intake and deterministic cost math:** Groq's free-tier `openai/gpt-oss-20b` is used exclusively to parse plain-English descriptions into a Zod-validated schema where missing numbers remain `null`. All financial math, model eligibility filtering, and lever sequencing run in pure TypeScript (`src/lib/engine/cost-engine.ts`), making results 100% reproducible and unit-testable.
3. **Sequential lever application to prevent double-counting:** Optimization levers are applied in a strict order: (1) Model Downgrade → (2) Prompt Caching → (3) Batch Pricing → (4) Intelligent Routing → (5) Meterline Committed Capacity. Each lever operates only on the remaining eligible spend of the active recommended model.
4. **Centralized, source-linked model catalog (`src/lib/models/catalog.ts`):** Every model price, cache rate, batch discount, and quality tier is stored in one typed catalog with official URLs and verification dates, rather than scattered across UI components.
5. **Graceful degradation when external keys are absent:** If Groq, Supabase, or Resend keys are missing or fail, the app never blocks the user from entering workloads manually, viewing calculated results, or keeping form state in `localStorage`.
