import type { ModelEntry, ProviderId, TaskType } from "@/types/workload";

const VERIFIED_DATE = "2026-12-24";
const PRICING_OVERVIEW_URL =
  "https://developers.openai.com/api/docs/pricing#text-tokens";
const MODEL_SELECTION_URL =
  "https://developers.openai.com/api/docs/guides/model-selection";

export const PROVIDER_META: Record<
  ProviderId,
  { name: string; badgeColor: string; pricingUrl: string }
> = {
  openai: {
    name: "OpenAI",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pricingUrl: PRICING_OVERVIEW_URL,
  },
  anthropic: {
    name: "Anthropic",
    badgeColor: "bg-amber-50 text-amber-800 border-amber-200",
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
  },
  google: {
    name: "Google Gemini",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    pricingUrl: "https://aistudio.google.com/docs/pricing",
  },
  mistral: {
    name: "Mistral",
    badgeColor: "bg-orange-50 text-orange-700 border-orange-200",
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
  },
  deepseek: {
    name: "DeepSeek",
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
  },
  groq: {
    name: "Groq (Open-Weight)",
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
    pricingUrl: "https://console.groq.com/docs/models",
  },
};

export const TASK_TYPE_LABELS: Record<string, string> = {
  chat: "Chat / Support",
  classification: "Classification & Extraction",
  summarization: "Summarization",
  code_generation: "Code Generation",
  rag_qa: "RAG & Q&A",
  agentic: "Agentic / Multi-Step",
};

export const QUALITY_REQ_LABELS: Record<string, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

const GENERAL_TASKS: TaskType[] = [
  "chat",
  "classification",
  "summarization",
  "code_generation",
  "rag_qa",
  "agentic",
];
const TEXT_TASKS: TaskType[] = [
  "chat",
  "classification",
  "summarization",
  "rag_qa",
];

