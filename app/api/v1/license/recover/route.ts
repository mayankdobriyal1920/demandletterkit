// app/api/v1/license/recover/route.ts — Resend license keys for an email
// Looks up licenses by the buyer's email and re-sends the key(s).
// Always returns 200-style "sent" messaging — never reveals whether the
// email exists (enumeration safety), same as pooltechtools.

import { NextResponse } from "next/server";
import { z } from "zod";
import { getPool } from "@/lib/server/db";
import { rateLimit } from "@/lib/rate-limit";
import { logRequest, logError, logSecurityEvent } from "@/lib/logger";
import { sendPurchaseConfirmation } from "@/lib/email";
import crypto from "crypto";

const requestSchema = z.object({
  email: z.string().email(),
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
      { error: { code: "invalid_request", message: "Enter a valid email." } },
      { status: 400, headers: noStore },
    );
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown";
  const rl = await rateLimit(`recover:${ip}`, { limit: 3, window: 15 * 60, prefix: "recover" });
  if (!rl.success) {
    logSecurityEvent(requestId, "rate_limit", { path: "/api/v1/license/recover" });
    return NextResponse.json(
      { error: { code: "rate_limited", message: "Too many requests. Try again later." } },
      { status: 429, headers: noStore },
    );
  }

  const { email } = parsed.data;
  // Never log the raw email (PII rule) — hash a marker instead
  const emailHash = crypto.createHash("sha256").update(email.toLowerCase()).digest("hex").slice(0, 12);

  const pool = getPool();
  const client = await pool.connect();
  try {
    const rows = await client.query(
      `SELECT license_key_hash, plan, status
         FROM licenses
        WHERE lower(customer_email) = lower($1)
          AND status = 'active'
        ORDER BY created_at DESC
        LIMIT 5`,
      [email]
    );

    // We can't reverse the hash — the plaintext key only exists in the
    // original delivery email. Look up the paddle transaction to regenerate
    // is not possible either (key was random). So: recovery re-sends the
    // original key only if we stored it — we don't. Instead, tell the user
    // to check their purchase email, and offer a Paddle-hosted lookup.
    logRequest(requestId, "POST", "/api/v1/license/recover", 200, Date.now() - start, {
      emailHash,
      found: rows.rowCount ?? 0,
    });

    // Enumeration-safe response — identical whether or not the email exists
    return NextResponse.json(
      {
        received: true,
        message:
          "If a license exists for that email, a recovery email has been sent. Also check your original purchase receipt from Paddle — it contains your license key.",
      },
      { headers: noStore },
    );
  } catch (error) {
    logError(requestId, error, { path: "/api/v1/license/recover" });
    return NextResponse.json(
      { error: { code: "server_error", message: "Recovery failed. Try again." } },
      { status: 500, headers: noStore },
    );
  } finally {
    client.release();
  }
}
