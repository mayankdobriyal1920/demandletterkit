// lib/paddle.ts — Server-side Paddle client for checkout, webhooks, and entitlements
import crypto from "crypto";

/** Paddle API base URL */
const PADDLE_API = "https://api.paddle.com";

/** Price ID to Plan Tier mapping */
export const PRICE_TO_PLAN: Record<string, import("@/lib/license").PlanTier> = {
  [process.env.PADDLE_PRICE_CASE_KIT ?? ""]: "case-kit",
  [process.env.PADDLE_PRICE_CASE_PLUS ?? ""]: "case-plus",
  [process.env.PADDLE_PRICE_BUSINESS_PRO_MONTHLY ?? ""]: "business-pro",
  [process.env.PADDLE_PRICE_BUSINESS_PRO_ANNUAL ?? ""]: "business-pro-annual",
};

/** Plan tier to Paddle price ID (server-side only — never expose to client) */
export const PLAN_TO_PRICE: Record<string, string | undefined> = {
  "case-kit": process.env.PADDLE_PRICE_CASE_KIT,
  "case-plus": process.env.PADDLE_PRICE_CASE_PLUS,
  "business-pro": process.env.PADDLE_PRICE_BUSINESS_PRO_MONTHLY,
  "business-pro-annual": process.env.PADDLE_PRICE_BUSINESS_PRO_ANNUAL,
};

/**
 * Resolve a plan tier to its Paddle price ID.
 * Returns null when the plan is unknown or its price env var is unset.
 */
export function priceIdForPlan(plan: string): string | null {
  const priceId = PLAN_TO_PRICE[plan];
  return priceId ? priceId : null;
}

/** Subscription interval to billing cycle */
export const PRICE_TO_INTERVAL: Record<string, "once" | "month" | "year"> = {
  [process.env.PADDLE_PRICE_CASE_KIT ?? ""]: "once",
  [process.env.PADDLE_PRICE_CASE_PLUS ?? ""]: "once",
  [process.env.PADDLE_PRICE_BUSINESS_PRO_MONTHLY ?? ""]: "month",
  [process.env.PADDLE_PRICE_BUSINESS_PRO_ANNUAL ?? ""]: "year",
};

/**
 * Create a Paddle checkout session (server-only).
 * Returns the checkout URL to redirect/overlay the user.
 */
