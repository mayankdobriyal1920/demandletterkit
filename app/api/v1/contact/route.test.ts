import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";
import { sendEmail } from "@/lib/email";
import { rateLimiters } from "@/lib/rate-limit";
import { site } from "@/lib/site";

vi.mock("@/lib/email", () => ({ sendEmail: vi.fn() }));
vi.mock("@/lib/rate-limit", () => ({
  rateLimiters: { contact: vi.fn() },
}));

const validSubmission = {
  name: "Avery & Co",
  email: "avery@example.com",
  topic: "product",
  message: "I cannot access my receipt and need help with the purchase.",
  website: "",
};

function requestWith(
  body: unknown,
  headers: Record<string, string> = {},
): Request {
  return new Request("https://legalletterhub.online/api/v1/contact", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://legalletterhub.online",
      "x-forwarded-for": "203.0.113.10",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(rateLimiters.contact).mockResolvedValue({
    success: true,
    limit: 3,
    remaining: 2,
    reset: 300,
  });
  vi.mocked(sendEmail).mockResolvedValue({
    success: true,
    messageId: "email-test-id",
  });
});

describe("contact form endpoint", () => {
  it("sends a sanitized support email and returns a reference", async () => {
    const submission = {
      ...validSubmission,
      message: "I cannot open <script>alert('x')</script> and need help.",
    };
    const response = await POST(requestWith(submission));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.reference).toMatch(/^LLH-/);
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: site.supportEmail,
        replyTo: validSubmission.email,
        subject: "Contact form - Product or billing",
        html: expect.stringContaining("Avery &amp; Co"),
      }),
    );
    const emailHtml = vi.mocked(sendEmail).mock.calls[0]?.[0].html;
    expect(emailHtml).not.toContain("Avery & Co");
    expect(emailHtml).toContain("&lt;script&gt;");
    expect(emailHtml).not.toContain("<script>alert");
  });

  it("rejects honeypot and invalid submissions without emailing", async () => {
    const trapResponse = await POST(
      requestWith({ ...validSubmission, website: "spam.example" }),
    );
    const invalidResponse = await POST(
      requestWith({ ...validSubmission, email: "not-an-email" }),
    );

    expect(trapResponse.status).toBe(400);
    expect(invalidResponse.status).toBe(400);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rejects an oversized body even when its declared length is smaller", async () => {
    const response = await POST(
      requestWith(
        { ...validSubmission, message: "x".repeat(17_000) },
        { "content-length": "1" },
      ),
    );

    expect(response.status).toBe(413);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rejects cross-origin submissions", async () => {
    const response = await POST(
      requestWith(validSubmission, { origin: "https://attacker.example" }),
    );

    expect(response.status).toBe(403);
    expect(rateLimiters.contact).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("returns a retry hint when the contact rate limit is reached", async () => {
    vi.mocked(rateLimiters.contact).mockResolvedValue({
      success: false,
      limit: 3,
      remaining: 0,
      reset: 300,
      retryAfter: 60,
    });

    const response = await POST(requestWith(validSubmission));

    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("60");
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("does not report success when email delivery fails", async () => {
    vi.mocked(sendEmail).mockResolvedValue({
      success: false,
      error: "provider unavailable",
    });

    const response = await POST(requestWith(validSubmission));
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.success).not.toBe(true);
    expect(body.message).toContain(site.supportEmail);
  });
});