export const MODEL_CATALOG: ModelEntry[] = [
  {
    id: "gpt-6.3-astra",
    provider: "openai",
    displayName: "GPT-6.3 Astra",
    qualityTier: "frontier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "long_context", "prompt_caching"],
    pricing: {
      inputPer1M: 8,
      outputPer1M: 40,
      cacheWritePer1M: 10,
      cacheReadPer1M: 0.4,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      batchAndCacheStack: true,
      longContextThresholdTokens: 272_000,
      longContextPricing: {
        inputPer1M: 16,
        outputPer1M: 60,
        cacheWritePer1M: 20,
        cacheReadPer1M: 0.8,
        batchDiscountPct: 50,
      },
      pricingVerified: true,
    },
    pricingSourceUrl: PRICING_OVERVIEW_URL,
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: MODEL_SELECTION_URL,
    tierRationale:
      "Flagship model for difficult reasoning, coding, and agentic workloads.",
    tradeOffs:
      "High standard rates; long-context rates apply above 272K input tokens. Cached input is priced separately.",
  },
  {
    id: "gpt-6.2-sol",
    provider: "openai",
    displayName: "GPT-6.2 Sol",
    qualityTier: "mid_tier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "long_context", "prompt_caching"],
    pricing: {
      inputPer1M: 2,
      outputPer1M: 10,
      cacheWritePer1M: 2.5,
      cacheReadPer1M: 0.1,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      batchAndCacheStack: true,
      longContextThresholdTokens: 272_000,
      longContextPricing: {
        inputPer1M: 4,
        outputPer1M: 15,
        cacheWritePer1M: 5,
        cacheReadPer1M: 0.2,
        batchDiscountPct: 50,
      },
      pricingVerified: true,
    },
    pricingSourceUrl: PRICING_OVERVIEW_URL,
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: MODEL_SELECTION_URL,
    tierRationale:
      "Strong general-purpose reasoning and coding at a lower cost than the flagship tier.",
    tradeOffs:
      "Long-context rates apply above 272K input tokens; caching and batch eligibility depend on request shape.",
  },
  {
    id: "gpt-6.1-terra",
    provider: "openai",
    displayName: "GPT-6.1 Terra",
    qualityTier: "mid_tier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "long_context", "prompt_caching"],
    pricing: {
      inputPer1M: 1,
      outputPer1M: 5,
      cacheWritePer1M: 1.25,
      cacheReadPer1M: 0.05,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      batchAndCacheStack: true,
      longContextThresholdTokens: 272_000,
      longContextPricing: {
        inputPer1M: 2,
        outputPer1M: 7.5,
        cacheWritePer1M: 2.5,
        cacheReadPer1M: 0.1,
        batchDiscountPct: 50,
      },
      pricingVerified: true,
    },
    pricingSourceUrl: PRICING_OVERVIEW_URL,
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: MODEL_SELECTION_URL,
    tierRationale:
      "A lower-cost GPT-6 option for general reasoning and coding workloads.",
    tradeOffs:
      "Long-context rates apply above 272K input tokens; cached input and cache-write duration affect realized cost.",
  },
  {
    id: "gpt-6-luna",
    provider: "openai",
    displayName: "GPT-6 Luna",
    qualityTier: "small",
    supportedTasks: TEXT_TASKS,
    capabilities: ["fast_latency", "classification"],
    pricing: {
      inputPer1M: 0.1,
      outputPer1M: 0.5,
      cacheWritePer1M: 0.125,
      cacheReadPer1M: 0.01,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      batchAndCacheStack: true,
      longContextThresholdTokens: 272_000,
      longContextPricing: {
        inputPer1M: 0.2,
        outputPer1M: 0.75,
        cacheWritePer1M: 0.25,
        cacheReadPer1M: 0.02,
        batchDiscountPct: 50,
      },
      pricingVerified: true,
    },
    pricingSourceUrl: PRICING_OVERVIEW_URL,
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: MODEL_SELECTION_URL,
    tierRationale:
      "Lowest-cost GPT-6 option for high-volume, bounded text tasks.",
    tradeOffs:
      "Not positioned for the hardest reasoning or coding requests; long-context rates apply above 272K input tokens.",
  },
  {
    id: "claude-fable-5-2",
    provider: "anthropic",
    displayName: "Claude Fable 5.2",
    qualityTier: "frontier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "long_context", "prompt_caching"],
    pricing: {
      inputPer1M: 8,
      outputPer1M: 40,
      cacheWritePer1M: 10,
      cacheReadPer1M: 0.2,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      batchAndCacheStack: true,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://claude.com/pricing#api",
    tierRationale:
      "Anthropic's highest-capability tier for complex reasoning, coding, and long-running agent work.",
    tradeOffs:
      "Premium rates; cache-write TTL and batch eligibility affect realized cost.",
  },
  {
    id: "claude-opus-5-6",
    provider: "anthropic",
    displayName: "Claude Opus 5.6",
    qualityTier: "frontier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "long_context", "prompt_caching"],
    pricing: {
      inputPer1M: 4,
      outputPer1M: 20,
      cacheWritePer1M: 5,
      cacheReadPer1M: 0.2,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      batchAndCacheStack: true,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://claude.com/pricing#api",
    tierRationale:
      "High-capability model with competitive input and output pricing for demanding workloads.",
    tradeOffs:
      "More expensive than mid-tier models; cache-write TTL and batch eligibility affect realized cost.",
  },
  {
    id: "claude-sonnet-5-6",
    provider: "anthropic",
    displayName: "Claude Sonnet 5.6",
    qualityTier: "mid_tier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "prompt_caching"],
    pricing: {
      inputPer1M: 2,
      outputPer1M: 10,
      cacheWritePer1M: 2.5,
      cacheReadPer1M: 0.1,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      batchAndCacheStack: true,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://claude.com/pricing#api",
    tierRationale:
      "Balanced reasoning and coding tier with substantially lower rates than the most capable Claude models.",
    tradeOffs:
      "Not the lowest-cost option for simple tasks; cache-write TTL and batch eligibility affect realized cost.",
  },
  {
    id: "claude-haiku-5-5",
    provider: "anthropic",
    displayName: "Claude Haiku 5.5",
    qualityTier: "small",
    supportedTasks: TEXT_TASKS,
    capabilities: ["fast_latency", "classification", "prompt_caching"],
    pricing: {
      inputPer1M: 0.1,
      outputPer1M: 0.5,
      cacheWritePer1M: 0.125,
      cacheReadPer1M: 0.01,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      batchAndCacheStack: true,
      longContextThresholdTokens: 100_000,
      longContextPricing: {
        inputPer1M: 0.5,
        outputPer1M: 2.5,
        cacheWritePer1M: 0.625,
        cacheReadPer1M: 0.05,
        batchDiscountPct: 50,
      },
      pricingVerified: true,
    },
    pricingSourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://claude.com/pricing#api",
    tierRationale:
      "Cost-efficient Claude model for high-volume classification, summarization, and bounded conversations.",
    tradeOffs:
      "Rates increase above 100K input tokens per request; the estimator treats average input length as representative.",
  },
  {
    id: "gemini-4-carbon",
    provider: "google",
    displayName: "Gemini 4 Carbon",
    qualityTier: "frontier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "long_context", "prompt_caching"],
    pricing: {
      inputPer1M: 4,
      outputPer1M: 20,
      cacheWritePer1M: 4,
      cacheReadPer1M: 0.2,
      minCacheTokens: 4096,
      batchDiscountPct: 50,
      batchAndCacheStack: true,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://aistudio.google.com/docs/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://cloud.google.com/model-garden",
    tierRationale:
      "Highest capability Gemini tier for complex multimodal reasoning and long-context work.",
    tradeOffs:
      "Cached input requires a matching prefix and the 4,096-token minimum; cache-write terms are time-sensitive.",
  },
  {
    id: "gemini-4-neon",
    provider: "google",
    displayName: "Gemini 4 Neon",
    qualityTier: "mid_tier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "long_context", "prompt_caching"],
    pricing: {
      inputPer1M: 3,
      outputPer1M: 15,
      cacheWritePer1M: 3,
      cacheReadPer1M: 0.15,
      minCacheTokens: 4096,
      batchDiscountPct: 50,
      batchAndCacheStack: true,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://aistudio.google.com/docs/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://cloud.google.com/model-garden",
    tierRationale:
      "Balanced Gemini tier for broad reasoning and coding at a lower rate than Carbon.",
    tradeOffs:
      "Cached input requires a matching prefix and the 4,096-token minimum; cache-write terms are time-sensitive.",
  },
  {
    id: "gemini-3.8-flash",
    provider: "google",
    displayName: "Gemini 3.8 Flash",
    qualityTier: "mid_tier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "long_context", "fast_latency"],
    pricing: {
      inputPer1M: 0.75,
      outputPer1M: 3.75,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      minCacheTokens: null,
      batchDiscountPct: 50,
      batchAndCacheStack: true,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://aistudio.google.com/docs/models/gemini-3.8-flash",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://aistudio.google.com/docs/models/gemini-3.8-flash",
    tierRationale:
      "Current stable Flash model positioned for long-horizon coding, agentic workflows, and complex enterprise tasks.",
    tradeOffs:
      "The listed rate is promotional through December 31, 2026; cached-input estimates are omitted because cache storage has a separate hourly charge.",
  },
  {
    id: "gemini-3.1-flash-lite",
    provider: "google",
    displayName: "Gemini 3.1 Flash-Lite",
    qualityTier: "small",
    supportedTasks: TEXT_TASKS,
    capabilities: ["fast_latency", "classification", "prompt_caching"],
    pricing: {
      inputPer1M: 0.25,
      outputPer1M: 1.5,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      minCacheTokens: null,
      batchDiscountPct: 50,
      batchAndCacheStack: true,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://aistudio.google.com/docs/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://cloud.google.com/model-garden",
    tierRationale:
      "Low-cost, fast Gemini tier for high-volume extraction and other bounded text tasks.",
    tradeOffs:
      "Not intended for the most complex reasoning; explicit cache storage has an additional hourly fee and is not included in this estimate.",
  },
  {
    id: "mistral-large-latest",
    provider: "mistral",
    displayName: "Mistral Large 4",
    qualityTier: "frontier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "long_context", "prompt_caching"],
    pricing: {
      inputPer1M: 0.7,
      outputPer1M: 2.1,
      cacheWritePer1M: 0.7,
      cacheReadPer1M: 0.07,
      minCacheTokens: 64,
      batchDiscountPct: 50,
      batchAndCacheStack: false,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://docs.mistral.ai/inference/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://mistral.ai/pricing/",
    tierRationale:
      "Flagship Mistral model with strong general, coding, and reasoning capability.",
    tradeOffs:
      "Catalog uses global inference rates; regional inference has an additional charge. Cache savings require matching prefixes.",
  },
  {
    id: "mistral-small-latest",
    provider: "mistral",
    displayName: "Mistral Small 4",
    qualityTier: "mid_tier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding"],
    pricing: {
      inputPer1M: 0.15,
      outputPer1M: 0.6,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      minCacheTokens: null,
      batchDiscountPct: 50,
      batchAndCacheStack: false,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://docs.mistral.ai/inference/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://mistral.ai/pricing/",
    tierRationale:
      "Lower-cost model for general-purpose tasks where the flagship tier is unnecessary.",
    tradeOffs:
      "Mistral does not list a cached-input rate for this model; this estimate omits caching savings.",
  },
  {
    id: "ministral-3b-latest",
    provider: "mistral",
    displayName: "Ministral 3 (3B)",
    qualityTier: "small",
    supportedTasks: TEXT_TASKS,
    capabilities: ["fast_latency", "classification"],
    pricing: {
      inputPer1M: 0.1,
      outputPer1M: 0.1,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      minCacheTokens: null,
      batchDiscountPct: 50,
      batchAndCacheStack: false,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://docs.mistral.ai/inference/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://mistral.ai/pricing/",
    tierRationale:
      "Smallest listed Mistral tier for simple, high-volume text workloads.",
    tradeOffs:
      "Limited capacity for difficult reasoning and complex generation; global rates are used.",
  },
  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    displayName: "DeepSeek V4 Pro",
    qualityTier: "frontier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "open_weight", "prompt_caching"],
    pricing: {
      inputPer1M: 1.32,
      outputPer1M: 3.96,
      cacheWritePer1M: 1.32,
      cacheReadPer1M: 0.044,
      minCacheTokens: null,
      batchDiscountPct: null,
      batchAndCacheStack: true,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://www.deepseek.com/en/platform/",
    tierRationale:
      "Highest-capability publicly priced DeepSeek tier for demanding reasoning and coding tasks.",
    tradeOffs:
      "Calculator uses peak rates; official off-peak rates are lower, but the app cannot model time-of-day traffic.",
  },
  {
    id: "deepseek-flash",
    provider: "deepseek",
    displayName: "DeepSeek V4.1 Flash",
    qualityTier: "small",
    supportedTasks: TEXT_TASKS,
    capabilities: ["fast_latency", "open_weight", "prompt_caching"],
    pricing: {
      inputPer1M: 0.3,
      outputPer1M: 1.2,
      cacheWritePer1M: 0.3,
      cacheReadPer1M: 0.006,
      minCacheTokens: null,
      batchDiscountPct: null,
      batchAndCacheStack: true,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://www.deepseek.com/en/platform/",
    tierRationale:
      "Low-cost DeepSeek tier for straightforward, high-volume text requests.",
    tradeOffs:
      "Calculator uses peak rates; official off-peak rates are lower, but the app cannot model time-of-day traffic.",
  },
  {
    id: "openai/gpt-oss-120b",
    provider: "groq",
    displayName: "GPT-OSS 120B (Groq)",
    qualityTier: "frontier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "open_weight", "fast_latency", "prompt_caching"],
    pricing: {
      inputPer1M: 0.33,
      outputPer1M: 0.71,
      cacheWritePer1M: 0.33,
      cacheReadPer1M: 0.17,
      minCacheTokens: 0,
      batchDiscountPct: 50,
      batchAndCacheStack: false,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://console.groq.com/docs/models",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://openai.com/index/introducing-gpt-oss/",
    tierRationale:
      "Large open-weight reasoning model hosted by Groq with public token pricing.",
    tradeOffs:
      "Groq batch and prompt-caching discounts do not stack; batch availability and throughput limits apply.",
  },
  {
    id: "openai/gpt-oss-20b",
    provider: "groq",
    displayName: "GPT-OSS 20B (Groq)",
    qualityTier: "mid_tier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "open_weight", "fast_latency", "prompt_caching"],
    pricing: {
      inputPer1M: 0.17,
      outputPer1M: 0.36,
      cacheWritePer1M: 0.17,
      cacheReadPer1M: 0.09,
      minCacheTokens: 0,
      batchDiscountPct: 50,
      batchAndCacheStack: false,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://console.groq.com/docs/models",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://openai.com/index/introducing-gpt-oss/",
    tierRationale:
      "Smaller open-weight reasoning model hosted by Groq, suitable for lower-cost general workloads.",
    tradeOffs:
      "Groq batch and prompt-caching discounts do not stack; batch availability and throughput limits apply.",
  },
  {
    id: "qwen/qwen3.8-27b",
    provider: "groq",
    displayName: "Qwen3.8 27B (Groq Preview)",
    recommendationEligible: false,
    qualityTier: "mid_tier",
    supportedTasks: GENERAL_TASKS,
    capabilities: ["reasoning", "coding", "open_weight", "fast_latency"],
    pricing: {
      inputPer1M: 0.8,
      outputPer1M: 4,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      minCacheTokens: null,
      batchDiscountPct: null,
      batchAndCacheStack: true,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://console.groq.com/docs/models",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://console.groq.com/docs/models",
    tierRationale:
      "Publicly priced hosted Qwen model listed by Groq; included as a preview, not a stable recommendation.",
    tradeOffs:
      "Preview availability and pricing can change; no caching or batch discount is included in this estimate.",
  },
];

export function getModelById(modelId: string): ModelEntry | undefined {
  return MODEL_CATALOG.find((model) => model.id === modelId);
}

export function getModelsByProvider(provider: ProviderId): ModelEntry[] {
  return MODEL_CATALOG.filter((model) => model.provider === provider);
}
