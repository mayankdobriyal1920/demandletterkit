// lib/email.ts — Transactional email via Resend
// Only used server-side; never expose API key to client.

import { Resend } from "resend";

/** Lazily initialize Resend client (avoids build-time errors if key missing) */
function getResend(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/** Send a transactional email. Returns { success, error? }. */
export async function sendEmail(options: EmailOptions): Promise<{ success: boolean; error?: string }> {
  const resend = getResend();
  if (!resend) {
    console.warn("RESEND_API_KEY not configured; skipping email");
    return { success: false, error: "Email service not configured" };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: "LegalLetterHub <hello@legalletterhub.online>",
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });

    if (error) {
      console.error("Resend error:", error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    console.error("Email send failed:", message);
    return { success: false, error: message };
  }
}

/** Email templates */

/** License key delivery email */
export function licenseDeliveryEmail(licenseKey: string, planName: string): { subject: string; html: string; text: string } {
  const subject = `Your ${planName} license key`;
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 24px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="color: #012860; margin: 0; font-size: 28px;">LegalLetterHub</h1>
      </div>
      <div style="background: #f8faff; border: 1px solid #e4ecfc; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
        <h2 style="color: #012860; margin-top: 0;">Your license key</h2>
        <p>Thanks for purchasing <strong>${planName}</strong>! Your license key is below.</p>
        <div style="background: #010933; color: #f5a21b; padding: 16px; border-radius: 8px; font-family: 'Monaco', 'Menlo', monospace; font-size: 16px; letter-spacing: 2px; text-align: center; word-break: break-all;">
          ${licenseKey}
        </div>
        <p style="margin-top: 16px; font-size: 14px; color: #666;">
          Copy this key and paste it in the <a href="${process.env.NEXT_PUBLIC_SITE_URL}/account" style="color: #065095;">Account page</a> or the generator's license entry field to activate your plan.
        </p>
      </div>
      <div style="font-size: 13px; color: #888; text-align: center;">
        <p>This email was sent to you because you purchased a plan on LegalLetterHub.</p>
        <p>If you didn't make this purchase, please <a href="${process.env.NEXT_PUBLIC_SITE_URL}/contact" style="color: #065095;">contact support</a>.</p>
      </div>
    </body>
    </html>
  `;
  const text = `Your ${planName} license key: ${licenseKey}\n\nActivate at ${process.env.NEXT_PUBLIC_SITE_URL}/account`;
  return { subject, html, text };
}

/** Purchase receipt email */
export function purchaseReceiptEmail(planName: string, amount: string, transactionId: string): { subject: string; html: string; text: string } {
  const subject = `Receipt for your ${planName} purchase`;
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 24px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="color: #012860; margin: 0; font-size: 28px;">LegalLetterHub</h1>
      </div>
      <div style="background: #f8faff; border: 1px solid #e4ecfc; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
        <h2 style="color: #012860; margin-top: 0;">Receipt</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 8px 0; color: #666;">Plan</td><td style="padding: 8px 0; text-align: right; font-weight: 600;">${planName}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Amount</td><td style="padding: 8px 0; text-align: right; font-weight: 600;">$${amount}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Transaction ID</td><td style="padding: 8px 0; text-align: right; font-family: monospace; font-size: 13px;">${transactionId}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Date</td><td style="padding: 8px 0; text-align: right;">${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</td></tr>
        </table>
      </div>
      <p style="font-size: 13px; color: #888; text-align: center;">Thank you for your purchase!</p>
    </body>
    </html>
  `;
  const text = `Receipt: ${planName} - $${amount} (Transaction: ${transactionId})`;
  return { subject, html, text };
}

/** License expiration warning email */
export function licenseExpiringEmail(planName: string, daysLeft: number): { subject: string; html: string; text: string } {
  const subject = `Your ${planName} license expires in ${daysLeft} days`;
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 600px; margin: 0 auto; padding: 24px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="color: #012860; margin: 0; font-size: 28px;">LegalLetterHub</h1>
      </div>
      <div style="background: #fff8e8; border: 1px solid #f5a21b; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
        <h2 style="color: #dc7203; margin-top: 0;">License expiring soon</h2>
        <p>Your <strong>${planName}</strong> license expires in <strong>${daysLeft} days</strong>.</p>
        <p>Renew now to keep access to DOCX export, hosted workspaces, and all premium features.</p>
        <div style="text-align: center; margin-top: 20px;">
          <a href="${process.env.NEXT_PUBLIC_SITE_URL}/pricing" style="background: #f5a21b; color: #010933; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
            Renew now
          </a>
        </div>
      </div>
    </body>
    </html>
  `;
  const text = `Your ${planName} license expires in ${daysLeft} days. Renew at ${process.env.NEXT_PUBLIC_SITE_URL}/pricing`;
  return { subject, html, text };
}