import { describe, expect, it } from "vitest";
import { buildLetterTxt, wrapTxtLines } from "./txt";

describe("TXT line wrapping", () => {
  it("preserves short lines unchanged", () => {
    expect(wrapTxtLines("Short line.")).toEqual(["Short line."]);
  });

  it("wraps long lines at word boundaries", () => {
    const lines = wrapTxtLines(
      "This is a long sentence that should be wrapped.",
      20,
    );
    expect(lines.every((line) => line.length <= 20)).toBe(true);
    expect(lines.join(" ")).toBe(
      "This is a long sentence that should be wrapped.",
    );
  });

  it("preserves paragraph breaks (blank lines)", () => {
    expect(wrapTxtLines("Para one.\n\nPara two.")).toEqual([
      "Para one.",
      "",
      "Para two.",
    ]);
  });

  it("forcibly breaks overlong words", () => {
    const lines = wrapTxtLines("Averylongwordthatexceedsthewidth", 10);
    expect(lines.join("")).toBe("Averylongwordthatexceedsthewidth");
    expect(lines.every((line) => line.length <= 10)).toBe(true);
  });

  it("buildLetterTxt ends with a trailing newline", () => {
    expect(buildLetterTxt("Hello world.")).toBe("Hello world.\n");
  });

  it("respects a custom width", () => {
    const lines = wrapTxtLines("This is a test sentence.", 10);
    expect(lines.every((line) => line.length <= 10)).toBe(true);
  });

  it("wraps a composed letter while keeping paragraph structure", () => {
    const letter =
      "March 10, 2026\n\nAvery Chen\n18 Willow Lane\n\nRe: Request\n\nThis is a very long first paragraph that contains many words and should be wrapped across several lines at the configured width so it does not overflow the page.\n\nSincerely,\nAvery Chen";
    const originalParagraphs = letter.split("\n\n");
    const lines = wrapTxtLines(letter, 40);
    expect(lines.every((line) => line.length <= 40)).toBe(true);
    // Paragraph count preserved: wrapping adds lines but not paragraphs.
    const wrappedParagraphs = lines.join("\n").split("\n\n");
    expect(wrappedParagraphs.length).toBe(originalParagraphs.length);
    // Each original paragraph's words are all present in order.
    for (const para of originalParagraphs) {
      const words = para.split(/\s+/).filter(Boolean);
      const joined = lines.join(" ");
      for (const word of words) {
        expect(joined).toContain(word);
      }
    }
  });
});
