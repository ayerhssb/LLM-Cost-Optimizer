# Pricing Sources

Prices are USD per 1 million text tokens, checked against provider documentation on **2026-12-24**. The catalog uses standard paid API rates, not negotiated enterprise rates. Unless stated otherwise, the estimator uses global/standard service and does not include taxes, FX, provider-side tools, or discounts that require a separate service tier.

The calculator models text input/output, repeated-prefix caching, and eligible batch traffic. Its cache scenario assumes 90% cache reads and 10% writes on the repeated prefix. This is an estimate, not a guarantee of cache hits. Batch eligibility is supplied by the user. Long-context prices use average input tokens as a representative request size.

## OpenAI

Source: [API pricing](https://developers.openai.com/api/docs/pricing#text-tokens), [prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching), and [model selection](https://developers.openai.com/api/docs/guides/model-selection).

| Model ID | Input | Cached input | 30-minute cache write | Output | Long-context price |
| --- | ---: | ---: | ---: | ---: | --- |
| `gpt-6.3-astra` | $8.00 | $0.40 | $10.00 | $40.00 | Above 272K input tokens: $16 input / $0.80 cached / $20 write / $60 output |
| `gpt-6.2-sol` | $2.00 | $0.10 | $2.50 | $10.00 | Above 272K: $4 input / $0.20 cached / $5 write / $15 output |
| `gpt-6.1-terra` | $1.00 | $0.05 | $1.25 | $5.00 | Above 272K: $2 input / $0.10 cached / $2.50 write / $7.50 output |
| `gpt-6-luna` | $0.10 | $0.01 | $0.125 | $0.50 | Above 272K: $0.20 input / $0.02 cached / $0.25 write / $0.75 output |

- Batch is 50% off standard token rates for the listed models. Batch pricing also discounts cached token rates; the estimator treats batch and cache discounts as stackable for OpenAI.
- A 12-hour cache write costs 2.5× the uncached input price; the catalog models the less expensive 30-minute write (1.25×). The cache write price replaces the regular input price for written tokens; it is not an additive fee.
- Long rates apply to all input and output tokens for a request with more than 272K input tokens, including cached input. The estimator selects this rate when average input tokens exceed the threshold.
- Eligible background completion windows may receive 30% or 40% off on select models. This is not modeled because the form does not capture background-window eligibility.
- Older OpenAI models remain in the provider catalog, but only the models above are included in this assignment's recommendation catalog.

## Anthropic

Source: [Claude API pricing](https://platform.claude.com/docs/en/about-claude/pricing), [models overview and API IDs](https://platform.claude.com/docs/en/models/overview), and [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching).

| Model ID | Input | 5-minute cache write | Cache read | Output |
| --- | ---: | ---: | ---: | ---: |
| `claude-fable-5-2` | $8.00 | $10.00 | $0.20 | $40.00 |
| `claude-opus-5-6` | $4.00 | $5.00 | $0.20 | $20.00 |
| `claude-sonnet-5-6` | $2.00 | $2.50 | $0.10 | $10.00 |
| `claude-haiku-5-5` (up to 100K input tokens) | $0.10 | $0.125 | $0.01 | $0.50 |
| `claude-haiku-5-5` (over 100K input tokens) | $0.50 | $0.625 | $0.05 | $2.50 |

- The 1-hour cache write costs 2× base input. The catalog uses 5-minute writes.
- Message Batches are 50% off and can be combined with prompt-cache discounts; the estimator applies both.
- Haiku 5.5's long-context rate is modeled when average input tokens exceed 100K.
- Pricing and model IDs are first-party Claude API values. Partner-cloud regional pricing and private offers are excluded.

## Google Gemini Developer API

Source: [Gemini API pricing](https://aistudio.google.com/docs/pricing), [model IDs and capabilities](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite), and [model garden pricing](https://cloud.google.com/model-garden/pricing).

| Model ID | Input | Cached input | Output | Notes |
| --- | ---: | ---: | ---: | --- |
| `gemini-4-carbon` | $4.00 | $0.20 | $20.00 | Implicit cache; 95% cached-input discount |
| `gemini-4-neon` | $3.00 | $0.15 | $15.00 | Implicit cache; 95% cached-input discount |
| `gemini-3.8-flash` | $0.75 through Dec 31, 2026 | Not modeled | $3.75 through Dec 31, 2026 | Temporary promotion; standard rates become $1.50 / $7.50 on Jan 1, 2027 |
| `gemini-3.1-flash-lite` | $0.25 | Not modeled | $1.50 | Explicit cache has a separate hourly storage charge |

- Batch is 50% off for eligible paid-tier usage. The estimator applies this with supported cache pricing.
- Gemini 4 implicit caching has a 4,096-token minimum. No explicit-cache storage fee is listed for these models currently. Beginning January 12, 2027, cache writes are priced at 1.25× the service-tier input rate; refresh the catalog when that change takes effect.
- Gemini 3.8 Flash is stable, but its $0.75 / $3.75 standard rates ($0.375 / $1.875 batch rates) are temporary through December 31, 2026; standard rates double on January 1, 2027. The catalog reflects the temporary rates checked December 24. Cache reads have separate hourly storage charges, so the estimator excludes this model's caching lever.
- Flash-Lite's cached input is $0.025 per million text tokens, plus $1 per million cached tokens per hour of storage. The form does not collect cache TTL, so it deliberately omits Flash-Lite cache savings rather than underestimating that fee.
- The invite-only Contributor tier has a 50% discount but permits Google to use prompts and responses to improve products; it is excluded from the standard paid estimate.

## Mistral

Source: [Mistral inference pricing](https://docs.mistral.ai/inference/pricing), [prompt caching](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching), and [batch processing](https://docs.mistral.ai/inference/batch-processing).

| Model ID | Input | Cached input | Output |
| --- | ---: | ---: | ---: |
| `mistral-large-latest` (Large 4) | $0.70 | $0.07 | $2.10 |
| `mistral-small-latest` (Small 4) | $0.15 | Not listed | $0.60 |
| `ministral-3b-latest` (Ministral 3 3B) | $0.10 | Not listed | $0.10 |

- Batch processing is 50% off. The source does not document combining the batch and cached-input discounts, so the estimator treats batch and cache traffic as disjoint.
- Cache reads are generally 10% of standard input price, but the catalog only enables caching where the model's pricing page lists a cached-input rate. Cache blocks are 64 tokens and require matching prompt prefixes.
- The catalog uses global rates. Regional inference adds 10%.

## DeepSeek

Source: [DeepSeek model pricing](https://api-docs.deepseek.com/quick_start/pricing/), [token usage](https://api-docs.deepseek.com/quick_start/token_usage/), and [DeepSeek platform](https://www.deepseek.com/en/platform/).

| Model ID | Input cache miss (peak) | Input cache hit (peak) | Output (peak) |
| --- | ---: | ---: | ---: |
| `deepseek-v4-pro` | $1.32 | $0.044 | $3.96 |
| `deepseek-flash` | $0.30 | $0.006 | $1.20 |

- Off-peak rates are half of peak rates. The API has defined peak windows, but the calculator cannot distribute traffic by time and therefore uses peak rates throughout.
- No batch discount is listed on the official model pricing page.
- `deepseek-flash` is the current API model name. Older V4 Flash aliases are accepted but described as retired aliases by DeepSeek.

## Groq-hosted models

Source: [Groq supported models and pricing](https://console.groq.com/docs/models), [prompt caching](https://console.groq.com/docs/prompt-caching), and [Batch API](https://console.groq.com/docs/batch).

| Model ID | Input | Cached input | Output | Status |
| --- | ---: | ---: | ---: | --- |
| `openai/gpt-oss-120b` | $0.33 | $0.17 | $0.71 | Production |
| `openai/gpt-oss-20b` | $0.17 | $0.09 | $0.36 | Production |
| `qwen/qwen3.8-27b` | $0.80 | Not listed | $4.00 | Preview |

- GPT-OSS prompt caching gives a 50% discount on successful cache hits; cache writes have no additional fee.
- Batch gives 50% off for supported GPT-OSS models. Groq states batch and cache discounts do **not** stack; the calculator treats batch and cache traffic as disjoint.
- Qwen3.8 27B is preview-only and is not included in production model recommendations. No cache or batch discount is assumed for it.
- Legacy Llama model rates shown in third-party pricing summaries are not used; Groq's current model page lists those models as enterprise/contact-sales.

## Estimator scope and limitations

- Prices are list rates, not a promise of availability, account-specific terms, or final billing.
- A single average input size cannot represent a distribution spanning short- and long-context requests.
- The cache-hit ratio (90%), write ratio (10%), batch traffic, and Meterline committed-capacity offer are assumptions. The latter is a 20% assignment assumption, not a provider-confirmed discount.
- The catalog excludes image/audio-specific token and per-minute rates, embeddings, tools/grounding, cache storage where TTL is unknown, private offers, free tiers, negotiated discounts, and preview-only Mistral 5 Nano / Flash.
- Model tier and task assignments are product heuristics, not provider guarantees or independently reproduced benchmarks.
