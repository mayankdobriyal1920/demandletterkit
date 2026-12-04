import { describe, expect, it } from "vitest";
import { getGuide, guides, isStaleGuide, publishedGuides } from "./data";

describe("guide publication", () => {
  it("lists a complete launch library", () => {
    const published = publishedGuides();

    // The launch library covers all suggested clusters; it grows over time,
    // so only a minimum is asserted here.
    expect(published.length).toBeGreaterThanOrEqual(8);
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

  describe("stale-content detection and unpublish path", () => {
    const staleGuide = {
      ...guides[0],
      slug: "stale-guide",
      title: "Stale guide",
      nextReview: "2020-01-01",
    };

    it("flags a guide whose review date has passed", () => {
      expect(isStaleGuide(staleGuide, new Date("2026-12-04"))).toBe(true);
    });

    it("does not flag a guide whose review date is in the future", () => {
      expect(isStaleGuide(guides[0], new Date("2026-12-04"))).toBe(false);
    });

    it("excludes stale guides from the index and routes", () => {
      guides.push(staleGuide);
      try {
        expect(publishedGuides(new Date("2026-12-04"))).not.toContain(
          staleGuide,
        );
        expect(getGuide("stale-guide", new Date("2026-12-04"))).toBeNull();
      } finally {
        const index = guides.indexOf(staleGuide);
        if (index !== -1) guides.splice(index, 1);
      }
    });
  });
});
