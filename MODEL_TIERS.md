# Model Quality Tiers

The recommendation engine uses three product tiers: `frontier`, `mid_tier`, and `small`. These are workload-selection heuristics, not standardized benchmark rankings or guarantees of equivalent output quality. Prices and official model IDs are maintained in [`src/lib/models/catalog.ts`](./src/lib/models/catalog.ts); source details and estimator assumptions are in [`PRICING_SOURCES.md`](./PRICING_SOURCES.md).

## Frontier

Selected for workloads marked `must stay frontier`:

- **GPT-6.3 Astra** (`gpt-6.3-astra`, OpenAI) — all six task types; [OpenAI model selection](https://developers.openai.com/api/docs/guides/model-selection).
- **Claude Fable 5.2** (`claude-fable-5-2`, Anthropic) — all six task types; demanding reasoning and long-horizon agentic work, [Anthropic model overview](https://platform.claude.com/docs/en/models/overview).
- **Claude Opus 5.6** (`claude-opus-5-6`, Anthropic) — all six task types; long-running agentic coding and knowledge work, [Anthropic model overview](https://platform.claude.com/docs/en/models/overview).
- **Gemini 4 Carbon** (`gemini-4-carbon`, Google) — all six task types; [Gemini API pricing and model details](https://aistudio.google.com/docs/pricing).
- **Mistral Large 4** (`mistral-large-latest`, Mistral API alias) — all six task types; [Mistral model page](https://docs.mistral.ai/models/mistral-large-4-0).
- **DeepSeek V4 Pro** (`deepseek-v4-pro`, DeepSeek) — all six task types; [DeepSeek model pricing](https://api-docs.deepseek.com/quick_start/pricing/).
- **GPT-OSS 120B** (`openai/gpt-oss-120b`, Groq) — all six task types; [Groq model page](https://console.groq.com/docs/model/openai/gpt-oss-120b).

## Mid-tier

Eligible when the user selects `good enough is fine`:

- **GPT-6.2 Sol** (`gpt-6.2-sol`) and **GPT-6.1 Terra** (`gpt-6.1-terra`, OpenAI) — all six task types; [OpenAI model selection](https://developers.openai.com/api/docs/guides/model-selection).
- **Claude Sonnet 5.6** (`claude-sonnet-5-6`, Anthropic) — all six task types; [Anthropic model overview](https://platform.claude.com/docs/en/models/overview).
- **Gemini 4 Neon** (`gemini-4-neon`, Google) — all six task types; [Gemini API pricing and model details](https://aistudio.google.com/docs/pricing).
- **Gemini 3.8 Flash** (`gemini-3.8-flash`, Google) — all six task types; latest stable Flash, with a temporary price promotion through December 31, 2026; [Gemini model page](https://aistudio.google.com/docs/models/gemini-3.8-flash).
- **Mistral Small 4** (`mistral-small-latest`, Mistral API alias) — all six task types; [Mistral model page](https://docs.mistral.ai/models/mistral-small-4-0-26-03).
- **GPT-OSS 20B** (`openai/gpt-oss-20b`, Groq) — all six task types; [Groq supported models](https://console.groq.com/docs/models).
- **Qwen3.8 27B** (`qwen/qwen3.8-27b`, Groq) — all six task types, but listed as **preview** and should be treated as evaluation-only; [Groq supported models](https://console.groq.com/docs/models).

## Small

Eligible when the user selects `cheapest that works` and as routing targets:

- **GPT-6 Luna** (`gpt-6-luna`, OpenAI) — chat, classification, summarization, and RAG Q&A; [OpenAI model selection](https://developers.openai.com/api/docs/guides/model-selection).
- **Claude Haiku 5.5** (`claude-haiku-5-5`, Anthropic) — chat, classification, summarization, and RAG Q&A; high-volume latency-sensitive work, [Anthropic model overview](https://platform.claude.com/docs/en/models/overview).
- **Gemini 3.1 Flash-Lite** (`gemini-3.1-flash-lite`, Google) — chat, classification, summarization, and RAG Q&A; [Gemini model page](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite).
- **Ministral 3 (3B)** (`ministral-3b-latest`, Mistral API alias) — chat, classification, summarization, and RAG Q&A; [Mistral model page](https://docs.mistral.ai/models/ministral-3-3b-25-12).
- **DeepSeek V4.1 Flash** (`deepseek-flash`, DeepSeek) — chat, classification, summarization, and RAG Q&A; [DeepSeek model pricing](https://api-docs.deepseek.com/quick_start/pricing/).

## Assignment and coverage notes

1. The engine allows all task types for the frontier and mid-tier entries above, and excludes `code_generation` and `agentic` from small-tier entries. These are conservative routing defaults; teams should validate candidate models against their own evaluations.
2. DeepSeek currently exposes two publicly priced API models in the source used here; it does not have a separate public mid-tier entry in this catalog.
3. This is a curated text-workload catalog, not an exhaustive listing of each provider's API. Audio, image generation, embeddings, moderation-only models, limited-access models, and contact-sales-only prices are excluded.
4. Qwen3.8 27B appears only as a Groq preview and is not suitable as a stable production recommendation.
5. Tier assignment is based on provider positioning and task suitability, not on a claim that benchmark scores are directly comparable across providers.
