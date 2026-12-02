import type { Metadata } from "next";

/** Utility for pages that must stay out of search results (spec §4.2, §19.1). */
export function noindexMetadata(
  title: string,
  description?: string,
): Metadata {
  return {
    title,
    description,
    robots: { index: false, follow: false, nocache: true },
  };
}
