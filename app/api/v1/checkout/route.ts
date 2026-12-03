// app/api/v1/checkout/route.ts — Create Paddle checkout session (server-only)
// The client sends a plan tier; the server resolves the price ID from its own
// env vars. Price IDs are never trusted from the client.
import { NextResponse } from "next/server";
import { z } from "zod";
import { createCheckoutSession, priceIdForPlan } from "@/lib/paddle";
import { logRequest, logError } from "@/lib/logger";

const requestSchema = z.object({
  /** Plan tier to purchase — resolved to a price ID server-side */
  plan: z.enum(["case-kit", "case-plus", "business-pro", "business-pro-annual"]),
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

  const { plan, email, customData, successUrl, cancelUrl } = parsed.data;

  // Resolve plan tier → price ID server-side
  const priceId = priceIdForPlan(plan);
  if (!priceId) {
    // Server env var for this plan is not configured — a deploy issue, not user error
    logRequest(requestId, "POST", "/api/v1/checkout", 503, Date.now() - start, { plan });
    return NextResponse.json(
      { error: { code: "plan_not_configured", message: "This plan is not available yet. Please try again soon." } },
      { status: 503, headers: noStore },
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
      plan,
      sessionId: session.sessionId,
    });

    return NextResponse.json(
      { url: session.url, sessionId: session.sessionId },
      { headers: noStore },
    );
  } catch (error) {
    logError(requestId, error, { path: "/api/v1/checkout", plan });
    logRequest(requestId, "POST", "/api/v1/checkout", 500, Date.now() - start);
    return NextResponse.json(
      { error: { code: "checkout_failed", message: "Could not create checkout session." } },
      { status: 500, headers: noStore },
    );
  }
}
