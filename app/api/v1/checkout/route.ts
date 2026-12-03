// app/api/v1/checkout/route.ts — Create Paddle checkout session (server-only)
import { NextResponse } from "next/server";
import { z } from "zod";
import { createCheckoutSession } from "@/lib/paddle";
import { logRequest, logError } from "@/lib/logger";

const requestSchema = z.object({
  /** Paddle price ID for the plan */
  priceId: z.string().min(1),
  /** Customer email (optional, pre-fills checkout) */
  email: z.string().email().optional(),
  /** Custom data to attach to the transaction */
  customData: z.record(z.string(), z.string()).optional(),
  /** Override success URL */
  successUrl: z.string().url().optional(),
  /** Override cancel URL */
  cancelUrl: z.string().url().optional(),
});

const noStore = { "cache-control": "no-store" } as const;

export async function POST(request: Request) {
  const start = Date.now();
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    logRequest(requestId, "POST", "/api/v1/checkout", 400, Date.now() - start);
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Send a JSON body." } },
      { status: 400, headers: noStore },
    );
  }

  const parsed = requestSchema.safeParse(payload);
  if (!parsed.success) {
    logRequest(requestId, "POST", "/api/v1/checkout", 400, Date.now() - start);
    return NextResponse.json(
      { error: { code: "invalid_request", message: "Invalid checkout parameters." } },
      { status: 400, headers: noStore },
    );
  }

  const { priceId, email, customData, successUrl, cancelUrl } = parsed.data;

  // Validate price ID is one of our known prices
  const validPrices = [
    process.env.PADDLE_PRICE_CASE_KIT,
    process.env.PADDLE_PRICE_CASE_PLUS,
    process.env.PADDLE_PRICE_BUSINESS_PRO_MONTHLY,
    process.env.PADDLE_PRICE_BUSINESS_PRO_ANNUAL,
  ].filter(Boolean);

  if (!validPrices.includes(priceId)) {
    logRequest(requestId, "POST", "/api/v1/checkout", 400, Date.now() - start);
    return NextResponse.json(
      { error: { code: "invalid_price", message: "Unknown price ID." } },
      { status: 400, headers: noStore },
    );
  }

  try {
    const session = await createCheckoutSession({
      priceId,
      customerEmail: email,
      customData: customData ?? {},
      successUrl,
      cancelUrl,
    });

    if (!session.url) {
      throw new Error("Paddle did not return a checkout URL");
    }

    logRequest(requestId, "POST", "/api/v1/checkout", 200, Date.now() - start, {
      priceId,
      sessionId: session.sessionId,
    });

    return NextResponse.json(
      { url: session.url, sessionId: session.sessionId },
      { headers: noStore },
    );
  } catch (error) {
    logError(requestId, error, { path: "/api/v1/checkout", priceId });
    logRequest(requestId, "POST", "/api/v1/checkout", 500, Date.now() - start);
    return NextResponse.json(
      { error: { code: "checkout_failed", message: "Could not create checkout session." } },
      { status: 500, headers: noStore },
    );
  }
}