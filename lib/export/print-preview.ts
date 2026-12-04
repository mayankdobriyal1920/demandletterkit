/**
 * Print-preview pagination (spec §17).
 *
 * Splits a composed letter into print-ready pages so the writer can inspect
 * exactly how it will look on paper before sending it to the printer. This is
 * a pure function — no DOM, no user data leaves the client.
 */

export type PrintPage = {
  lines: string[];
  pageNumber: number;
  totalPages: number;
};

/** Roughly US Letter body lines at 11pt with 1-inch margins. */
export const DEFAULT_LINES_PER_PAGE = 44;

/**
 * Chunk the letter text into pages. Empty letters still produce a single
 * blank page so the preview never renders nothing.
 */
export function paginateLetter(
  text: string,
  linesPerPage: number = DEFAULT_LINES_PER_PAGE,
): PrintPage[] {
  const lines = text.split("\n");
  const totalPages = Math.max(1, Math.ceil(lines.length / linesPerPage));
  const pages: PrintPage[] = [];
  for (let page = 0; page < totalPages; page += 1) {
    pages.push({
      lines: lines.slice(page * linesPerPage, (page + 1) * linesPerPage),
      pageNumber: page + 1,
      totalPages,
    });
  }
  return pages;
}
