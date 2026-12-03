// lib/rate-limit.ts — In-memory rate limiter with optional Redis/Upstash backing
// For production, replace with Upstash Redis or similar distributed store.

import { headers } from "next/headers";

interface RateLimitOptions {
  /** Max requests allowed in the window */
  limit: number;
  /** Window in seconds */
  window: number;
  /** Key prefix for namespacing */
  prefix?: string;
}

/** In-memory store (works for single-instance; use Redis for multi-instance) */
const memoryStore = new Map<string, { count: number; resetAt: number }>();

/** Clean up expired entries periodically */
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, value] of memoryStore.entries()) {
      if (value.resetAt < now) memoryStore.delete(key);
    }
  }, 60_000);
}

/**
 * Check and increment rate limit.
 * Returns { success: boolean; limit: number; remaining: number; reset: number; retryAfter?: number }
 */
export async function rateLimit(
  identifier: string,
  options: RateLimitOptions
): Promise<{
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}> {
  const { limit, window, prefix = "rl" } = options;
  const key = `${prefix}:${identifier}`;
  const now = Date.now();
  const windowMs = window * 1000;

  const entry = memoryStore.get(key);

  if (!entry || entry.resetAt < now) {
    memoryStore.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, limit, remaining: limit - 1, reset: Math.ceil((now + windowMs) / 1000) };
  }

  if (entry.count >= limit) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    return { success: false, limit, remaining: 0, reset: Math.ceil(entry.resetAt / 1000), retryAfter };
  }

  entry.count += 1;
  return { success: true, limit, remaining: limit - entry.count, reset: Math.ceil(entry.resetAt / 1000) };
}

/**
 * Get client identifier from request (IP + user agent hash).
 * For authenticated routes, use user ID instead.
 */
export async function getClientIdentifier(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "unknown";
  const ua = h.get("user-agent") ?? "unknown";
  // Simple hash of UA for additional entropy
  let hash = 0;
  for (let i = 0; i < ua.length; i++) hash = (hash * 31 + ua.charCodeAt(i)) >>> 0;
  return `${ip}:${hash.toString(36)}`;
}

/** Pre-configured rate limiters for common endpoints */
export const rateLimiters = {
  /** Export endpoints — stricter */
  export: (id: string) => rateLimit(id, { limit: 10, window: 60, prefix: "export" }),
  /** Checkout — strict */
  checkout: (id: string) => rateLimit(id, { limit: 5, window: 300, prefix: "checkout" }),
  /** Contact form — moderate */
  contact: (id: string) => rateLimit(id, { limit: 3, window: 300, prefix: "contact" }),
  /** Auth endpoints — strict */
  auth: (id: string) => rateLimit(id, { limit: 10, window: 300, prefix: "auth" }),
  /** Download endpoints */
  download: (id: string) => rateLimit(id, { limit: 20, window: 60, prefix: "download" }),
  /** Preview API — moderate */
  preview: (id: string) => rateLimit(id, { limit: 30, window: 60, prefix: "preview" }),
  /** Default API */
  api: (id: string) => rateLimit(id, { limit: 60, window: 60, prefix: "api" }),
};