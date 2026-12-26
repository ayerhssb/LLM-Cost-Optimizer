# Unit Economics — TokenTrim by Meterline

## Customer Value (LTV)
Meterline sells committed-use LLM API capacity at a 20% discount off list price plus an intelligent routing gateway.
- **Target customer baseline spend:** $8,000/month ($96,000/year) on LLM APIs before optimization.
- **Post-optimization spend routed through Meterline:** Assume 50% reduction from model downgrades/caching/batching → **$4,000/month ($48,000/year)** in Meterline gross billing.
- **Gross Margin:** Assume **22% net gross margin** on committed capacity + routing software fee → **$880/month ($10,560/year)** gross profit per customer.
- **Retention:** Assume 18-month average customer lifetime (5.5% monthly logo churn, offset by usage expansion) → **LTV = $15,840** gross profit per converted customer.

## Customer Acquisition Cost (CAC) by Channel
- **Organic / Hacker News / Community ($0 media spend):** ~15 hours/month of founder/engineer time valued at $100/hr = $1,500/month. If this yields 500 visitors → 100 calculations → 15 leads → 2 paying customers/month, **CAC = $750**.
- **Developer Newsletter Sponsorships (future paid scale):** $1,500/issue yielding ~1,000 visitors → 200 calculations → 30 leads → 3 customers → **CAC = $500**.
- **Infra cost per report:** Groq `openai/gpt-oss-20b` extraction uses the Groq free tier within its provider-enforced limits; over-limit availability or future pricing can change. Supabase + Vercel + Resend free/pro tiers add <$0.05/lead.

## Funnel Conversion Rates Required for Profitability
- **Report Calculated → Email Saved / Call Booked:** **15%** (15 leads per 100 completed reports).
- **Lead (>$1,000/mo savings) → Paying Meterline Customer:** **15%** (2.25 paying customers per 15 leads, or ~2.25% overall report-to-customer).
- **LTV : CAC Ratio:** `$15,840 / $750 = 21.1x`, with **CAC payback < 1 month** ($880/mo gross profit).

## Path to $1M ARR in 18 Months
- **Target:** $1,000,000 ARR = **$83,333 MRR**.
- At **$4,000 MRR** average contract size, Meterline needs **21 active paying customers** (or ~25 customers accounting for smaller $3,300/mo accounts).
- **Required funnel over 18 months:**
  - At 2.25% report-to-customer conversion, **25 customers require ~1,111 qualified calculations** (~62 calculations/month, or ~2/day).
  - With a 25% landing-page-to-calculation rate, that requires **~4,450 targeted visitors** over 18 months (~250 visitors/month).
  - **What must be true:** High-intent traffic (engineering leads actively managing >$2k/mo AI bills), trustworthy math that engineers verify and share internally, and seamless onboarding from a TokenTrim report into a Meterline committed-capacity contract.
