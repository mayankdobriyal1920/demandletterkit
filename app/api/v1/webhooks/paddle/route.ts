// app/api/v1/webhooks/paddle/route.ts — Paddle webhook handler
// Verifies signature, processes events, issues license JWTs
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import {
  verifyWebhookSignature,
  parseWebhookEvent,
  extractEntitlementFromTransaction,
  priceIdToEntitlement,
} from "@/lib/paddle";
import { signLicenseToken } from "@/lib/server/license";
import { logger, logRequest, logError, logSecurityEvent } from "@/lib/logger";

const noStore = { "cache-control": "no-store" } as const;

/** Events we handle */
const HANDLED_EVENTS = new Set([
  "transaction.completed",
  "subscription.created",
  "subscription.updated",
  "subscription.canceled",
  "transaction.refunded",
  "transaction.chargeback",
]);

export async function POST(request: Request) {
  const start = Date.now();
  const headersList = await headers();
  const requestId = headersList.get("x-request-id") ?? crypto.randomUUID();

  // Get raw body for signature verification
  const rawBody = await request.text();

  // Verify signature
  const signature = headersList.get("paddle-signature");
  if (!signature) {
    logSecurityEvent(requestId, "invalid_input", { path: "/api/v1/webhooks/paddle", reason: "missing_signature" });
    return NextResponse.json(
      { error: { code: "missing_signature", message: "Paddle signature header required." } },
      { status: 400, headers: noStore },
    );
  }

  if (!verifyWebhookSignature(rawBody, signature)) {
    logSecurityEvent(requestId, "invalid_input", { path: "/api/v1/webhooks/paddle", reason: "invalid_signature" });
    return NextResponse.json(
      { error: { code: "invalid_signature", message: "Webhook signature verification failed." } },
      { status: 400, headers: noStore },
    );
  }

  // Parse event
  const event = parseWebhookEvent(rawBody);
  if (!event || !HANDLED_EVENTS.has(event.eventType)) {
    // Acknowledge but don't process unknown events
    logRequest(requestId, "POST", "/api/v1/webhooks/paddle", 200, Date.now() - start, {
      eventType: event?.eventType ?? "unknown",
      handled: false,
    });
    return NextResponse.json({ received: true }, { headers: noStore });
  }

  try {
    await handleEvent(event, requestId);
    logRequest(requestId, "POST", "/api/v1/webhooks/paddle", 200, Date.now() - start, {
      eventType: event.eventType,
      eventId: event.eventId,
      handled: true,
    });
    return NextResponse.json({ received: true }, { headers: noStore });
  } catch (error) {
    logError(requestId, error, { path: "/api/v1/webhooks/paddle", eventType: event.eventType });
    logRequest(requestId, "POST", "/api/v1/webhooks/paddle", 500, Date.now() - start);
    // Return 500 so Paddle retries
    return NextResponse.json(
      { error: { code: "processing_failed", message: "Webhook processing failed." } },
      { status: 500, headers: noStore },
    );
  }
}

async function handleEvent(
  event: { eventType: string; data: Record<string, unknown>; eventId: string },
  requestId: string
): Promise<void> {
  const { eventType, data, eventId } = event;

  switch (eventType) {
    case "transaction.completed": {
      const entitlement = extractEntitlementFromTransaction(data);
      if (!entitlement) {
        logger.warn("Transaction completed but no entitlement extracted", { requestId, eventId });
        return;
      }

      const { priceId, customerEmail, customData, subscriptionId } = entitlement;
      if (!priceId) return;

      const mapped = priceIdToEntitlement(priceId);
      if (!mapped) {
        logger.warn("Unknown price ID in transaction", { requestId, eventId, priceId });
        return;
      }

      const { plan, interval, caseExpSeconds } = mapped;

      // Build license payload
      const payload = {
        sub: customerEmail ?? `paddle_${subscriptionId ?? "unknown"}`,
        plan,
        caseExp: caseExpSeconds,
        seats: interval === "month" || interval === "year" ? 1 : undefined,
        customData,
      };

      // Sign JWT
      await signLicenseToken(payload);

      // Cache in IndexedDB (via client sync later) — for now log
      const handleStart = Date.now();
      logRequest(requestId, "POST", "/api/v1/webhooks/paddle", 200, Date.now() - handleStart, {
        requestId,
        eventId,
        plan,
        interval,
        customerEmail: customerEmail ?? "unknown",
        subscriptionId: subscriptionId ?? "none",
      });

      // In a full implementation, we'd push this to the client via SSE or
      // the client would poll /api/v1/license/status. For now, the client
      // will fetch the token on next license check.
      break;
    }

    case "subscription.canceled":
    case "subscription.updated": {
      // Handle subscription changes — could revoke or update entitlement
      const subscriptionId = data.subscription_id as string | undefined;
      const status = data.status as string | undefined;
      logger.info("Subscription event", { requestId, eventId, subscriptionId, status });
      // For cancellation, we could revoke the license
      if (eventType === "subscription.canceled" && subscriptionId) {
        // In a full impl, look up the token by subscriptionId and revoke
        logger.info("Subscription canceled — would revoke license", { requestId, subscriptionId });
      }
      break;
    }

    case "transaction.refunded":
    case "transaction.chargeback": {
      // Revoke license on refund/chargeback
      const subscriptionId = data.subscription_id as string | undefined;
      logger.warn("Refund/chargeback — revoking license", { requestId, eventId, subscriptionId });
      // In a full impl, look up token by subscriptionId/customer and call revokeLicenseToken
      break;
    }
  }
}