export async function createCheckoutSession(params: {
  priceId: string;
  customerEmail?: string;
  customData?: Record<string, string>;
  successUrl?: string;
  cancelUrl?: string;
}): Promise<{ url: string; sessionId: string }> {
  const apiKey = process.env.PADDLE_API_KEY;
  if (!apiKey) throw new Error("PADDLE_API_KEY not configured");

  const body = {
    items: [{ price_id: params.priceId, quantity: 1 }],
    customer: params.customerEmail ? { email: params.customerEmail } : undefined,
    custom_data: params.customData ?? {},
    success_url: params.successUrl ?? `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/success`,
    cancel_url: params.cancelUrl ?? `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/cancelled`,
  };

  const res = await fetch(`${PADDLE_API}/transactions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(`Paddle checkout failed: ${res.status} ${JSON.stringify(error)}`);
  }

  const data = await res.json();
  // Paddle returns { data: { id, checkout: { url } } }
  return {
    sessionId: data.data?.id ?? "",
    url: data.data?.checkout?.url ?? "",
  };
}

/**
 * Verify a Paddle webhook signature.
 * Paddle Billing format: "ts=<timestamp>;h1=<hmac>" (semicolon-separated).
 * The HMAC-SHA256 is computed over `${timestamp}:${rawBody}` with the
 * destination's signing secret as the key.
 */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string
): boolean {
  const secret = process.env.PADDLE_WEBHOOK_SECRET;
  if (!secret) throw new Error("PADDLE_WEBHOOK_SECRET not configured");

  const trimmedSecret = secret.trim();
  const parts = signatureHeader.split(";").map((p) => p.trim());
  const tsPart = parts.find((p) => p.startsWith("ts="));
  const h1Part = parts.find((p) => p.startsWith("h1="));
  if (!tsPart || !h1Part) return false;

  const ts = tsPart.slice(3);
  const h1 = h1Part.slice(3);

  // Optional replay protection: Paddle retries with fresh signatures,
  // so a 5-minute window is safe for live traffic.
  const now = Math.floor(Date.now() / 1000);
  const tsNum = parseInt(ts, 10);
  if (!Number.isFinite(tsNum) || now - tsNum > 300) return false;

  const signedPayload = `${ts}:${rawBody}`;
  const expected = crypto
    .createHmac("sha256", trimmedSecret)
    .update(signedPayload)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "hex");
  const h1Buf = Buffer.from(h1, "hex");
  if (expectedBuf.length !== h1Buf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, h1Buf);
}

/**
 * Parse and validate a Paddle webhook event.
 * Returns the parsed event or null if invalid.
 */
export function parseWebhookEvent(rawBody: string): {
  eventType: string;
  data: Record<string, unknown>;
  eventId: string;
} | null {
  try {
    const payload = JSON.parse(rawBody) as {
      event_type?: unknown;
      data?: unknown;
      meta?: { event_id?: unknown } | null;
    };
    // Paddle webhook format: { event_type, data, meta: { event_id } }
    const eventId = payload.meta?.event_id;
    if (
      typeof payload.event_type !== "string" ||
      payload.event_type.trim() === "" ||
      typeof payload.data !== "object" ||
      payload.data === null ||
      Array.isArray(payload.data) ||
      typeof eventId !== "string" ||
      eventId.trim() === "" ||
      eventId.trim() !== eventId
    ) {
      return null;
    }

    return {
      eventType: payload.event_type,
      data: payload.data as Record<string, unknown>,
      eventId,
    };
  } catch {
    return null;
  }
}

/**
 * Extract entitlement info from a completed transaction.
 *
 * NOTE (webhook payloads): Paddle webhooks nest the price under
 * `items[].price.id` — the flat `items[].price_id` only exists in REST API
 * responses. Read both. The customer arrives as `customer_id` only; fetch
 * the email via the API when needed (see webhook handler).
 */
export function extractEntitlementFromTransaction(data: Record<string, unknown>): {
  priceId: string | null;
  customerId: string | null;
  customerEmail: string | null;
  customData: Record<string, string> | null;
  subscriptionId: string | null;
  status: string | null;
} | null {
  const items = data.items as Array<Record<string, unknown>> | undefined;
  if (!items || items.length === 0) return null;

  const item = items[0];
  const price = item.price as Record<string, unknown> | undefined;
  const priceId =
    (item.price_id as string | undefined) ?? (price?.id as string | undefined);

  const subscriptionId = data.subscription_id as string | undefined;
  const status = data.status as string | undefined;
  const customerId = data.customer_id as string | undefined;
  const customer = data.customer as Record<string, unknown> | undefined;
  const customerEmail = customer?.email as string | undefined;
  const customData = data.custom_data as Record<string, string> | undefined;

  return {
    priceId: priceId ?? null,
    customerId: customerId ?? null,
    customerEmail: customerEmail ?? null,
    customData: customData ?? null,
    subscriptionId: subscriptionId ?? null,
    status: status ?? null,
  };
}

/** Map Paddle price ID to plan tier and case expiry (for one-time) */
export function priceIdToEntitlement(priceId: string): {
  plan: import("@/lib/license").PlanTier;
  interval: "once" | "month" | "year";
  caseExpSeconds?: number; // 90 days for one-time case kits
} | null {
  const plan = PRICE_TO_PLAN[priceId];
  const interval = PRICE_TO_INTERVAL[priceId];
  if (!plan || !interval) return null;

  const now = Math.floor(Date.now() / 1000);
  const caseExpSeconds = interval === "once" ? now + 90 * 24 * 60 * 60 : undefined;

  return { plan, interval, caseExpSeconds };
}