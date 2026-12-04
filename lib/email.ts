// lib/email.ts — Resend transactional email (pooltechtools pattern)
// Purchase confirmation uses the exact pooltechtools activation template,
// adapted for LegalLetterHub branding and key format.

import { Resend } from "resend";

const MAX_RETRIES = 5;
const BASE_DELAY_MS = 1000;

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

async function withRetry(fn: () => Promise<EmailResult>): Promise<EmailResult> {
  let lastError: string | undefined;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result = await fn();
      if (result.success) return result;
      lastError = result.error;
    } catch (err) {
      lastError = err instanceof Error ? err.message : "unknown";
    }
    if (attempt < MAX_RETRIES) {
      await new Promise((r) => setTimeout(r, BASE_DELAY_MS * Math.pow(2, attempt - 1)));
    }
  }
  return { success: false, error: lastError };
}

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

function getFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL || "hello@legalletterhub.online";
}

function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "https://legalletterhub.online";
}

/**
 * Send the purchase confirmation / activation email.
 * Template matches pooltechtools exactly (layout + copy), LLH-branded.
 */
export async function sendPurchaseConfirmation(
  to: string,
  vars: { licenseKey: string; planName?: string }
): Promise<EmailResult> {
  const resend = getResend();
  if (!resend) {
    console.warn("[EMAIL] RESEND_API_KEY not set — skipping purchase confirmation");
    return { success: false, error: "RESEND_API_KEY not configured" };
  }

  const activationUrl = `${getSiteUrl()}/activate`;

  return withRetry(async () => {
    try {
      const { data, error } = await resend.emails.send({
        from: getFromAddress(),
        to,
        subject: "Your LegalLetterHub License Key 🎉",
        html: purchaseConfirmationHtml({ licenseKey: vars.licenseKey, activationUrl }),
      });
      if (error) return { success: false, error: error.message };
      return { success: true, messageId: data?.id };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : String(err) };
    }
  });
}

/** Exported for tests — renders the pooltechtools-pattern activation email */
export function purchaseConfirmationHtml(vars: {
  licenseKey: string;
  activationUrl: string;
}): string {
  return `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #0a1f33;">
  <div style="text-align: center; margin-bottom: 24px;">
    <h1 style="color: #2b7bbd; margin-bottom: 8px;">Welcome to LegalLetterHub! 🎉</h1>
    <p style="color: #666;">Your payment was successful. Here's your license key.</p>
  </div>

  <div style="background: #eaf6fb; border: 2px solid #2b7bbd; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;">
    <p style="margin: 0 0 8px; font-size: 14px; color: #666;">Your License Key</p>
    <p style="margin: 0; font-size: 24px; font-weight: bold; color: #2b7bbd; letter-spacing: 2px; font-family: monospace;">${vars.licenseKey}</p>
  </div>

  <h2 style="color: #2b7bbd; font-size: 18px;">How to Activate (3 steps)</h2>
  <ol style="color: #333; line-height: 1.8;">
    <li>Go to <a href="${vars.activationUrl}" style="color: #2b7bbd;">${vars.activationUrl}</a></li>
    <li>Enter your license key</li>
    <li>Click <strong>Activate</strong> — your plan unlocks instantly</li>
  </ol>

  <div style="background: #f5fafe; border-radius: 8px; padding: 16px; margin: 24px 0;">
    <p style="margin: 0; font-size: 14px; color: #666;">
      <strong>Device limit:</strong> You can activate on up to 3 devices. To free a slot, deactivate a device from the account page.
    </p>
  </div>

  <div style="background: #fff8e1; border-radius: 8px; padding: 16px; margin: 24px 0;">
    <p style="margin: 0; font-size: 14px; color: #856404;">
      <strong>Important:</strong> Save this email — it contains your license key. If you lose it, contact support from the account page.
    </p>
  </div>

  <p style="color: #999; font-size: 12px; margin-top: 32px; text-align: center;">
    LegalLetterHub · <a href="${getSiteUrl()}" style="color: #999;">legalletterhub.online</a><br/>
    This email was sent because you purchased a plan.
  </p>
</body>
</html>`;
}

/**
 * Generic send wrapper for other transactional email (receipts, expiry notices).
 */
