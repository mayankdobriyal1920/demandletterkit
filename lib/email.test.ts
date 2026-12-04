import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  purchaseConfirmationHtml,
  purchaseReceiptEmail,
  licenseExpiringEmail,
  letterEmailHtml,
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

describe("letter email template (email-to-self)", () => {
  it("includes the reference, category and letter text", () => {
    const { subject, html, text } = letterEmailHtml({
      letterText: "Dear Sir or Madam,\n\nThis is the letter body.",
      reference: "LLH-ABCD1234",
      category: "security-deposit",
    });
    expect(subject).toContain("LLH-ABCD1234");
    expect(html).toContain("LLH-ABCD1234");
    expect(html).toContain("security-deposit");
    expect(text).toContain("This is the letter body.");
    expect(text).toContain("General information only - not legal advice.");
  });

  it("escapes HTML in the letter body", () => {
    const { html } = letterEmailHtml({
      letterText: "<script>alert('x')</script>Dear Sir,",
      reference: "LLH-SAFE",
    });
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("omits the category line when no category is given", () => {
    const { html } = letterEmailHtml({
      letterText: "Body.",
      reference: "LLH-NOCAT",
    });
    expect(html).not.toContain("Category:");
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