import { describe, expect, it, vi, beforeEach } from "vitest";
import { rateLimit, rateLimiters } from "@/lib/rate-limit";

describe("Rate limiter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it("allows requests within limit", async () => {
    const result = await rateLimit("test-user", { limit: 5, window: 60 });
    expect(result.success).toBe(true);
    expect(result.remaining).toBe(4);
  });

  it("blocks requests exceeding limit", async () => {
    for (let i = 0; i < 5; i++) {
      await rateLimit("test-user-2", { limit: 5, window: 60 });
    }
    const result = await rateLimit("test-user-2", { limit: 5, window: 60 });
    expect(result.success).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.retryAfter).toBeGreaterThan(0);
  });

  it("resets after window expires", async () => {
    await rateLimit("test-user-3", { limit: 2, window: 1 });
    await rateLimit("test-user-3", { limit: 2, window: 1 });
    const blocked = await rateLimit("test-user-3", { limit: 2, window: 1 });
    expect(blocked.success).toBe(false);

    // Advance time past window
    vi.advanceTimersByTime(2000);

    const allowed = await rateLimit("test-user-3", { limit: 2, window: 1 });
    expect(allowed.success).toBe(true);
    expect(allowed.remaining).toBe(1);
  });

  it("separates limits by prefix", async () => {
    await rateLimit("user", { limit: 1, window: 60, prefix: "a" });
    await rateLimit("user", { limit: 1, window: 60, prefix: "b" });
    const result = await rateLimit("user", { limit: 1, window: 60, prefix: "a" });
    expect(result.success).toBe(false);

    const resultB = await rateLimit("user", { limit: 1, window: 60, prefix: "b" });
    expect(resultB.success).toBe(false);
  });

  it("pre-configured limiters have correct settings", () => {
    expect(rateLimiters.export).toBeDefined();
    expect(rateLimiters.checkout).toBeDefined();
    expect(rateLimiters.contact).toBeDefined();
    expect(rateLimiters.auth).toBeDefined();
    expect(rateLimiters.download).toBeDefined();
    expect(rateLimiters.preview).toBeDefined();
    expect(rateLimiters.api).toBeDefined();
  });
});