export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}): Promise<EmailResult> {
  const resend = getResend();
  if (!resend) {
    console.warn("[EMAIL] RESEND_API_KEY not set — skipping email");
    return { success: false, error: "RESEND_API_KEY not configured" };
  }

  return withRetry(async () => {
    try {
      const { data, error } = await resend.emails.send({
        from: getFromAddress(),
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
        replyTo: options.replyTo,
      });
      if (error) return { success: false, error: error.message };
      return { success: true, messageId: data?.id };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : String(err) };
    }
  });
}

/** Purchase receipt email */
export function purchaseReceiptEmail(
  planName: string,
  amount: string,
  transactionId: string
): { subject: string; html: string; text: string } {
  const subject = `Receipt for your ${planName} purchase`;
  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #0a1f33;">
  <h1 style="color: #2b7bbd;">Receipt</h1>
  <table style="width: 100%; border-collapse: collapse;">
    <tr><td style="padding: 8px 0; color: #666;">Plan</td><td style="padding: 8px 0; text-align: right; font-weight: 600;">${planName}</td></tr>
    <tr><td style="padding: 8px 0; color: #666;">Amount</td><td style="padding: 8px 0; text-align: right; font-weight: 600;">$${amount}</td></tr>
    <tr><td style="padding: 8px 0; color: #666;">Transaction ID</td><td style="padding: 8px 0; text-align: right; font-family: monospace; font-size: 13px;">${transactionId}</td></tr>
    <tr><td style="padding: 8px 0; color: #666;">Date</td><td style="padding: 8px 0; text-align: right;">${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</td></tr>
  </table>
  <p style="color: #999; font-size: 12px; margin-top: 32px; text-align: center;">LegalLetterHub · legalletterhub.online</p>
</body>
</html>`;
  const text = `Receipt: ${planName} - $${amount} (Transaction: ${transactionId})`;
  return { subject, html, text };
}

/** Email-to-self of a composed letter. Never logs the letter text. */
export function letterEmailHtml(vars: {
  letterText: string;
  reference: string;
  category?: string;
}): { subject: string; html: string; text: string } {
  const subject = `Your LegalLetterHub letter — ${vars.reference}`;
  const text = [
    `Your LegalLetterHub letter (${vars.reference})`,
    vars.category ? `Category: ${vars.category}` : "",
    "",
    vars.letterText,
    "",
    "---",
    "General information only - not legal advice.",
    "Keep a copy of this letter and proof of sending.",
  ]
    .filter(Boolean)
    .join("\n");
  const html = `
<!DOCTYPE html>
<html>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#0a1f33;">
  <h1 style="color:#2b7bbd;">Your LegalLetterHub letter</h1>
  <p><strong>Reference:</strong> ${vars.reference}</p>
  ${
    vars.category
      ? `<p><strong>Category:</strong> ${vars.category}</p>`
      : ""
  }
  <pre style="white-space:pre-wrap;font:inherit;background:#f5f7fa;border:1px solid #dbe3ec;border-radius:8px;padding:16px;">${vars.letterText.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</pre>
  <p style="color:#666;font-size:12px;margin-top:24px;">
    General information only - not legal advice. Keep a copy of this letter
    and proof of sending.
  </p>
</body>
</html>`;
  return { subject, html, text };
}

/** License expiration warning email */
export function licenseExpiringEmail(
  planName: string,
  daysLeft: number
): { subject: string; html: string; text: string } {
  const subject = `Your ${planName} license expires in ${daysLeft} days`;
  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #0a1f33;">
  <div style="background: #fff8e1; border: 2px solid #f5a21b; border-radius: 12px; padding: 24px;">
    <h2 style="color: #dc7203; margin-top: 0;">License expiring soon</h2>
    <p>Your <strong>${planName}</strong> license expires in <strong>${daysLeft} days</strong>.</p>
    <div style="text-align: center; margin-top: 20px;">
      <a href="${getSiteUrl()}/pricing" style="background: #f5a21b; color: #010933; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">Renew now</a>
    </div>
  </div>
</body>
</html>`;
  const text = `Your ${planName} license expires in ${daysLeft} days. Renew at ${getSiteUrl()}/pricing`;
  return { subject, html, text };
}