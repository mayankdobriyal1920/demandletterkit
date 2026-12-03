// app/api/v1/license/deactivate/route.ts — Deactivate a device by activation id
// Frees a device slot so the key can be used on a new device.

import { NextResponse } from "next/server";
import { z } from "zod";
import { getPool } from "@/lib/server/db";
import { hashLicenseKey } from "@/lib/server/license";
import { rateLimit } from "@/lib/rate-limit";
import { logRequest, logError, logSecurityEvent } from "@/lib/logger";

const requestSchema = z.object({
  licenseKey: z.string().min(10).max(64),
  activationId: z.string().uuid(),
});

const noStore = { "cache-control": "no-store" } as const;

export async function POST(request: Request) {
  const start = Date.now();
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Send a JSON body." } },
      { status: 400, headers: noStore },
    );
  }

  const parsed = requestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "invalid_request", message: "Invalid request." } },
      { status: 400, headers: noStore },
    );
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown";
  const rl = await rateLimit(`deactivate:${ip}`, { limit: 10, window: 60, prefix: "deactivate" });
  if (!rl.success) {
    logSecurityEvent(requestId, "rate_limit", { path: "/api/v1/license/deactivate" });
    return NextResponse.json(
      { error: { code: "rate_limited", message: "Too many requests." } },
      { status: 429, headers: noStore },
    );
  }

  const { licenseKey, activationId } = parsed.data;
  const keyHash = hashLicenseKey(licenseKey);

  const pool = getPool();
  const client = await pool.connect();
  try {
    const lic = await client.query(
      "SELECT license_id FROM licenses WHERE license_key_hash = $1",
      [keyHash]
    );
    if (lic.rowCount === 0) {
      return NextResponse.json(
        { error: { code: "license_not_found", message: "License not found." } },
        { status: 404, headers: noStore },
      );
    }

    const result = await client.query(
      `UPDATE license_activations
          SET status = 'revoked'
        WHERE activation_id = $1
          AND license_id = $2
          AND status = 'active'
        RETURNING activation_id`,
      [activationId, lic.rows[0].license_id]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: { code: "activation_not_found", message: "Activation not found or already deactivated." } },
        { status: 404, headers: noStore },
      );
    }

    logRequest(requestId, "POST", "/api/v1/license/deactivate", 200, Date.now() - start);
    return NextResponse.json({ success: true }, { headers: noStore });
  } catch (error) {
    logError(requestId, error, { path: "/api/v1/license/deactivate" });
    return NextResponse.json(
      { error: { code: "server_error", message: "Deactivation failed." } },
      { status: 500, headers: noStore },
    );
  } finally {
    client.release();
  }
}
