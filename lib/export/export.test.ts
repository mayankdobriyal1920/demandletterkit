import { describe, expect, it } from "vitest";
import { letterFilename } from "@/lib/export/filename";
import { buildLetterPdf, toWinAnsi, wrapPdfLines } from "@/lib/export/pdf";

describe("export filenames", () => {
  it("uses only category and opaque reference", () => {
    expect(
      letterFilename("security-deposit", "DLK-D4F1C2AB", "pdf"),
    ).toBe("demand-letter-security-deposit-DLK-D4F1C2AB.pdf");
  });

  it("strips unsafe reference characters", () => {
    expect(letterFilename("refund-demand", "../../etc/passwd", "txt")).toBe(
      "demand-letter-refund-demand-etcpasswd.txt",
    );
  });

  it("falls back when the category is missing", () => {
    expect(letterFilename("", "DLK-1", "txt")).toBe(
      "demand-letter-demand-letter-DLK-1.txt",
    );
  });
});

describe("PDF writer", () => {
  it("maps typographic characters to WinAnsi-safe text", () => {
    expect(toWinAnsi("“quote” — café")).toBe('"quote" - café');
    expect(toWinAnsi("日本")).toBe("??");
  });

  it("wraps long lines and keeps bullets readable", () => {
    const lines = wrapPdfLines(`- ${"a".repeat(200)}`, 40);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines[1].startsWith("    ")).toBe(true);
  });

  it("writes a valid-looking PDF with no personal metadata", () => {
    const pdf = buildLetterPdf("Dear Jordan,\n\nThis is a short letter.", {
      reference: "DLK-D4F1C2AB",
      generatedOn: "2026-12-03",
    });
    const text = Buffer.from(pdf).toString("latin1");

    expect(text.startsWith("%PDF-1.4")).toBe(true);
    expect(text.trimEnd().endsWith("%%EOF")).toBe(true);
    expect(text).toContain("/Title (Demand letter)");
    expect(text).toContain("/Producer (DemandLetterKit)");
    expect(text).not.toContain("/Author");
    expect(text).not.toContain("/Subject");
    expect(text).toContain("Generated 2026-12-03.");
    expect(text).toContain("General information only - not legal advice.");
    expect(text).toContain("Page 1 of 1");
  });

  it("paginates long documents and numbers each page", () => {
    const body = Array.from({ length: 500 }, (_, index) => `Line ${index + 1}`).join("\n");
    const pdf = buildLetterPdf(body, { reference: "DLK-1" });
    const text = Buffer.from(pdf).toString("latin1");

    expect(text).toContain("/Count 12");
    expect(text).toContain("Page 1 of 12");
    expect(text).toContain("Page 12 of 12");
  });

  it("wraps an unusually long name instead of overflowing the page", () => {
    const longName = `Avery ${"Chen ".repeat(30).trim()}`;
    const lines = wrapPdfLines(`Dear ${longName},`);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.every((line) => line.length <= 88)).toBe(true);
  });
});
