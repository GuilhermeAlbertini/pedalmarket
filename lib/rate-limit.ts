import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

function makeLimit(
  requests: number,
  window: `${number} ${"s" | "m" | "h" | "d"}`
): Ratelimit | null {
  const url   = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Ratelimit({
    redis: new Redis({ url, token }),
    limiter: Ratelimit.slidingWindow(requests, window),
    analytics: false,
  });
}

export const contactLimit  = makeLimit(20, "1 m");
export const emailLimit    = makeLimit(5,  "1 h");
export const listingLimit  = makeLimit(5,  "1 h");
export const cadastroLimit = makeLimit(3,  "1 h");

export async function checkLimit(
  limiter: Ratelimit | null,
  identifier: string
): Promise<boolean> {
  if (!limiter) return true; // sem Redis configurado → permite (dev local)
  const { success } = await limiter.limit(identifier);
  return success;
}
