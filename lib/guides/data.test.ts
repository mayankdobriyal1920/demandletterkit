import { describe, expect, it } from "vitest";
import { getGuide, guides, publishedGuides } from "./data";

describe("guide publication", () => {
  it("lists a complete launch library", () => {
    const published = publishedGuides();

    expect(published.length).toBeGreaterThanOrEqual(8);
    expect(published.length).toBeLessThanOrEqual(12);
    expect(
      published.every(
        (guide) =>
          guide.steps.length > 0 &&
          guide.limits.length > 0 &&
          guide.sources.length > 0 &&
          guide.author.trim() !== "" &&
          guide.reviewer.trim() !== "",
      ),
    ).toBe(true);
  });

  it("excludes incomplete published guides from the index and routes", () => {
    const incompleteGuides = [
      { ...guides[0], slug: "missing-title", title: "" },
      { ...guides[0], slug: "missing-sources", sources: [] },
      {
        ...guides[0],
        slug: "insecure-source",
        sources: [{ label: "Example source", url: "http://example.test" }],
      },
    ];
    guides.push(...incompleteGuides);

    try {
      for (const guide of incompleteGuides) {
        expect(publishedGuides()).not.toContain(guide);
        expect(getGuide(guide.slug)).toBeNull();
      }
    } finally {
      for (const guide of incompleteGuides) {
        const index = guides.indexOf(guide);
        if (index !== -1) guides.splice(index, 1);
      }
    }
  });
});
