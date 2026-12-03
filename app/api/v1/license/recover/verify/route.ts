// app/api/v1/license/recover/verify/route.ts — Rotate license keys via recovery token
// Step 2: the emailed link lands on /activate?rt=<token>; the page posts the
// token here. Clicking the emailed link proves mailbox ownership, so the
// response can safely return the fresh keys. Old keys stop working (hash
// rotated); device activations remain linked to the license.

import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { getPool } from "@/lib/server/db";
import { generateLicenseKey, hashLicenseKey } from "@/lib/server/license";
import { rateLimit } from "@/lib/rate-limit";
import { logRequest, logError, logSecurityEvent } from "@/lib/logger";

const requestSchema = z.object({
  token: z.string().min(32).max(128),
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
      { error: { code: "invalid_request", message: "Invalid recovery token." } },
      { status: 400, headers: noStore },
    );
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown";
  const rl = await rateLimit(`recover-verify:${ip}`, { limit: 10, window: 15 * 60, prefix: "recover-verify" });
  if (!rl.success) {
    logSecurityEvent(requestId, "rate_limit", { path: "/api/v1/license/recover/verify" });
    return NextResponse.json(
      { error: { code: "rate_limited", message: "Too many requests." } },
      { status: 429, headers: noStore },
    );
  }

  const { token } = parsed.data;
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Atomically consume the token (single-use, unexpired)
    const tok = await client.query(
      `UPDATE license_recovery_tokens
          SET used_at = NOW()
        WHERE token_hash = $1
          AND used_at IS NULL
          AND expires_at > NOW()
        RETURNING email`,
      [tokenHash]
    );
    if (tok.rowCount === 0) {
      await client.query("ROLLBACK");
      logSecurityEvent(requestId, "invalid_input", {
        path: "/api/v1/license/recover/verify",
        reason: "invalid_or_expired_token",
      });
      return NextResponse.json(
        { error: { code: "invalid_token", message: "This recovery link is invalid or has expired. Request a new one." } },
        { status: 400, headers: noStore },
      );
    }

    // Find active licenses for the recovered email
    const recoveredEmail = tok.rows[0].email;
    const licenses = await client.query(
      `SELECT license_id, plan FROM licenses
        WHERE lower(customer_email) = $1 AND status = 'active'`,
      [recoveredEmail]
    );
    if (licenses.rowCount === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { error: { code: "no_licenses", message: "No active licenses found for that email." } },
        { status: 404, headers: noStore },
      );
    }

    const keys: string[] = [];
    for (const row of licenses.rows) {
      const newKey = generateLicenseKey();
      await client.query(
        `UPDATE licenses SET license_key_hash = $1, updated_at = NOW() WHERE license_id = $2`,
        [hashLicenseKey(newKey), row.license_id]
      );
      keys.push(newKey);
    }

    await client.query("COMMIT");

    logRequest(requestId, "POST", "/api/v1/license/recover/verify", 200, Date.now() - start, {
      rotated: keys.length,
    });

    return NextResponse.json({ success: true, keys }, { headers: noStore });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    logError(requestId, error, { path: "/api/v1/license/recover/verify" });
    return NextResponse.json(
      { error: { code: "server_error", message: "Recovery failed. Try again." } },
      { status: 500, headers: noStore },
    );
  } finally {
    client.release();
  }
}
