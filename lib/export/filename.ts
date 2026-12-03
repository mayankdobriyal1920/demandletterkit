import { slugify } from "@/lib/letter/format";

export type ExportFormat = "txt" | "pdf" | "docx";

/**
 * Filenames never contain names, addresses, amounts or letter text (spec §17).
 * Only the category and an opaque reference are used.
 */
export function letterFilename(
  categorySlug: string,
  reference: string,
  format: ExportFormat,
): string {
  const category = slugify(categorySlug) || "demand-letter";
  const safeReference = reference.replace(/[^A-Za-z0-9-]/g, "").slice(0, 24);
  return `demand-letter-${category}${safeReference ? `-${safeReference}` : ""}.${format}`;
}
