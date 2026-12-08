/**
 * Tests for the in-memory rate-limit pattern used across API routes.
 * We test the logic in isolation — extracted to a pure helper.
 */

type RateLimitRecord = { count: number; firstAt: number };

function checkAndIncrement(
  map: Map<string, RateLimitRecord>,
  key: string,
  now: number,
  windowMs: number,
  maxCount: number
): { blocked: boolean } {
  const rec = map.get(key);
  if (rec && now - rec.firstAt < windowMs && rec.count >= maxCount) {
    return { blocked: true };
  }
  map.set(key, {
    count:   (rec && now - rec.firstAt < windowMs ? rec.count : 0) + 1,
    firstAt: rec && now - rec.firstAt < windowMs ? rec.firstAt : now,
  });
  return { blocked: false };
}

describe("in-memory rate limiter", () => {
  const WINDOW = 3_600_000; // 1 hour
  const MAX = 5;

  test("first request is never blocked", () => {
    const map = new Map<string, RateLimitRecord>();
    expect(checkAndIncrement(map, "1.2.3.4", Date.now(), WINDOW, MAX).blocked).toBe(false);
  });

  test("exactly MAX requests are allowed", () => {
    const map = new Map<string, RateLimitRecord>();
    const now = Date.now();
    for (let i = 0; i < MAX; i++) {
      expect(checkAndIncrement(map, "1.2.3.4", now, WINDOW, MAX).blocked).toBe(false);
    }
  });

  test("MAX+1 request is blocked", () => {
    const map = new Map<string, RateLimitRecord>();
    const now = Date.now();
    for (let i = 0; i < MAX; i++) checkAndIncrement(map, "1.2.3.4", now, WINDOW, MAX);
    expect(checkAndIncrement(map, "1.2.3.4", now, WINDOW, MAX).blocked).toBe(true);
  });

  test("window expiry resets the counter", () => {
    const map = new Map<string, RateLimitRecord>();
    const start = 1_000_000;
    for (let i = 0; i < MAX; i++) checkAndIncrement(map, "1.2.3.4", start, WINDOW, MAX);

    // Advance time past the window
    const after = start + WINDOW + 1;
    expect(checkAndIncrement(map, "1.2.3.4", after, WINDOW, MAX).blocked).toBe(false);
  });

  test("different IPs have independent counters", () => {
    const map = new Map<string, RateLimitRecord>();
    const now = Date.now();
    for (let i = 0; i < MAX; i++) checkAndIncrement(map, "1.2.3.4", now, WINDOW, MAX);

    // Different IP should not be blocked
    expect(checkAndIncrement(map, "5.6.7.8", now, WINDOW, MAX).blocked).toBe(false);
  });

  test("count increments correctly within window", () => {
    const map = new Map<string, RateLimitRecord>();
    const now = Date.now();
    checkAndIncrement(map, "1.2.3.4", now, WINDOW, MAX);
    checkAndIncrement(map, "1.2.3.4", now + 100, WINDOW, MAX);
    checkAndIncrement(map, "1.2.3.4", now + 200, WINDOW, MAX);
    expect(map.get("1.2.3.4")!.count).toBe(3);
  });

  test("serial/check route limit: 30 req/min", () => {
    const map = new Map<string, RateLimitRecord>();
    const now = Date.now();
    const SERIAL_MAX = 30;
    const SERIAL_WIN = 60_000;
    for (let i = 0; i < SERIAL_MAX; i++) {
      checkAndIncrement(map, "1.2.3.4", now, SERIAL_WIN, SERIAL_MAX);
    }
    expect(checkAndIncrement(map, "1.2.3.4", now, SERIAL_WIN, SERIAL_MAX).blocked).toBe(true);
  });
});
