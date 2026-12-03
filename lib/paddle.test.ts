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
