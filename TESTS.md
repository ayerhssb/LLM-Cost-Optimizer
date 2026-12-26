# Automated Tests — TokenTrim by Meterline

All automated tests run with Vitest via:

```bash
npm test
```

## Test Suite Overview (14 Tests across 3 Files)

| File | Test # | What It Covers |
| --- | --- | --- |
| `tests/cost-engine.test.ts` | 1 | Current monthly cost calculation from published per-1M token prices |
| `tests/cost-engine.test.ts` | 2 | Model downgrade savings when quality requirement allows cheaper tier |
| `tests/cost-engine.test.ts` | 3 | Prompt caching savings and minimum cache token gate enforcement |
| `tests/cost-engine.test.ts` | 4 | Batch pricing savings applied only to batch-eligible traffic |
| `tests/cost-engine.test.ts` | 5 | Intelligent routing savings for `good_enough` workloads |
| `tests/cost-engine.test.ts` | 6 | Sequential lever ordering proving zero double-counting |
| `tests/cost-engine.test.ts` | 7 | Empty workload list handling |
| `tests/cost-engine.test.ts` | 8 | Aggregation across multiple workloads |
| `tests/cost-engine.test.ts` | 9 | Zero requests handling without NaN or division errors |
| `tests/cost-engine.test.ts` | 10 | Unsupported/unknown model handling without fabricating savings |
| `tests/intake-validation.test.ts` | 11 | Valid LLM extraction JSON with nullable missing fields |
| `tests/intake-validation.test.ts` | 12 | Malformed JSON and out-of-schema LLM output rejection |
| `tests/intake-validation.test.ts` | 13 | Invalid manual workload input rejection via Zod |
| `tests/privacy.test.ts` | 14 | Public report sanitization stripping email, company name, role, and internal ID |

## Execution Commands

- Run all tests once: `npm test`
- Watch mode: `npm run test:watch`
- Type check: `npm run typecheck`
- Lint: `npm run lint`
