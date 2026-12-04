import { describe, expect, it } from "vitest";
import { paginateLetter, type PrintPage } from "./print-preview";

describe("print-preview pagination", () => {
  it("splits a long letter into pages of the requested size", () => {
    const text = Array.from({ length: 100 }, (_, i) => `line ${i + 1}`).join(
      "\n",
    );
    const pages = paginateLetter(text, 30);
    expect(pages).toHaveLength(4);
    expect(pages[0].lines).toHaveLength(30);
    expect(pages[1].lines).toHaveLength(30);
    expect(pages[2].lines).toHaveLength(30);
    expect(pages[3].lines).toHaveLength(10);
  });

  it("numbers pages from 1 and reports the total", () => {
    const pages = paginateLetter("a\nb\nc", 1);
    expect(pages.map((page) => page.pageNumber)).toEqual([1, 2, 3]);
    expect(pages.every((page) => page.totalPages === 3)).toBe(true);
    expect(pages[0].lines).toEqual(["a"]);
  });

  it("produces a single blank page for an empty letter", () => {
    const pages = paginateLetter("");
    expect(pages).toHaveLength(1);
    expect(pages[0].lines).toEqual([""]);
    expect(pages[0].pageNumber).toBe(1);
    expect(pages[0].totalPages).toBe(1);
  });

  it("never splits a page mid-line", () => {
    const pages = paginateLetter("one\ntwo\nthree", 2);
    expect(pages[0].lines).toEqual(["one", "two"]);
    expect(pages[1].lines).toEqual(["three"]);
  });
});
