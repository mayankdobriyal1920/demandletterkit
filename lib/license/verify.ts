// lib/license/verify.ts — client-side Ed25519 token verification
import { verifyAsync } from "@noble/ed25519";
import type { LicensePayload, LicenseState } from "@/lib/license";

/**
 * Verify a license token in the browser.
 * Returns { valid, payload, reason }.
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
    if (payload.exp < Math.floor(Date.now() / 1000)) return { valid: false, payload, reason: "expired" };
    return { valid: true, payload };
  } catch (e: any) {
    return { valid: false, payload: null, reason: e?.message || "error" };
  }
}

/**
 * Convert a verified payload to LicenseState for UI consumption.
 */
export function payloadToState(payload: LicensePayload): LicenseState {
  return {
    isActive: true,
    plan: payload.plan,
    loading: false,
    token: "",
    expiresAt: new Date(payload.exp * 1000).toISOString(),
    caseId: payload.caseId,
    caseExp: payload.caseExp ? new Date(payload.caseExp * 1000).toISOString() : undefined,
    seats: payload.seats,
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