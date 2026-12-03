import { describe, expect, it, vi, beforeEach } from "vitest";
import { licenseDeliveryEmail, purchaseReceiptEmail, licenseExpiringEmail } from "@/lib/email";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000");
});

describe("Email templates", () => {
  it("generates license delivery email with key and plan", () => {
    const { subject, html, text } = licenseDeliveryEmail("LLH-ABCD-EFGH-IJKL-MNOP", "Premium Case Kit");

    expect(subject).toBe("Your Premium Case Kit license key");
    expect(html).toContain("LLH-ABCD-EFGH-IJKL-MNOP");
    expect(html).toContain("Premium Case Kit");
    expect(text).toContain("LLH-ABCD-EFGH-IJKL-MNOP");
    expect(text).toContain("Premium Case Kit");
  });

  it("generates purchase receipt email with details", () => {
    const { subject, html, text } = purchaseReceiptEmail("Case Plus", "19.99", "txn_abc123");

    expect(subject).toBe("Receipt for your Case Plus purchase");
    expect(html).toContain("Case Plus");
    expect(html).toContain("19.99");
    expect(html).toContain("txn_abc123");
    expect(text).toContain("Case Plus");
    expect(text).toContain("19.99");
  });

  it("generates license expiring email with days left", () => {
    const { subject, html, text } = licenseExpiringEmail("Business Pro", 7);

    expect(subject).toBe("Your Business Pro license expires in 7 days");
    expect(html).toContain("Business Pro");
    expect(html).toContain("7 days");
    expect(html).toContain("Renew now");
    expect(text).toContain("Business Pro");
    expect(text).toContain("7 days");
  });

  it("includes site URL in email links", () => {
    const { html } = licenseDeliveryEmail("LLH-TEST", "Premium Case Kit");
    expect(html).toContain("http://localhost:3000");
  });
});