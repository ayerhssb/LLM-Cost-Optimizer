import { ModelEntry, ProviderId } from "@/types/workload";

export const PROVIDER_META: Record<
  ProviderId,
  { name: string; badgeColor: string; pricingUrl: string }
> = {
  openai: {
    name: "OpenAI",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pricingUrl: "https://openai.com/api/pricing/",
  },
  anthropic: {
    name: "Anthropic",
    badgeColor: "bg-amber-50 text-amber-800 border-amber-200",
    pricingUrl: "https://www.anthropic.com/pricing#anthropic-api",
  },
  google: {
    name: "Google Gemini",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
  },
  mistral: {
    name: "Mistral",
    badgeColor: "bg-orange-50 text-orange-700 border-orange-200",
    pricingUrl: "https://mistral.ai/technology/#pricing",
  },
  deepseek: {
    name: "DeepSeek",
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
  },
  groq: {
    name: "Groq (Open-Weight)",
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
    pricingUrl: "https://groq.com/pricing/",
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

const VERIFIED_DATE = "2026-12-23";

export const MODEL_CATALOG: ModelEntry[] = [
  // ==================== OPENAI ====================
  {
    id: "gpt-4o",
    provider: "openai",
    displayName: "GPT-4o",
    qualityTier: "frontier",
    supportedTasks: [
      "chat",
      "classification",
      "summarization",
      "code_generation",
      "rag_qa",
      "agentic",
    ],
    capabilities: ["vision", "tool_calling", "structured_outputs"],
    pricing: {
      inputPer1M: 2.5,
      outputPer1M: 10.0,
      cacheWritePer1M: 2.5,
      cacheReadPer1M: 1.25,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://openai.com/api/pricing/",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://lmarena.ai/leaderboard",
    tierRationale:
      "Consistently top-ranked multimodal frontier model on LMSYS Chatbot Arena across chat, coding, and instruction following.",
    tradeOffs: "Higher per-token cost than mid-tier or small models.",
  },
  {
    id: "o3-mini",
    provider: "openai",
    displayName: "OpenAI o3-mini",
    qualityTier: "mid_tier",
    supportedTasks: ["code_generation", "agentic", "classification", "rag_qa"],
    capabilities: ["reasoning", "tool_calling", "structured_outputs"],
    pricing: {
      inputPer1M: 1.1,
      outputPer1M: 4.4,
      cacheWritePer1M: 1.1,
      cacheReadPer1M: 0.55,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://openai.com/api/pricing/",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://openai.com/index/openai-o3-mini/",
    tierRationale:
      "Strong STEM, coding, and structured reasoning performance at less than half the cost of GPT-4o.",
    tradeOffs:
      "Reasoning tokens add latency; not ideal for ultra-low-latency simple chat.",
  },
  {
    id: "gpt-4o-mini",
    provider: "openai",
    displayName: "GPT-4o mini",
    qualityTier: "small",
    supportedTasks: [
      "chat",
      "classification",
      "summarization",
      "code_generation",
      "rag_qa",
    ],
    capabilities: ["vision", "tool_calling", "structured_outputs"],
    pricing: {
      inputPer1M: 0.15,
      outputPer1M: 0.6,
      cacheWritePer1M: 0.15,
      cacheReadPer1M: 0.075,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://openai.com/api/pricing/",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://openai.com/index/gpt-4o-mini-advancing-cost-efficient-intelligence/",
    tierRationale:
      "Scores 82.0% on MMLU and handles classification, summarization, and standard support chat reliably at 94% lower cost than GPT-4o.",
    tradeOffs:
      "Weaker on deep multi-step agentic planning or complex codebase refactoring.",
  },

  // ==================== ANTHROPIC ====================
  {
    id: "claude-3-opus-20240229",
    provider: "anthropic",
    displayName: "Claude 3 Opus",
    qualityTier: "frontier",
    supportedTasks: [
      "chat",
      "classification",
      "summarization",
      "code_generation",
      "rag_qa",
      "agentic",
    ],
    capabilities: ["vision", "tool_calling", "long_context"],
    pricing: {
      inputPer1M: 15.0,
      outputPer1M: 75.0,
      cacheWritePer1M: 18.75,
      cacheReadPer1M: 1.5,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://www.anthropic.com/pricing#anthropic-api",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://www.anthropic.com/claude",
    tierRationale:
      "Anthropic's high-cost flagship tier; rarely cost-effective compared to Claude 3.7 Sonnet for most workloads.",
    tradeOffs: "Very expensive ($15/$75 per 1M); slower throughput.",
  },
  {
    id: "claude-3-7-sonnet-20250219",
    provider: "anthropic",
    displayName: "Claude 3.7 Sonnet",
    qualityTier: "frontier",
    supportedTasks: [
      "chat",
      "classification",
      "summarization",
      "code_generation",
      "rag_qa",
      "agentic",
    ],
    capabilities: ["vision", "tool_calling", "extended_thinking"],
    pricing: {
      inputPer1M: 3.0,
      outputPer1M: 15.0,
      cacheWritePer1M: 3.75,
      cacheReadPer1M: 0.3,
      minCacheTokens: 1024,
      batchDiscountPct: 50,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://www.anthropic.com/pricing#anthropic-api",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://www.anthropic.com/news/claude-3-7-sonnet",
    tierRationale:
      "Leading SWE-bench Verified and agentic coding model; frontier-grade quality at 5x lower cost than Opus.",
    tradeOffs: "Higher output token cost ($15/1M) than GPT-4o or Gemini 2.5 Pro.",
  },
  {
    id: "claude-3-5-haiku-20241022",
    provider: "anthropic",
    displayName: "Claude 3.5 Haiku",
    qualityTier: "small",
    supportedTasks: [
      "chat",
      "classification",
      "summarization",
      "code_generation",
      "rag_qa",
    ],
    capabilities: ["tool_calling", "fast_latency"],
    pricing: {
      inputPer1M: 0.8,
      outputPer1M: 4.0,
      cacheWritePer1M: 1.0,
      cacheReadPer1M: 0.08,
      minCacheTokens: 2048,
      batchDiscountPct: 50,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://www.anthropic.com/pricing#anthropic-api",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://www.anthropic.com/claude/haiku",
    tierRationale:
      "Fast, compact Anthropic model suited for classification, extraction, and low-latency support replies.",
    tradeOffs:
      "More expensive than GPT-4o mini or Gemini 2.0 Flash; 2,048-token minimum for prompt caching.",
  },

  // ==================== GOOGLE GEMINI ====================
  {
    id: "gemini-2.5-pro",
    provider: "google",
    displayName: "Gemini 2.5 Pro",
    qualityTier: "frontier",
    supportedTasks: [
      "chat",
      "classification",
      "summarization",
      "code_generation",
      "rag_qa",
      "agentic",
    ],
    capabilities: ["vision", "tool_calling", "1m_context", "reasoning"],
    pricing: {
      inputPer1M: 1.25,
      outputPer1M: 10.0,
      cacheWritePer1M: 1.25,
      cacheReadPer1M: 0.3125,
      minCacheTokens: 32768,
      batchDiscountPct: 50,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://lmarena.ai/leaderboard",
    tierRationale:
      "Top-tier frontier reasoning and 1M-token context performance at half the input price of GPT-4o.",
    tradeOffs:
      "Context caching requires a high minimum prefix (32,768 tokens) for explicit caching.",
  },
  {
    id: "gemini-2.0-flash",
    provider: "google",
    displayName: "Gemini 2.0 Flash",
    qualityTier: "mid_tier",
    supportedTasks: [
      "chat",
      "classification",
      "summarization",
      "code_generation",
      "rag_qa",
      "agentic",
    ],
    capabilities: ["vision", "tool_calling", "1m_context"],
    pricing: {
      inputPer1M: 0.1,
      outputPer1M: 0.4,
      cacheWritePer1M: 0.1,
      cacheReadPer1M: 0.025,
      minCacheTokens: 32768,
      batchDiscountPct: 50,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://deepmind.google/technologies/gemini/flash/",
    tierRationale:
      "High-throughput mid-tier workhorse with strong multimodal and RAG accuracy at $0.10/$0.40 per 1M tokens.",
    tradeOffs:
      "Less capable on subtle multi-step coding or complex reasoning than Gemini 2.5 Pro.",
  },
  {
    id: "gemini-2.0-flash-lite",
    provider: "google",
    displayName: "Gemini 2.0 Flash-Lite",
    qualityTier: "small",
    supportedTasks: ["chat", "classification", "summarization", "rag_qa"],
    capabilities: ["1m_context", "fast_latency"],
    pricing: {
      inputPer1M: 0.075,
      outputPer1M: 0.3,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      minCacheTokens: null,
      batchDiscountPct: 50,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://ai.google.dev/gemini-api/docs/models#gemini-2.0-flash-lite",
    tierRationale:
      "Google's most cost-efficient model for high-volume classification, tagging, and short summarization.",
    tradeOffs:
      "No prompt caching support; not recommended for complex code generation or agentic loops.",
  },

  // ==================== MISTRAL ====================
  {
    id: "mistral-large-latest",
    provider: "mistral",
    displayName: "Mistral Large",
    qualityTier: "frontier",
    supportedTasks: [
      "chat",
      "classification",
      "summarization",
      "code_generation",
      "rag_qa",
      "agentic",
    ],
    capabilities: ["tool_calling", "multilingual"],
    pricing: {
      inputPer1M: 2.0,
      outputPer1M: 6.0,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      minCacheTokens: null,
      batchDiscountPct: 50,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://mistral.ai/technology/#pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://mistral.ai/news/mistral-large-2407/",
    tierRationale:
      "Mistral's flagship model with strong multilingual and code capabilities.",
    tradeOffs:
      "No published prompt caching discount; slightly behind GPT-4o/Claude 3.7 on agentic coding.",
  },
  {
    id: "mistral-small-latest",
    provider: "mistral",
    displayName: "Mistral Small",
    qualityTier: "mid_tier",
    supportedTasks: [
      "chat",
      "classification",
      "summarization",
      "code_generation",
      "rag_qa",
    ],
    capabilities: ["tool_calling", "multilingual"],
    pricing: {
      inputPer1M: 0.1,
      outputPer1M: 0.3,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      minCacheTokens: null,
      batchDiscountPct: 50,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://mistral.ai/technology/#pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://mistral.ai/news/mistral-small-3/",
    tierRationale:
      "Strong European-hosted mid-tier model for RAG, classification, and standard chat at $0.10/$0.30 per 1M.",
    tradeOffs: "No prompt caching discount.",
  },
  {
    id: "ministral-3b-latest",
    provider: "mistral",
    displayName: "Ministral 3B",
    qualityTier: "small",
    supportedTasks: ["classification", "summarization", "chat"],
    capabilities: ["fast_latency"],
    pricing: {
      inputPer1M: 0.04,
      outputPer1M: 0.04,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      minCacheTokens: null,
      batchDiscountPct: 50,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://mistral.ai/technology/#pricing",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://mistral.ai/news/ministraux/",
    tierRationale:
      "Ultra-cheap edge-class model ($0.04/$0.04 per 1M) ideal for simple classification and routing.",
    tradeOffs:
      "Limited world knowledge and reasoning; best restricted to classification and short summaries.",
  },

  // ==================== DEEPSEEK ====================
  {
    id: "deepseek-reasoner",
    provider: "deepseek",
    displayName: "DeepSeek R1 (Reasoner)",
    qualityTier: "frontier",
    supportedTasks: ["code_generation", "agentic", "rag_qa", "classification"],
    capabilities: ["reasoning", "context_caching"],
    pricing: {
      inputPer1M: 0.55,
      outputPer1M: 2.19,
      cacheWritePer1M: 0.55,
      cacheReadPer1M: 0.14,
      minCacheTokens: 64,
      batchDiscountPct: null,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://api-docs.deepseek.com/news/news250120/",
    tierRationale:
      "Frontier-grade math, coding, and reasoning (competitive with OpenAI o1/o3-mini) at a fraction of Western frontier pricing.",
    tradeOffs:
      "No batch API discount; higher latency due to chain-of-thought; data residency considerations for regulated teams.",
  },
  {
    id: "deepseek-chat",
    provider: "deepseek",
    displayName: "DeepSeek V3 (Chat)",
    qualityTier: "mid_tier",
    supportedTasks: [
      "chat",
      "classification",
      "summarization",
      "code_generation",
      "rag_qa",
    ],
    capabilities: ["tool_calling", "context_caching"],
    pricing: {
      inputPer1M: 0.27,
      outputPer1M: 1.1,
      cacheWritePer1M: 0.27,
      cacheReadPer1M: 0.07,
      minCacheTokens: 64,
      batchDiscountPct: null,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://api-docs.deepseek.com/news/news1226/",
    tierRationale:
      "671B MoE model delivering near-frontier chat and coding performance at $0.27/$1.10 per 1M with automatic context caching.",
    tradeOffs: "No batch API discount.",
  },

  // ==================== GROQ (HOSTED OPEN-WEIGHT) ====================
  {
    id: "llama-3.3-70b-versatile",
    provider: "groq",
    displayName: "Llama 3.3 70B (Groq)",
    qualityTier: "mid_tier",
    supportedTasks: [
      "chat",
      "classification",
      "summarization",
      "code_generation",
      "rag_qa",
    ],
    capabilities: ["tool_calling", "open_weight", "fast_latency"],
    pricing: {
      inputPer1M: 0.59,
      outputPer1M: 0.79,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      minCacheTokens: null,
      batchDiscountPct: 25,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://groq.com/pricing/",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://huggingface.co/meta-llama/Llama-3.3-70B-Instruct",
    tierRationale:
      "Open-weight 70B model matching Llama 3.1 405B on many benchmarks with ultra-fast LPU inference.",
    tradeOffs:
      "No prompt caching; 25% batch discount (smaller than OpenAI/Anthropic 50%).",
  },
  {
    id: "qwen-qwq-32b",
    provider: "groq",
    displayName: "Qwen QwQ 32B (Groq)",
    qualityTier: "mid_tier",
    supportedTasks: ["code_generation", "rag_qa", "classification", "agentic"],
    capabilities: ["reasoning", "open_weight", "fast_latency"],
    pricing: {
      inputPer1M: 0.29,
      outputPer1M: 0.39,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      minCacheTokens: null,
      batchDiscountPct: 25,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://groq.com/pricing/",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://qwenlm.github.io/blog/qwq-32b/",
    tierRationale:
      "Compact open-weight reasoning model delivering strong math and code accuracy at $0.29/$0.39 per 1M.",
    tradeOffs: "Outputs verbose reasoning tokens; no prompt caching.",
  },
  {
    id: "llama-3.1-8b-instant",
    provider: "groq",
    displayName: "Llama 3.1 8B Instant (Groq)",
    qualityTier: "small",
    supportedTasks: ["chat", "classification", "summarization", "rag_qa"],
    capabilities: ["open_weight", "fast_latency"],
    pricing: {
      inputPer1M: 0.05,
      outputPer1M: 0.08,
      cacheWritePer1M: null,
      cacheReadPer1M: null,
      minCacheTokens: null,
      batchDiscountPct: 25,
      pricingVerified: true,
    },
    pricingSourceUrl: "https://groq.com/pricing/",
    lastVerified: VERIFIED_DATE,
    tierSourceUrl: "https://huggingface.co/meta-llama/Llama-3.1-8B-Instruct",
    tierRationale:
      "Sub-second open-weight 8B model at $0.05/$0.08 per 1M, ideal for high-volume classification and simple extraction.",
    tradeOffs: "Weaker on complex reasoning or nuanced multi-turn coding.",
  },
];

export function getModelById(modelId: string): ModelEntry | undefined {
  return MODEL_CATALOG.find((m) => m.id === modelId);
}

export function getModelsByProvider(provider: ProviderId): ModelEntry[] {
  return MODEL_CATALOG.filter((m) => m.provider === provider);
}
