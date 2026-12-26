# Product Metrics — TokenTrim by Meterline

## North Star Metric
**Qualified High-Savings Reports Generated per Week** (completed calculations identifying **≥$500/month** in savings).
*Why:* TokenTrim is a periodic audit and lead-generation tool—most teams run it a few times a year, so Daily Active Users (DAU) is the wrong metric. High-savings reports directly measure both real user value delivered and Meterline's qualified pipeline.

## Three Input Metrics That Drive It
1. **Analyzer Completion Rate:** `%` of `/analyze` visitors who submit a valid workload and generate a report (measures friction in plain-English intake and manual form editing).
2. **Report-to-Lead Conversion Rate:** `%` of completed reports where the user enters their email to save the report or request a Meterline call (measures trust in the math and recommendations).
3. **Public Share Rate:** `%` of completed reports shared via `/results/[publicId]` (measures viral growth loop within engineering teams and communities).

## What We Would Instrument First
1. Server-side event logging on `POST /api/reports` (report created, total baseline spend, total monthly savings—no PII).
2. Server-side event logging on `POST /api/leads` (lead captured, spend band, high-savings flag).
3. Client-side funnel events on `/analyze` (`intake_submitted`, `intake_fallback_manual`, `calculation_completed`, `share_clicked`).

## What Number Would Make Us Change Direction
If **Analyzer Completion Rate drops below 25%** or **Report-to-Lead Conversion stays below 5%** after 200+ reports, users either don't trust the model downgrade recommendations or find token estimation too tedious—prompting us to prioritize CSV usage import from OpenAI/Anthropic billing exports over manual/plain-English entry.
