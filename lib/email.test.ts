import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  purchaseConfirmationHtml,
  purchaseReceiptEmail,
  licenseExpiringEmail,
  sendEmail,
  sendPurchaseConfirmation,
} from "@/lib/email";

const resendSend = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: resendSend };
  },
}));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://legalletterhub.online");
});

describe("purchase confirmation template (pooltechtools pattern)", () => {
  it("contains the license key prominently", () => {
    const html = purchaseConfirmationHtml({
      licenseKey: "LLH-ABCD-EFGH-IJKL-MNOP",
      activationUrl: "https://legalletterhub.online/account",
    });
    expect(html).toContain("LLH-ABCD-EFGH-IJKL-MNOP");
    expect(html).toContain("Your License Key");
  });

  it("links to the activation page with 3 activation steps", () => {
    const html = purchaseConfirmationHtml({
      licenseKey: "LLH-TEST",
      activationUrl: "https://legalletterhub.online/account",
    });
    expect(html).toContain("https://legalletterhub.online/account");
    expect(html).toContain("How to Activate (3 steps)");
    expect(html).toContain("Click <strong>Activate</strong>");
  });

  it("uses LegalLetterHub branding, not pooltechtools", () => {
    const html = purchaseConfirmationHtml({
      licenseKey: "LLH-TEST",
      activationUrl: "https://legalletterhub.online/account",
    });
    expect(html).toContain("Welcome to LegalLetterHub!");
    expect(html).toContain("legalletterhub.online");
    expect(html).not.toContain("pooltechkit");
    expect(html).not.toContain("PoolTechTools");
  });

  it("includes device-limit and save-this-email notices", () => {
    const html = purchaseConfirmationHtml({
      licenseKey: "LLH-TEST",
      activationUrl: "https://legalletterhub.online/account",
    });
    expect(html).toContain("Device limit:");
    expect(html).toContain("Save this email");
  });
});

describe("sendPurchaseConfirmation", () => {
  it("fails gracefully without RESEND_API_KEY", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const result = await sendPurchaseConfirmation("buyer@example.com", {
      licenseKey: "LLH-TEST",
    });
    expect(result.success).toBe(false);
    expect(result.error).toContain("RESEND_API_KEY");
  });
});

describe("other transactional templates", () => {
  it("generates purchase receipt email with details", () => {
    const { subject, html, text } = purchaseReceiptEmail("Case Plus", "19.99", "txn_abc123");
    expect(subject).toBe("Receipt for your Case Plus purchase");
    expect(html).toContain("Case Plus");
    expect(html).toContain("19.99");
    expect(html).toContain("txn_abc123");
    expect(text).toContain("Case Plus");
  });

  it("generates license expiring email with days left", () => {
    const { subject, html, text } = licenseExpiringEmail("Business Pro", 7);
    expect(subject).toBe("Your Business Pro license expires in 7 days");
    expect(html).toContain("Business Pro");
    expect(html).toContain("7 days");
    expect(html).toContain("Renew now");
    expect(text).toContain("Business Pro");
  });
});

describe("sendEmail", () => {
  it("passes the reply address to the email provider", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-api-key");
    resendSend.mockResolvedValue({
      data: { id: "email-test-id" },
      error: null,
    });

    const result = await sendEmail({
      to: "support@example.com",
      replyTo: "sender@example.com",
      subject: "Support request",
      html: "<p>Message</p>",
      text: "Message",
    });

    expect(result.success).toBe(true);
    expect(resendSend).toHaveBeenCalledWith(
      expect.objectContaining({ replyTo: "sender@example.com" }),
    );
  });
});