import { describe, expect, it } from "vitest";
import { availableCategories, categories } from "@/lib/categories";
import {
  getPublishedTemplateSlugs,
  getTemplateContent,
} from "@/lib/templates/content";

describe("template publication gate", () => {
  it("publishes only categories marked available", () => {
    expect(getPublishedTemplateSlugs()).toEqual(
      availableCategories.map((category) => category.slug),
    );
    expect(getTemplateContent("contractor-dispute")).not.toBeNull();

    for (const category of categories.filter(
      (item) => item.availability === "in-development",
    )) {
      expect(getTemplateContent(category.slug)).toBeNull();
    }
  });
});
