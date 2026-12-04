import { describe, expect, it, vi, beforeEach } from "vitest";
import crypto from "crypto";

describe("verifyWebhookSignature (Paddle Billing format)", () => {
  beforeEach(() => {
    vi.stubEnv("PADDLE_WEBHOOK_SECRET", "test-secret");
    vi.resetModules();
  });

  async function loadVerifier() {
    const mod = await import("@/lib/paddle");
    return mod.verifyWebhookSignature;
  }

  function sign(secret: string, body: string, ts = Math.floor(Date.now() / 1000)) {
    const h1 = crypto.createHmac("sha256", secret).update(`${ts}:${body}`).digest("hex");
    return { header: `ts=${ts};h1=${h1}`, ts };
  }

  it("accepts a valid Paddle signature (semicolon format, h1, ts:body)", async () => {
    const verify = await loadVerifier();
    const body = JSON.stringify({ event_type: "transaction.completed", data: { id: "txn_1" } });
    const { header } = sign("test-secret", body);
    expect(verify(body, header)).toBe(true);
  });

  it("rejects a signature made with a different secret", async () => {
    const verify = await loadVerifier();
    const body = JSON.stringify({ event_type: "transaction.completed", data: {} });
    const { header } = sign("wrong-secret", body);
    expect(verify(body, header)).toBe(false);
  });

  it("rejects a tampered body", async () => {
    const verify = await loadVerifier();
    const body = JSON.stringify({ event_type: "transaction.completed", data: {} });
    const { header } = sign("test-secret", body);
    expect(verify(body + " tampered", header)).toBe(false);
  });

  it("rejects headers missing ts or h1", async () => {
    const verify = await loadVerifier();
    const body = "{}";
    expect(verify(body, "ts=123")).toBe(false);
    expect(verify(body, "h1=abc")).toBe(false);
    expect(verify(body, "")).toBe(false);
  });

  it("rejects stale timestamps older than 5 minutes", async () => {
    const verify = await loadVerifier();
    const body = "{}";
    const stale = Math.floor(Date.now() / 1000) - 400;
    const { header } = sign("test-secret", body, stale);
    expect(verify(body, header)).toBe(false);
  });
});

describe("parseWebhookEvent", () => {
  it("uses Paddle's provider event ID", async () => {
    const { parseWebhookEvent } = await import("@/lib/paddle");
    const event = parseWebhookEvent(
      JSON.stringify({
        event_type: "transaction.completed",
        data: { id: "txn_1" },
        meta: { event_id: "evt_1" },
      }),
    );

    expect(event).toEqual({
      eventType: "transaction.completed",
      data: { id: "txn_1" },
      eventId: "evt_1",
    });
  });

  it.each([undefined, "", "   "])(
    "rejects events without a valid provider event ID (%s)",
    async (eventId) => {
      const { parseWebhookEvent } = await import("@/lib/paddle");
      const event = parseWebhookEvent(
        JSON.stringify({
          event_type: "transaction.completed",
          data: { id: "txn_1" },
          meta: eventId === undefined ? {} : { event_id: eventId },
        }),
      );

      expect(event).toBeNull();
    },
  );
});

describe("extractEntitlementFromTransaction (webhook payload shape)", () => {
  async function loadExtractor() {
    vi.stubEnv("PADDLE_WEBHOOK_SECRET", "test-secret");
    vi.resetModules();
    const mod = await import("@/lib/paddle");
    return mod.extractEntitlementFromTransaction;
  }

  it("reads the price id from items[].price.id (webhook shape)", async () => {
    const extract = await loadExtractor();
    // Real Paddle transaction.completed webhook payload shape
    const data = {
      id: "txn_01m8xga7ct610afkbznhnh9wyg",
      items: [
        {
          price: { id: "pri_01m8x2e5dnz170vf0kv4qvhssk", name: "legalletterhub-case-kit" },
          quantity: 1,
          proration: null,
        },
      ],
      customer_id: "ctm_01m815wa2p94w5c55ft4jdqhda",
      status: "completed",
    };
    const result = extract(data);
    expect(result).not.toBeNull();
    expect(result?.priceId).toBe("pri_01m8x2e5dnz170vf0kv4qvhssk");
    expect(result?.customerId).toBe("ctm_01m815wa2p94w5c55ft4jdqhda");
  });

  it("still supports the flat items[].price_id (REST API shape)", async () => {
    const extract = await loadExtractor();
    const data = {
      items: [{ price_id: "pri_flat", quantity: 1 }],
      status: "completed",
    };
    const result = extract(data);
    expect(result?.priceId).toBe("pri_flat");
  });

  it("returns null for transactions without items", async () => {
    const extract = await loadExtractor();
    expect(extract({})).toBeNull();
    expect(extract({ items: [] })).toBeNull();
  });
});
