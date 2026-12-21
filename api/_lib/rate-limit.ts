import { createHash } from "node:crypto";
import { getSupabase } from "./supabase.js";

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

type Bucket = { count: number; resetAt: number };
const memoryBuckets = new Map<string, Bucket>();

function takeMemoryRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const current = memoryBuckets.get(key);
  if (!current || current.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: Math.ceil(windowMs / 1000) };
  }
  if (current.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }
  current.count += 1;
  return {
    allowed: true,
    retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
  };
}

export async function takeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));
  const hashedKey = createHash("sha256").update(key).digest("hex");

  try {
    const { data, error } = await getSupabase().rpc("bfmc_take_rate_limit", {
      p_key: hashedKey,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });

    if (error) {
      return takeMemoryRateLimit(hashedKey, limit, windowMs);
    }

    return {
      allowed: Boolean(data),
      retryAfterSeconds: windowSeconds,
    };
  } catch {
    return takeMemoryRateLimit(hashedKey, limit, windowMs);
  }
}
