// app/api/v1/license/recover/route.ts — Request a license recovery link
// Step 1 of recovery: email in → single-use token out (emailed as a link).
// Never reveals whether the email exists (enumeration safety).
// Step 2: POST /recover/verify with the token rotates the key(s).

import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { getPool } from "@/lib/server/db";
import { rateLimit } from "@/lib/rate-limit";
import { logRequest, logError, logSecurityEvent } from "@/lib/logger";
import { sendEmail } from "@/lib/email";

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
  // PII rule: never log the raw email — use a short hash as a correlation marker
  const emailHash = crypto.createHash("sha256").update(email.toLowerCase()).digest("hex");

  const pool = getPool();
  const client = await pool.connect();
  try {
    const rows = await client.query(
      `SELECT COUNT(*)::int AS c FROM licenses
        WHERE lower(customer_email) = lower($1) AND status = 'active'`,
      [email]
    );
    const licenseCount = rows.rows[0]?.c ?? 0;

    if (licenseCount > 0) {
      // Single-use token, 15 minutes (pooltechtools parity)
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
      await client.query(
        `INSERT INTO license_recovery_tokens (email, email_hash, token_hash, expires_at)
         VALUES ($1, $2, $3, NOW() + INTERVAL '15 minutes')`,
        [email.toLowerCase(), emailHash, tokenHash]
      );

      const recoverUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://legalletterhub.online"}/activate?rt=${token}`;
      await sendEmail({
        to: email,
        subject: "LegalLetterHub — Recover Your License Key",
        html: `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #0a1f33;">
  <h1 style="color: #2b7bbd; font-size: 20px;">Recover your license key</h1>
  <p style="color: #333; line-height: 1.7;">Click the link below within <strong>15 minutes</strong> to generate a fresh license key for your plan. Your old key will stop working and your devices stay linked to your account.</p>
  <p style="margin: 24px 0; text-align: center;">
    <a href="${recoverUrl}" style="background: #2b7bbd; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">Recover my license key</a>
  </p>
  <p style="color: #856404; font-size: 13px; background: #fff8e1; border-radius: 8px; padding: 12px 16px;">If you didn't request this, ignore this email — your current key keeps working until it expires naturally.</p>
  <p style="color: #999; font-size: 12px; margin-top: 32px; text-align: center;">LegalLetterHub · legalletterhub.online</p>
</body>
</html>`,
        text: `Recover your LegalLetterHub license key (link expires in 15 minutes): ${recoverUrl}`,
      });
    }

    logRequest(requestId, "POST", "/api/v1/license/recover", 200, Date.now() - start, {
      emailHash: emailHash.slice(0, 12),
      hasLicense: licenseCount > 0,
    });

    // Enumeration-safe: identical response either way
    return NextResponse.json(
      {
        received: true,
        message:
          "If a license exists for that email, a recovery link has been sent. It expires in 15 minutes.",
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
