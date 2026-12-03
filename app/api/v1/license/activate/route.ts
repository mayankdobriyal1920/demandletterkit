// app/api/v1/license/activate/route.ts — Activate a license key (DB-backed)
// Pooltechtools flow: client posts { licenseKey, deviceName?, deviceHash? }
// Server validates the key against Neon, records the activation, and returns
// a signed Ed25519 JWT that the client caches in IndexedDB.

import { NextResponse } from "next/server";
import { z } from "zod";
import { getPool } from "@/lib/server/db";
import { hashLicenseKey } from "@/lib/server/license";
import { signLicenseToken } from "@/lib/server/license";
import { rateLimit } from "@/lib/rate-limit";
import { logRequest, logError, logSecurityEvent } from "@/lib/logger";
import type { PlanTier } from "@/lib/license";

const requestSchema = z.object({
  licenseKey: z.string().min(10).max(64),
  deviceName: z.string().min(1).max(100).optional(),
  deviceHash: z.string().min(1).max(256).optional(),
});

const noStore = { "cache-control": "no-store" } as const;

/** Grace period for one-time plans: 90 days */
const GRACE_PERIOD_SECONDS = 90 * 24 * 60 * 60;

export async function POST(request: Request) {
  const start = Date.now();
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    logRequest(requestId, "POST", "/api/v1/license/activate", 400, Date.now() - start);
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Send a JSON body." } },
      { status: 400, headers: noStore },
    );
  }

  const parsed = requestSchema.safeParse(payload);
  if (!parsed.success) {
    logRequest(requestId, "POST", "/api/v1/license/activate", 400, Date.now() - start);
    return NextResponse.json(
      { error: { code: "invalid_request", message: "Invalid activation request." } },
      { status: 400, headers: noStore },
    );
  }

  // Rate limit per IP: 5 attempts / 15 min
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown";
  const rl = await rateLimit(`activate:${ip}`, { limit: 5, window: 15 * 60, prefix: "activate" });
  if (!rl.success) {
    logSecurityEvent(requestId, "rate_limit", { path: "/api/v1/license/activate" });
    return NextResponse.json(
      { error: { code: "rate_limited", message: "Too many attempts. Try again later." } },
      { status: 429, headers: noStore },
    );
  }

  const { licenseKey, deviceName, deviceHash } = parsed.data;
  const keyHash = hashLicenseKey(licenseKey);
  const deviceIdentifier = deviceHash ?? ip;

  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const lic = await client.query(
      "SELECT license_id, plan, status, max_activations, customer_email FROM licenses WHERE license_key_hash = $1 FOR UPDATE",
      [keyHash]
    );

    if (lic.rowCount === 0) {
      await client.query("ROLLBACK");
      logRequest(requestId, "POST", "/api/v1/license/activate", 404, Date.now() - start, { reason: "not_found" });
      return NextResponse.json(
        { error: { code: "license_not_found", message: "License not found. Check the key and try again." } },
        { status: 404, headers: noStore },
      );
    }

    const license = lic.rows[0];
    if (license.status !== "active") {
      await client.query("ROLLBACK");
      logRequest(requestId, "POST", "/api/v1/license/activate", 403, Date.now() - start, { reason: license.status });
      return NextResponse.json(
        { error: { code: "license_inactive", message: "This license is not active." } },
        { status: 403, headers: noStore },
      );
    }

    // Record the activation (idempotent per device)
    if (deviceIdentifier) {
      const deviceHashCol = hashLicenseKey(deviceIdentifier);
      const existing = await client.query(
        "SELECT activation_id FROM license_activations WHERE license_id = $1 AND activation_identifier_hash = $2 AND status = 'active'",
        [license.license_id, deviceHashCol]
      );
      if (existing.rowCount && existing.rowCount > 0) {
        await client.query(
          "UPDATE license_activations SET last_validated_at = NOW(), device_name = $2 WHERE activation_id = $1",
          [existing.rows[0].activation_id, deviceName ?? null]
        );
      } else {
        const count = await client.query(
          "SELECT COUNT(*)::int AS c FROM license_activations WHERE license_id = $1 AND status = 'active'",
          [license.license_id]
        );
        if (count.rows[0].c >= license.max_activations) {
          await client.query("ROLLBACK");
          return NextResponse.json(
            { error: { code: "device_limit_reached", message: `Device limit reached (max ${license.max_activations}).` } },
            { status: 409, headers: noStore },
          );
        }
        await client.query(
          "INSERT INTO license_activations (license_id, activation_identifier_hash, device_name) VALUES ($1, $2, $3)",
          [license.license_id, deviceHashCol, deviceName ?? null]
        );
      }
    }

    await client.query("COMMIT");

    // Issue a signed JWT for the client
    const plan = license.plan as PlanTier;
    const now = Math.floor(Date.now() / 1000);
    const caseExp = plan === "case-kit" || plan === "case-plus" ? now + GRACE_PERIOD_SECONDS : undefined;

    const token = await signLicenseToken({
      sub: license.customer_email ?? license.license_id,
      plan,
      caseExp,
      seats: plan === "business-pro" || plan === "business-pro-annual" ? 1 : undefined,
      iat: now,
      exp: now + 365 * 24 * 60 * 60,
    });

    logRequest(requestId, "POST", "/api/v1/license/activate", 200, Date.now() - start, { plan });

    return NextResponse.json(
      { token, plan, expiresAt: new Date((now + 365 * 24 * 60 * 60) * 1000).toISOString() },
      { headers: noStore },
    );
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    logError(requestId, error, { path: "/api/v1/license/activate" });
    logRequest(requestId, "POST", "/api/v1/license/activate", 500, Date.now() - start);
    return NextResponse.json(
      { error: { code: "server_error", message: "Activation failed. Try again." } },
      { status: 500, headers: noStore },
    );
  } finally {
    client.release();
  }
}
