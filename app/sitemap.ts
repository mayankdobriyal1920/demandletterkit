import type { MetadataRoute } from "next";
import { availableCategories } from "@/lib/categories";
import { site } from "@/lib/site";

/**
 * Only pages that are indexable and carry real content belong in the sitemap
 * (spec §19.1). Draft policies, the generator preview and state pages are
 * intentionally excluded until they clear their publication gates.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes = [
    "",
    "/templates",
    "/pricing",
    "/tools",
    "/about",
    "/contact",
    "/trust-center",
    "/affiliate-disclosure",
  ];

  return [
    ...staticRoutes.map((path) => ({
      url: `${site.url}${path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...availableCategories.map((category) => ({
      url: `${site.url}/templates/${category.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
