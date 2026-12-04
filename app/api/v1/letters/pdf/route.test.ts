import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { POST } from "./route";
import { buildLetterPdf } from "@/lib/export/pdf";
import { launchCategorySlugs } from "@/lib/letter/types";

const validPayload = {
  categorySlug: "security-deposit" as (typeof launchCategorySlugs)[number],
  draftId: "draft-test-123",
  data: {
    cityCounty: "Springfield, IL",
    sender: {
      name: "Avery Chen",
      entity: "",
      line1: "18 Willow Lane",
      line2: "",
      city: "Springfield",
      state: "IL",
      postalCode: "62704",
      email: "avery@example.com",
      phone: "555-0100",
    },
    recipient: {
      name: "Jordan Patel",
      entity: "Patel Property Management",
      line1: "900 Market Street",
      line2: "Suite 210",
      city: "Springfield",
      state: "IL",
      postalCode: "62701",
      email: "",
      phone: "",
    },
    facts: null,
    tone: "professional",
    bodyOverride: null,
    templateVersion: null,
    legalSourceVersion: null,
  },
};

function makeRequest(body: string) {
  return new Request("http://localhost/api/v1/letters/pdf", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
}

describe("server-side PDF generation", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://legalletterhub.online");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns a PDF with correct headers for a valid request", async () => {
    const response = await POST(makeRequest(JSON.stringify(validPayload)));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/pdf");
    expect(response.headers.get("content-disposition")).toContain(".pdf");
    expect(response.headers.get("x-request-id")).toBeDefined();
    expect(response.headers.get("x-response-time-ms")).toBeDefined();

    const body = await response.arrayBuffer();
    const bytes = new Uint8Array(body);
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe("%PDF-");
  });

  it("includes the reference in the filename", async () => {
    const response = await POST(makeRequest(JSON.stringify(validPayload)));
    const disposition = response.headers.get("content-disposition") ?? "";
    expect(disposition).toContain("LLH-DRAFT-TE");
  });

  it("returns 400 for invalid JSON", async () => {
    const response = await POST(
      new Request("http://localhost/api/v1/letters/pdf", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "not json",
      }),
    );
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error.code).toBe("invalid_json");
  });

  it("returns 400 for missing required fields", async () => {
    const response = await POST(
      new Request("http://localhost/api/v1/letters/pdf", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      }),
    );
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error.code).toBe("invalid_request");
  });

  it("returns 400 for unknown category slug", async () => {
    const response = await POST(
      new Request("http://localhost/api/v1/letters/pdf", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...validPayload,
          categorySlug: "not-a-real-category",
        }),
      }),
    );
    expect(response.status).toBe(400);
  });

  it("generates PDF within the 15s p95 budget target", async () => {
    const start = Date.now();
    const response = await POST(makeRequest(JSON.stringify(validPayload)));
    const duration = Date.now() - start;
    expect(response.status).toBe(200);
    // p95 target is 15s; a single request should be far under that.
    expect(duration).toBeLessThan(15000);
    const headerTime = response.headers.get("x-response-time-ms");
    expect(headerTime).toBeDefined();
    expect(Number(headerTime)).toBeLessThan(15000);
  });

  it("includes evidence items in the PDF when provided", () => {
    const pdf = buildLetterPdf("Dear Sir or Madam,\n\nThis is the letter body.", {
      reference: "LLH-TEST",
      generatedOn: "2026-12-04",
      evidence: [
        { label: "Move-out photos", date: "2026-02-28", notes: "" },
        { label: "Deductions notice", date: "2026-03-05", notes: "Itemized deductions received" },
      ],
    });
    const text = new TextDecoder().decode(pdf);
    // Evidence section heading and items should appear in the PDF text stream
    expect(text).toContain("Evidence");
    expect(text).toContain("Move-out photos");
    expect(text).toContain("Deductions notice");
  });

  it("does not include evidence section when no evidence provided", () => {
    const pdf = buildLetterPdf("Dear Sir or Madam,\n\nThis is the letter body.", {
      reference: "LLH-TEST",
      generatedOn: "2026-12-04",
    });
    const text = new TextDecoder().decode(pdf);
    // No evidence section heading should appear
    expect(text).not.toContain("Evidence");
  });
});
