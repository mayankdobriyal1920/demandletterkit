import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const state = {
    processedEventIds: new Set<string>(),
    pendingEventId: null as string | null,
    licenseWrites: 0,
  };

  const query = vi.fn(async (statement: string, values?: unknown[]) => {
    if (statement === "BEGIN") {
      state.pendingEventId = null;
      return { rowCount: null };
    }

    if (statement.includes("INSERT INTO processed_webhook_events")) {
      const eventId = values?.[1];
      if (typeof eventId !== "string") {
        throw new Error("Missing provider event ID");
      }
      if (state.processedEventIds.has(eventId)) return { rowCount: 0 };
      state.pendingEventId = eventId;
      return { rowCount: 1 };
    }

    if (statement === "COMMIT") {
      if (state.pendingEventId) {
        state.processedEventIds.add(state.pendingEventId);
      }
      state.pendingEventId = null;
      return { rowCount: null };
    }

    if (statement === "ROLLBACK") {
      state.pendingEventId = null;
      return { rowCount: null };
    }

    if (statement.includes("INSERT INTO licenses")) {
      state.licenseWrites += 1;
    }
    return { rowCount: 1 };
  });

  return {
    state,
    query,
    client: { query, release: vi.fn() },
    headers: vi.fn(
      async () =>
        new Headers({
          "paddle-signature": "valid",
          "x-request-id": "request-1",
        }),
    ),
    verifyWebhookSignature: vi.fn(() => true),
    parseWebhookEvent: vi.fn((rawBody: string) => {
      const payload = JSON.parse(rawBody);
      return {
        eventType: payload.event_type,
        data: payload.data,
        eventId: payload.meta.event_id,
      };
    }),
    extractEntitlementFromTransaction: vi.fn(() => ({
      priceId: "pri_case",
      customerId: "ctm_1",
      customerEmail: "buyer@example.com",
      customData: null,
      subscriptionId: null,
      status: "completed",
    })),
    priceIdToEntitlement: vi.fn(() => ({
      plan: "case-kit",
      interval: "once",
      caseExpSeconds: 1_800_000_000,
    })),
    generateLicenseKey: vi.fn(() => "LLH-TEST-KEY"),
    hashLicenseKey: vi.fn(() => "hashed-license-key"),
    signLicenseToken: vi.fn(async () => "signed-token"),
    sendPurchaseConfirmation: vi.fn(async () => ({ success: true })),
    logger: { warn: vi.fn(), info: vi.fn() },
    logRequest: vi.fn(),
    logError: vi.fn(),
    logSecurityEvent: vi.fn(),
  };
});

vi.mock("next/headers", () => ({ headers: mocks.headers }));
vi.mock("@/lib/paddle", () => ({
  verifyWebhookSignature: mocks.verifyWebhookSignature,
  parseWebhookEvent: mocks.parseWebhookEvent,
  extractEntitlementFromTransaction: mocks.extractEntitlementFromTransaction,
  priceIdToEntitlement: mocks.priceIdToEntitlement,
}));
vi.mock("@/lib/server/license", () => ({
  generateLicenseKey: mocks.generateLicenseKey,
  hashLicenseKey: mocks.hashLicenseKey,
  signLicenseToken: mocks.signLicenseToken,
}));
vi.mock("@/lib/server/db", () => ({
  getPool: () => ({ connect: async () => mocks.client }),
}));
vi.mock("@/lib/email", () => ({
  sendPurchaseConfirmation: mocks.sendPurchaseConfirmation,
}));
vi.mock("@/lib/logger", () => ({
  logger: mocks.logger,
  logRequest: mocks.logRequest,
  logError: mocks.logError,
  logSecurityEvent: mocks.logSecurityEvent,
}));

import { POST } from "./route";

describe("Paddle webhook idempotency", () => {
  beforeEach(() => {
    mocks.state.processedEventIds.clear();
    mocks.state.pendingEventId = null;
    mocks.state.licenseWrites = 0;
    vi.clearAllMocks();
  });

  it("does not repeat license creation or email for a retried provider event", async () => {
    const body = JSON.stringify({
      event_type: "transaction.completed",
      data: { id: "txn_1" },
      meta: { event_id: "evt_1" },
    });
    const makeRequest = () =>
      new Request("https://legalletterhub.test/api/v1/webhooks/paddle", {
        method: "POST",
        body,
      });

    const first = await POST(makeRequest());
    const retry = await POST(makeRequest());

    expect(first.status).toBe(200);
    expect(retry.status).toBe(200);
    expect(mocks.state.licenseWrites).toBe(1);
    expect(mocks.sendPurchaseConfirmation).toHaveBeenCalledOnce();
    expect(mocks.signLicenseToken).toHaveBeenCalledOnce();
  });
});
