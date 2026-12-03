// lib/license/verify.ts — client-side Ed25519 token verification
import { verifyAsync } from "@noble/ed25519";
import type { LicensePayload, LicenseState } from "@/lib/license";

/** Grace period in seconds (90 days for case-kit/case-plus) */
const GRACE_PERIOD_SECONDS = 90 * 24 * 60 * 60;

/** Check if a plan has a grace period */
function hasGracePeriod(plan: string): boolean {
  return plan === "case-kit" || plan === "case-plus";
}

/** Check seat enforcement for Business Pro */
function checkSeats(payload: LicensePayload): { ok: boolean; reason?: string } {
  if (payload.plan === "business-pro" && payload.seats !== undefined) {
    if (payload.seats <= 0) return { ok: false, reason: "invalid_seats" };
    // Seat enforcement is advisory here; server enforces on API calls
  }
  return { ok: true };
}

/**
 * Verify a license token in the browser.
 * Returns { valid, payload, reason }.
 * Handles expiry, grace periods, and seat limits.
 */
export async function verifyLicenseToken(
  token: string
): Promise<{ valid: boolean; payload: LicensePayload | null; reason?: string }> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return { valid: false, payload: null, reason: "malformed" };
    const [h, b, s] = parts;

    // Support multiple public keys by kid (for key rotation)
    let pubB64 = process.env.NEXT_PUBLIC_ED25519_PUBLIC_KEY || "";
    const multiKeys = process.env.NEXT_PUBLIC_ED25519_PUBLIC_KEYS;
    if (multiKeys) {
      try {
        const map = JSON.parse(multiKeys);
        const header = JSON.parse(atob(h.replace(/-/g, "+").replace(/_/g, "/")));
        if (map[header.kid]) pubB64 = map[header.kid];
      } catch {}
    }
    if (!pubB64) return { valid: false, payload: null, reason: "no public key" };

    const pubBytes = Uint8Array.from(atob(pubB64), (c) => c.charCodeAt(0));
    const sigBytes = Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const msgBytes = new TextEncoder().encode(`${h}.${b}`);
    const ok = await verifyAsync(sigBytes, msgBytes, pubBytes);
    if (!ok) return { valid: false, payload: null, reason: "bad signature" };

    const payload = JSON.parse(atob(b.replace(/-/g, "+").replace(/_/g, "/"))) as LicensePayload;
    if (payload.aud !== "legalletterhub-client") return { valid: false, payload, reason: "bad audience" };
    if (payload.pid !== "legalletterhub") return { valid: false, payload, reason: "bad product" };

    const now = Math.floor(Date.now() / 1000);

    // Check hard expiry
    if (payload.exp < now) {
      // Check grace period for case-kit/case-plus
      if (hasGracePeriod(payload.plan) && payload.caseExp && payload.caseExp + GRACE_PERIOD_SECONDS >= now) {
        // Within grace period — valid but warn
        return { valid: true, payload, reason: "grace_period" };
      }
      return { valid: false, payload, reason: "expired" };
    }

    // Check seat limits for Business Pro
    const seatCheck = checkSeats(payload);
    if (!seatCheck.ok) return { valid: false, payload, reason: seatCheck.reason };

    return { valid: true, payload };
  } catch (e) {
    const message = e instanceof Error ? e.message : "error";
    return { valid: false, payload: null, reason: message };
  }
}

/**
 * Convert a verified payload to LicenseState for UI consumption.
 * Includes grace period and revocation info.
 */
export function payloadToState(payload: LicensePayload): LicenseState {
  const now = Math.floor(Date.now() / 1000);
  const isInGracePeriod = Boolean(
    hasGracePeriod(payload.plan) &&
    payload.caseExp !== undefined &&
    payload.caseExp < now &&
    payload.caseExp + GRACE_PERIOD_SECONDS >= now,
  );

  return {
    isActive: true,
    plan: payload.plan,
    loading: false,
    token: "",
    expiresAt: new Date(payload.exp * 1000).toISOString(),
    caseId: payload.caseId,
    caseExp: payload.caseExp ? new Date(payload.caseExp * 1000).toISOString() : undefined,
    seats: payload.seats,
    gracePeriod: isInGracePeriod,
    revoked: false,
  };
}

/** Default inactive state */
export const INACTIVE_STATE: LicenseState = {
  isActive: false,
  plan: "free",
  loading: false,
  token: null,
  expiresAt: null,
};