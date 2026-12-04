import { describe, expect, it } from "vitest";
import { buildLetterDocx, parseLetterBlocks } from "@/lib/export/docx";
import { letterFilename } from "@/lib/export/filename";

const SAMPLE = `December 3, 2026

Jane Doe
123 Main Street
Springfield, IL 62701

Acme Property Group
456 Oak Avenue
Springfield, IL 62702

Re: Security deposit refund - 123 Main Street

Dear Acme Property Group,

I am writing to request the return of my security deposit.

What I am asking for
1. Return the full deposit of $1,200.
2. Provide an itemized statement of any deductions.

You can reach me by email at jane@example.com.

Sincerely,
Jane Doe

Generated with LegalLetterHub on December 3, 2026. General information only - not legal advice.`;

describe("parseLetterBlocks", () => {
  it("marks the subject line bold", () => {
    const blocks = parseLetterBlocks(SAMPLE);
    expect(blocks).toContainEqual({
      kind: "bold",
      text: "Re: Security deposit refund - 123 Main Street",
    });
  });

  it("marks the requests heading", () => {
    const blocks = parseLetterBlocks(SAMPLE);
    expect(blocks).toContainEqual({ kind: "heading", text: "What I am asking for" });
  });

  it("keeps numbered requests and body as plain paragraphs", () => {
    const blocks = parseLetterBlocks(SAMPLE);
    expect(blocks).toContainEqual({ kind: "plain", text: "1. Return the full deposit of $1,200." });
    expect(blocks).toContainEqual({
      kind: "plain",
      text: "I am writing to request the return of my security deposit.",
    });
  });

  it("marks the closing block and generated note", () => {
    const blocks = parseLetterBlocks(SAMPLE);
    expect(blocks).toContainEqual({ kind: "closing", text: "Sincerely," });
    expect(blocks).toContainEqual({ kind: "closing", text: "Jane Doe" });
    expect(blocks.some((b) => b.kind === "note" && b.text.startsWith("Generated with"))).toBe(true);
  });
});

describe("buildLetterDocx", () => {
  it("produces a valid DOCX (ZIP) payload", async () => {
    const bytes = await buildLetterDocx(SAMPLE, {
      reference: "LLH-D4F1C2AB",
      generatedOn: "2026-12-03",
    });
    expect(bytes.length).toBeGreaterThan(1000);
    // DOCX is a ZIP container: PK\x03\x04 magic
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    expect(bytes[2]).toBe(0x03);
    expect(bytes[3]).toBe(0x04);
  });

  it("produces different output for different letters", async () => {
    const a = await buildLetterDocx(SAMPLE, { reference: "LLH-A" });
    const b = await buildLetterDocx("Different letter body.", { reference: "LLH-B" });
    expect(Buffer.compare(Buffer.from(a), Buffer.from(b))).not.toBe(0);
  });

  it("filename helper supports docx", () => {
    expect(letterFilename("security-deposit", "LLH-D4F1C2AB", "docx")).toBe(
      "legal-letter-security-deposit-LLH-D4F1C2AB.docx",
    );
  });
});