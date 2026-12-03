import { describe, expect, it } from "vitest";
import { payloadToState } from "@/lib/license/verify";
import type { LicensePayload } from "@/lib/license";

describe("payloadToState", () => {
  it("sets gracePeriod flag for case-kit in grace period", () => {
    const now = Math.floor(Date.now() / 1000);
    const payload: LicensePayload = {
      sub: "test@example.com",
      iss: "legalletterhub",
      aud: "legalletterhub-client",
      plan: "case-kit",
      iat: now - 3600,
      exp: now + 86400,
      ver: 1,
      kid: "key-1",
      pid: "legalletterhub",
      caseExp: now - 100,
    };
    const state = payloadToState(payload);
    expect(state.gracePeriod).toBe(true);
  });

  it("does not set gracePeriod for business-pro", () => {
    const now = Math.floor(Date.now() / 1000);
    const payload: LicensePayload = {
      sub: "test@example.com",
      iss: "legalletterhub",
      aud: "legalletterhub-client",
      plan: "business-pro",
      iat: now - 3600,
      exp: now + 86400,
      ver: 1,
      kid: "key-1",
      pid: "legalletterhub",
      caseExp: now - 100,
    };
    const state = payloadToState(payload);
    expect(state.gracePeriod).toBe(false);
  });

  it("sets revoked to false", () => {
    const now = Math.floor(Date.now() / 1000);
    const payload: LicensePayload = {
      sub: "test@example.com",
      iss: "legalletterhub",
      aud: "legalletterhub-client",
      plan: "case-kit",
      iat: now - 3600,
      exp: now + 86400,
      ver: 1,
      kid: "key-1",
      pid: "legalletterhub",
    };
    const state = payloadToState(payload);
    expect(state.revoked).toBe(false);
  });

  it("includes plan, expiresAt, caseId, seats", () => {
    const now = Math.floor(Date.now() / 1000);
    const payload: LicensePayload = {
      sub: "test@example.com",
      iss: "legalletterhub",
      aud: "legalletterhub-client",
      plan: "case-plus",
      iat: now - 3600,
      exp: now + 86400,
      ver: 1,
      kid: "key-1",
      pid: "legalletterhub",
      caseId: "case-123",
      caseExp: now + 7776000, // 90 days
      seats: 5,
    };
    const state = payloadToState(payload);
    expect(state.plan).toBe("case-plus");
    expect(state.caseId).toBe("case-123");
    expect(state.seats).toBe(5);
    expect(state.expiresAt).toBe(new Date((now + 86400) * 1000).toISOString());
  });
});