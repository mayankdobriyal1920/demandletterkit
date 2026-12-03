// app/api/v1/license/devices/route.ts — List activations for a license key
// Pooltechtools pattern: client posts the key, server returns its devices.

import { NextResponse } from "next/server";
import { z } from "zod";
import { getPool } from "@/lib/server/db";
import { hashLicenseKey } from "@/lib/server/license";
import { rateLimit } from "@/lib/rate-limit";
import { logRequest, logError } from "@/lib/logger";

const requestSchema = z.object({
  licenseKey: z.string().min(10).max(64),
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
  const rl = await rateLimit(`devices:${ip}`, { limit: 20, window: 60, prefix: "devices" });
  if (!rl.success) {
    return NextResponse.json(
      { error: { code: "rate_limited", message: "Too many requests." } },
      { status: 429, headers: noStore },
    );
  }

  const keyHash = hashLicenseKey(parsed.data.licenseKey);

  const pool = getPool();
  const client = await pool.connect();
  try {
    const lic = await client.query(
      "SELECT license_id, status, max_activations FROM licenses WHERE license_key_hash = $1",
      [keyHash]
    );
    if (lic.rowCount === 0) {
      logRequest(requestId, "POST", "/api/v1/license/devices", 404, Date.now() - start);
      return NextResponse.json(
        { error: { code: "license_not_found", message: "License not found." } },
        { status: 404, headers: noStore },
      );
    }

    const license = lic.rows[0];
    const acts = await client.query(
      `SELECT activation_id, device_name, last_validated_at, status
         FROM license_activations
        WHERE license_id = $1
        ORDER BY last_validated_at DESC`,
      [license.license_id]
    );

    logRequest(requestId, "POST", "/api/v1/license/devices", 200, Date.now() - start);

    return NextResponse.json(
      {
        devices: acts.rows.map((r) => ({
          activation_id: r.activation_id,
          device_name: r.device_name ?? "Unnamed device",
          last_validated_at: r.last_validated_at,
          status: r.status,
        })),
        maxActivations: license.max_activations,
        licenseStatus: license.status,
      },
      { headers: noStore },
    );
  } catch (error) {
    logError(requestId, error, { path: "/api/v1/license/devices" });
    return NextResponse.json(
      { error: { code: "server_error", message: "Failed to load devices." } },
      { status: 500, headers: noStore },
    );
  } finally {
    client.release();
  }
}
