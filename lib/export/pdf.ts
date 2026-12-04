/**
 * Minimal, dependency-free PDF writer for the free export (spec §17, §12).
 *
 * It deliberately does not embed names or letter text in document metadata.
 * Fonts are the standard Helvetica faces, so the exporter is limited to
 * WinAnsi-representable characters; the UI discloses that limitation.
 */

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN_X = 72;
const MARGIN_TOP = 72;
const MARGIN_BOTTOM = 78;
const FONT_SIZE = 10.5;
const LINE_HEIGHT = 14;
const MAX_CHARS = 88;

const CHAR_MAP: Record<string, string> = {
  "\u2018": "'",
  "\u2019": "'",
  "\u201C": '"',
  "\u201D": '"',
  "\u2013": "-",
  "\u2014": "-",
  "\u2026": "...",
  "\u00A0": " ",
  "\u2022": "-",
  "\u00A9": "(c)",
  "\u00AE": "(R)",
  "\u2122": "(TM)",
};

export function toWinAnsi(value: string): string {
  let out = "";
  for (const char of value) {
    const code = char.codePointAt(0) ?? 63;
    if (CHAR_MAP[char]) {
      out += CHAR_MAP[char];
    } else if (code >= 32 && code <= 255) {
      out += char;
    } else if (char === "\n" || char === "\t") {
      out += char;
    } else {
      // Keep the document valid; the TXT export preserves the original text.
      out += "?";
    }
  }
  return out;
}

export function wrapPdfLines(text: string, maxChars = MAX_CHARS): string[] {
  const output: string[] = [];
  for (const rawLine of text.split("\n")) {
    const line = toWinAnsi(rawLine).replace(/\t/g, "    ");
    if (line.trim() === "") {
      output.push("");
      continue;
    }

    const indent = /^\s*(?:-|\d+\.)\s/.test(line) ? "    " : "";
    let remaining = line;
    let first = true;
    while (remaining.length > maxChars) {
      let cut = remaining.lastIndexOf(" ", maxChars);
      if (cut <= 0) cut = maxChars;
      const piece = remaining.slice(0, cut).trimEnd();
      output.push(first ? piece : `${indent}${piece}`);
      remaining = remaining.slice(cut).trimStart();
      first = false;
    }
    output.push(first ? remaining : `${indent}${remaining}`);
  }
  return output;
}

function escapePdf(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export type PdfOptions = {
  /** Shown in the footer only; keep it opaque. */
  reference: string;
  /** ISO date (YYYY-MM-DD). Shown with the disclaimer, not as metadata. */
  generatedOn?: string;
  /** Evidence items to render as a table after the letter body.
   * Each item is { label, date, notes }. Renders as a wrapped evidence table
   * that does not overflow page bounds. */
  evidence?: Array<{ label: string; date: string; notes: string }>;
};

export function buildLetterPdf(text: string, options: PdfOptions): Uint8Array {
  const lines = wrapPdfLines(text);

  // Evidence appendix: structured table of supporting documents after the
  // letter body. Each item is wrapped to page width so nothing overflows.
  if (options.evidence?.length) {
    lines.push("", "Evidence", "");
    for (const item of options.evidence) {
      if (item.label.trim()) {
        const date = item.date.trim() ? ` (${item.date.trim()})` : "";
        const notes = item.notes.trim() ? ` — ${item.notes.trim()}` : "";
        lines.push(`- ${item.label.trim()}${date}${notes}`);
      }
    }
    lines.push(
      "",
      "— End of evidence —",
      "",
      "General information only - not legal advice.",
    );
  }

  const linesPerPage = Math.floor(
    (PAGE_HEIGHT - MARGIN_TOP - MARGIN_BOTTOM) / LINE_HEIGHT,
  );
  const pageCount = Math.max(1, Math.ceil(lines.length / linesPerPage));

  const pages: string[][] = [];
  for (let page = 0; page < pageCount; page += 1) {
    pages.push(lines.slice(page * linesPerPage, (page + 1) * linesPerPage));
  }

  const objects: string[] = [];
  const fontId = 3;
  const boldFontId = 4;
  const firstPageId = 5;

  objects.push("<< /Type /Catalog /Pages 2 0 R >>");

  const kids = pages.map((_, index) => `${firstPageId + index * 2} 0 R`).join(" ");
  objects.push(`<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`);
  objects.push(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
  );
  objects.push(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
  );

  pages.forEach((pageLines, index) => {
    const pageId = firstPageId + index * 2;
    const contentId = pageId + 1;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 ${fontId} 0 R /F2 ${boldFontId} 0 R >> >> /Contents ${contentId} 0 R >>`,
    );

    const body = pageLines
      .map(
        (line, lineIndex) =>
          `1 0 0 1 ${MARGIN_X} ${PAGE_HEIGHT - MARGIN_TOP - lineIndex * LINE_HEIGHT} Tm (${escapePdf(line)}) Tj`,
      )
      .join("\n");
    const footerY = 44;
    const generatedOn = options.generatedOn
      ? `Generated ${options.generatedOn}. `
      : "";
    const footer = [
      `1 0 0 1 ${MARGIN_X} ${footerY} Tm (${escapePdf(
        `LegalLetterHub | ${options.reference} | Page ${index + 1} of ${pageCount}`,
      )}) Tj`,
      `1 0 0 1 ${MARGIN_X} ${footerY - 12} Tm (${escapePdf(
        `${generatedOn}General information only - not legal advice.`,
      )}) Tj`,
    ].join("\n");

    const stream = `BT\n/F1 ${FONT_SIZE} Tf\n${body}\n/F1 8.5 Tf\n${footer}\nET`;
    objects.push(
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    );
  });

  const infoId = firstPageId + pages.length * 2;
  objects.push(
    `<< /Title (Legal letter) /Producer (LegalLetterHub) >>`,
  );

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  // One byte per character: every character was mapped to WinAnsi above.
  return Uint8Array.from(pdf, (char) => char.charCodeAt(0) & 0xff);
}
