// lib/server/license.ts — server-side license key hashing & Ed25519 token signing
import crypto from "crypto";

// @noble/ed25519 v2: sync ops (getPublicKey) need etc.sha512Sync configured.
// Async ops (signAsync/verifyAsync) work out of the box via WebCrypto.
import { sha512 } from "@noble/hashes/sha2.js";
import * as ed from "@noble/ed25519";
ed.etc.sha512Sync = (...m: Uint8Array[]) => sha512(ed.etc.concatBytes(...m));

/** Generate a new license key: LLH-XXXX-XXXX-XXXX-XXXX */
export function generateLicenseKey(): string {
  const bytes = crypto.randomBytes(20);
  const hex = bytes.toString("hex").toUpperCase();
  const groups = hex.match(/.{1,5}/g) || [];
  return "LLH-" + groups.slice(0, 4).join("-");
}

/** Hash a license key with HMAC-SHA256 for storage */
export function hashLicenseKey(key: string): string {
  const secret = process.env.LICENSE_KEY_HMAC_SECRET || "dev-secret-change-me";
  return crypto
    .createHmac("sha256", secret)
    .update(key.toUpperCase().replace(/[\s-]/g, ""))
    .digest("hex");
}

/** Timing-safe string comparison */
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

/**
 * Sign an Ed25519 JWT token for the license payload.
 * Uses @noble/ed25519 - must be run on server only.
 */
interface SignLicensePayload {
  sub: string;
  plan: "free" | "case-kit" | "case-plus" | "business-pro" | "business-pro-annual";
  caseId?: string;
  caseExp?: number;
  seats?: number;
  iat?: number;
  exp?: number;
}

export async function signLicenseToken(payload: SignLicensePayload): Promise<string> {
  const { signAsync } = ed;
  const privB64 = process.env.ED25519_PRIVATE_KEY || "";
  const privBytes = Buffer.from(privB64, "base64");
  if (privBytes.length !== 32) throw new Error("ED25519_PRIVATE_KEY must be base64 of 32 raw bytes");

  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iss: "legalletterhub",
    aud: "legalletterhub-client",
    iat: payload.iat ?? now,
    exp: payload.exp ?? now + 365 * 24 * 60 * 60, // default 1 year
    ver: 1,
    kid: "key-1",
    pid: "legalletterhub",
  };

  const header = Buffer.from(
    JSON.stringify({ alg: "EdDSA", typ: "JWT", kid: fullPayload.kid })
  ).toString("base64url");
  const body = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const signingInput = `${header}.${body}`;
  const sig = await signAsync(new TextEncoder().encode(signingInput), privBytes);
  return `${signingInput}.${Buffer.from(sig).toString("base64url")}`;
}

/** Derive public key from private seed at runtime (server only) */
export async function getPublicKeyBase64(): Promise<string> {
  // Dynamic import to avoid bundling issues
  const privB64 = process.env.ED25519_PRIVATE_KEY || "";
  const privBytes = Buffer.from(privB64, "base64");
  const pub = ed.getPublicKey(privBytes);
  return Buffer.from(pub).toString("base64");
}

/** Revocation store — in production, use Redis/DB with TTL */
const revokedTokens = new Set<string>();

/** Grace period in seconds (90 days for case-kit/case-plus) */
const GRACE_PERIOD_SECONDS = 90 * 24 * 60 * 60;

/** Check if a plan has a grace period */
function hasGracePeriod(plan: string): boolean {
  return plan === "case-kit" || plan === "case-plus";
}

/** Check seat enforcement for Business Pro */
function checkSeats(payload: import("@/lib/license").LicensePayload): { ok: boolean; reason?: string } {
  if (payload.plan === "business-pro" && payload.seats !== undefined) {
    if (payload.seats <= 0) return { ok: false, reason: "invalid_seats" };
  }
  return { ok: true };
}

/** Revoke a license token (call on refund/chargeback) */
export function revokeLicenseToken(token: string): void {
  revokedTokens.add(token);
}

/** Check if a token is revoked */
export function isLicenseRevoked(token: string): boolean {
  return revokedTokens.has(token);
}

/** Verify a license token (server-side, for API routes) */
export async function verifyLicenseToken(
  token: string
): Promise<{ valid: boolean; payload: import("@/lib/license").LicensePayload | null; reason?: string }> {
  try {
    const { verifyAsync } = ed;
    const parts = token.split(".");
    if (parts.length !== 3) return { valid: false, payload: null, reason: "malformed" };
    const [h, b, s] = parts;

    // Support multiple public keys by kid (for key rotation)
    let pubB64 = process.env.ED25519_PUBLIC_KEY || "";
    const multiKeys = process.env.ED25519_PUBLIC_KEYS;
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

    const payload = JSON.parse(atob(b.replace(/-/g, "+").replace(/_/g, "/"))) as import("@/lib/license").LicensePayload;
    if (payload.aud !== "legalletterhub-client") return { valid: false, payload, reason: "bad audience" };
    if (payload.pid !== "legalletterhub") return { valid: false, payload, reason: "bad product" };

    // Check revocation
    if (isLicenseRevoked(token)) return { valid: false, payload, reason: "revoked" };

    const now = Math.floor(Date.now() / 1000);

    // Check hard expiry
    if (payload.exp < now) {
      // Check grace period for case-kit/case-plus
      if (hasGracePeriod(payload.plan) && payload.caseExp && payload.caseExp + GRACE_PERIOD_SECONDS >= now) {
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