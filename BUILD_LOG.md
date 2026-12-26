# Build Log — TokenTrim by Meterline


## Preparation — 2026-12-22
**Hours worked:** 

**Shipped today:** Read and understood the assignment, reviewed the project scope and expected deliverables, and researched provider model availability, official API pricing, caching, batching, and model-selection guidance.

**Learned:** Provider prices and discount terms vary by model and usage mode, so estimates need current source links and explicit assumptions.

**Stuck on:** Turning the assignment into a working product and keeping model/pricing claims verifiable.

**Next:** Initialize the application and implement the core catalog and cost calculation.

## Day 1 — 2026-12-23
**Hours worked:** 4

**Shipped today:** Initialized the Next.js 15, TypeScript, Tailwind, and Vitest project. Built the initial landing page, privacy page, and layout; created the six-provider model catalog and deterministic cost engine with sequential optimization levers.

**Learned:** Applying optimization levers sequentially to the remaining eligible spend helps avoid double-counting savings.

**Stuck on:** The intake, persistence, email, and shareable-report flows still needed to be connected.

**Tomorrow:** Build workload intake and connect the report, lead-capture, and results flows.

## Day 2 — 2026-12-24
**Hours worked:** 4

**Shipped today:** Added plain-English workload extraction and schema validation, multi-workload manual entry with local storage, Supabase report persistence, Resend lead capture, the results dashboard and charts, and public report pages with dynamic Open Graph images.

**Validation:** Ran the test suite (14 tests passed), typecheck, lint, and production build.

**Learned:** Keep AI limited to extracting workload fields; perform cost calculations deterministically and validate inputs at the boundary.

**Stuck on:** Live end-to-end verification still depended on external service credentials and deployment.

**Tomorrow:** Review pricing sources and make any necessary catalog corrections.

## Day 3 — 2026-12-25
**Hours worked:** Brief work; duration not recorded

**Shipped today:** Took Christmas off apart from a brief late-day pricing-source documentation update, recorded in Git at 11:17 PM local time.

**Learned:** Pricing claims should link to provider documentation and distinguish standard, cached, batch, and context-specific rates.

**Stuck on:** Provider pricing and model availability still require a final check close to submission.

**Tomorrow:** Continue pricing verification and finish the free-tier extraction setup.

## Day 4 — 2026-12-26 (continued into 2026-12-27)
**Hours worked:** 5

**Shipped today:** Refreshed model pricing and source documentation; switched plain-English extraction to Groq’s `openai/gpt-oss-20b` through Groq, removed the OpenAI SDK/key requirement, and updated the related setup and privacy documentation. Helped connect Supabase and Resend and debugged report-save and email-delivery behavior. Added an email retry/resend flow that can use a corrected recipient and the existing saved report without inserting a duplicate lead.

**Validation:** By the Dec 27 continuation, all 20 tests passed, and typecheck and lint passed. The production build passed after the Groq change; it was not rerun after the final email-retry change.

**Learned:** Report persistence and email delivery are separate outcomes: a saved report should remain usable when email fails, and retrying should not create duplicate lead records.

**Stuck on:** Live email delivery still needs verification with a recipient permitted by the Resend account. Deployment, Lighthouse checks, screenshots, and real customer conversations remain to be completed.

**Next:** Complete the live end-to-end checks and remaining submission deliverables without inventing results or interview feedback.
