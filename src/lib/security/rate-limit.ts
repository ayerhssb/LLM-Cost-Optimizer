interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const ipBuckets = new Map<string, RateLimitBucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const existing = ipBuckets.get(key);

  if (!existing || now >= existing.resetAt) {
    ipBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: maxRequests - existing.count,
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

// Daily AI spend tracker (server-side hard cap, default $5.00/day)
interface DailySpendState {
  dateKey: string;
  spentUsd: number;
}

let dailySpend: DailySpendState = {
  dateKey: new Date().toISOString().slice(0, 10),
  spentUsd: 0,
};

// Conservative reservation per call before knowing exact token usage
const ESTIMATED_MAX_CALL_COST_USD = 0.005;

export function getDailySpendCapUsd(): number {
  const envVal = Number(process.env.AI_DAILY_SPEND_CAP_USD);
  if (Number.isFinite(envVal) && envVal > 0 && envVal <= 5) {
    return envVal;
  }
  return 5.0;
}

function resetIfNewDay() {
  const today = new Date().toISOString().slice(0, 10);
  if (dailySpend.dateKey !== today) {
    dailySpend = { dateKey: today, spentUsd: 0 };
  }
}

export function canSpendAiBudget(): {
  allowed: boolean;
  spentUsd: number;
  capUsd: number;
} {
  resetIfNewDay();
  const capUsd = getDailySpendCapUsd();
  return {
    allowed: dailySpend.spentUsd + ESTIMATED_MAX_CALL_COST_USD <= capUsd,
    spentUsd: dailySpend.spentUsd,
    capUsd,
  };
}

export function recordAiTokenSpend(
  promptTokens: number,
  completionTokens: number
): number {
  resetIfNewDay();
  // gpt-4o-mini list pricing: $0.15 / 1M input, $0.60 / 1M output
  const cost =
    (promptTokens * 0.15) / 1_000_000 + (completionTokens * 0.6) / 1_000_000;
  dailySpend.spentUsd += cost;
  return dailySpend.spentUsd;
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headers.get("x-real-ip") || "unknown";
}
