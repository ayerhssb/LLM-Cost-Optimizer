# Retrospective — TokenTrim by Meterline

> Note: This retrospective reflects the actual implementation and engineering trade-offs observed during the build, without fabricating personal anecdotes.

## 1. The hardest bug you hit, and how you found it
During Vitest execution, two cost-engine tests failed because the test assertions assumed prompt caching and batch discounts were calculated on `gpt-4o`'s $1,000/month baseline, whereas the sequential engine first downgraded `gpt-4o` to `mistral-large-latest` ($700/month) and `deepseek-reasoner`. The test failure confirmed that our sequential lever ordering was correctly preventing double-counting, and clarified that lever-specific unit tests must target workloads where the starting model is already the cheapest eligible model for that tier/task. Separately, `next build` failed in the offline sandbox due to `next/font/google` attempting to fetch fonts at build time, which we resolved by switching to a system-first font stack.

## 2. A decision you reversed during the week
Initially, the plan used `next/font/google` (`Inter` and `JetBrains Mono`) for typography. When `next build` failed in an environment without external font network access, we reversed that decision and configured clean system UI and monospace stacks in `tailwind.config.ts` and `src/app/layout.tsx`, making builds faster and 100% deterministic.

## 3. How your intake prompt evolved
An early mental model of structured extraction forced integer defaults for every numeric field. However, when a user writes *"We run a support bot on GPT-4o, about 40k chats a month"*, token lengths are omitted. Forcing the LLM to output integers causes silent hallucination of token counts. We updated `INTAKE_SYSTEM_PROMPT` and `ExtractedWorkloadSchema` to allow `null` for `requestsPerMonth`, `avgInputTokens`, `avgOutputTokens`, `repeatedPrefixPct`, and `batchEligiblePct`, pairing `null` values with `inferredFields` and a `needsReview` badge in the UI.

## 4. How you used AI coding tools
AI coding assistance was used to scaffold the Next.js App Router structure, TypeScript interfaces, Tailwind/Recharts components, and Vitest boilerplate. We did **not** trust AI-generated model pricing or benchmark claims without cross-checking against official provider pricing pages (`PRICING_SOURCES.md`) and benchmark links (`MODEL_TIERS.md`), and we kept all cost math strictly deterministic and verified by unit tests (`npm test`).

## 5. Self-rating (1–10)
- **Discipline:** 8/10 — Maintained phase-by-phase execution with Conventional Commits and automated verification after each milestone.
- **Code quality:** 9/10 — Strict TypeScript, Zod validation at every boundary, zero ESLint warnings, and 14 passing unit tests.
- **Design sense:** 8/10 — Clean navy/teal SaaS aesthetic, clear visual hierarchy, and accessible Recharts visualizations without template bloat.
- **Problem-solving:** 9/10 — Caught and resolved offline font-fetch build failures and non-interactive ESLint CI configuration early.
- **Product thinking:** 8/10 — Separated list-price optimizations from assumed committed-capacity discounts and preserved user trust by never fabricating savings below $50/month.
