/**
 * Editable DOCX export (spec §17) — the paid, Word-ready format.
 *
 * Built with the `docx` OOXML library: real paragraphs a user can edit in
 * Word, LibreOffice or Google Docs, 1-inch margins, Times New Roman 12 pt,
 * and a footer with the opaque reference and page numbers — mirroring the
 * free PDF. Document metadata stays neutral: no names, addresses, amounts
 * or letter text (spec §17).
 */
import {
  AlignmentType,
  Document,
  Footer,
  PageNumber,
  Packer,
  Paragraph,
  TextRun,
} from "docx";

export type DocxOptions = {
  /** Shown in the footer only; keep it opaque. */
  reference: string;
  /** ISO date (YYYY-MM-DD). Shown with the disclaimer, not as metadata. */
  generatedOn?: string;
  /** Evidence items to render as a section after the letter body.
   * Each item is { label, date, notes }. Renders as separate paragraphs
   * that paginate naturally and do not overflow page bounds. */
  evidence?: Array<{ label: string; date: string; notes: string }>;
};

export type LetterBlock =
  | { kind: "plain"; text: string }
  | { kind: "bold"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "closing"; text: string }
  | { kind: "note"; text: string };

/**
 * Turn the composed plain-text letter into structured blocks.
 * Heuristics mirror composeLetter's output shape:
 * - "Re: …"                       → bold subject
 * - "What I am asking for"        → section heading
 * - "Sincerely," / sign-off block → closing paragraphs with space above
 * - "Generated with …"            → small note
 * - everything else               → plain paragraphs
 */
export function parseLetterBlocks(text: string): LetterBlock[] {
  const blocks: LetterBlock[] = [];
  const paragraphs = text.split(/\n{2,}/);

  paragraphs.forEach((paragraph, paragraphIndex) => {
    const lines = paragraph.split("\n").filter((line) => line.trim() !== "");
    if (lines.length === 0) return;

    // Closing block: "Sincerely," (or similar) followed by name/entity lines
    if (/^(Sincerely|Kind regards|Regards|Thank you),?$/i.test(lines[0])) {
      lines.forEach((line) => blocks.push({ kind: "closing", text: line }));
      return;
    }

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const next = lines[i + 1] ?? "";
      if (/^Generated with LegalLetterHub/i.test(line)) {
        blocks.push({ kind: "note", text: line });
      } else if (/^Re:\s/i.test(line)) {
        blocks.push({ kind: "bold", text: line });
      } else if (
        // A short line without terminal punctuation that introduces a list
        // is a section heading (e.g. "What I am asking for" before "1. …").
        /^\d+\.\s|^\-\s/.test(next.trim()) &&
        line.length < 60 &&
        !/[.!?]$/.test(line) &&
        !/^(Dear|Sincerely|Regards)/i.test(line)
      ) {
        blocks.push({ kind: "heading", text: line });
      } else {
        blocks.push({ kind: "plain", text: line });
      }
    }
  });

  return blocks;
}

/**
 * Build the editable .docx as bytes. Standard business-letter layout:
 * US Letter, 1-inch margins, Times New Roman 12 pt, single spacing with
 * space between paragraphs.
 */
export async function buildLetterDocx(
  text: string,
  options: DocxOptions,
): Promise<Uint8Array> {
  const blocks = parseLetterBlocks(text);
  const children: Paragraph[] = [];

  for (const block of blocks) {
    switch (block.kind) {
      case "bold":
        children.push(
          new Paragraph({
            children: [new TextRun({ text: block.text, bold: true })],
            spacing: { before: 120, after: 200 },
          }),
        );
        break;
      case "heading":
        children.push(
          new Paragraph({
            children: [new TextRun({ text: block.text, bold: true })],
            heading: "Heading2",
            spacing: { before: 240, after: 120 },
          }),
        );
        break;
      case "closing":
        children.push(
          new Paragraph({
            children: [new TextRun({ text: block.text })],
            spacing: { before: 200, after: 0 },
          }),
        );
        break;
      case "note":
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: block.text, italics: true, size: 18, color: "666666" }),
            ],
            spacing: { before: 360 },
          }),
        );
        break;
      default:
        children.push(
          new Paragraph({
            children: [new TextRun({ text: block.text })],
            spacing: { after: 160 },
          }),
        );
    }
  }

  // Evidence appendix: structured table of supporting documents after the
  // letter body. Each item renders as its own paragraph that paginates
  // naturally and does not overflow page bounds.
  if (options.evidence?.length) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: "Evidence", bold: true })],
        spacing: { before: 240, after: 120 },
        heading: "Heading2",
      }),
    );
    for (const item of options.evidence) {
      if (item.label.trim()) {
        const date = item.date.trim() ? ` (${item.date.trim()})` : "";
        const notes = item.notes.trim() ? ` — ${item.notes.trim()}` : "";
        children.push(
          new Paragraph({
            children: [new TextRun({ text: `- ${item.label.trim()}${date}${notes}` })],
            spacing: { after: 80 },
          }),
        );
      }
    }
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: "— End of evidence —",
            italics: true,
            size: 18,
            color: "666666",
          }),
        ],
        spacing: { before: 240, after: 0 },
      }),
    );
  }

  const generatedOn = options.generatedOn ?? new Date().toISOString().slice(0, 10);

  const doc = new Document({
    creator: "LegalLetterHub",
    title: "Legal letter",
    description: "General information only - not legal advice.",
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 }, // US Letter
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }, // 1 inch
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                children: [
                  new TextRun({
                    text: `LegalLetterHub | ${options.reference} | Page `,
                    size: 17,
                    color: "666666",
                  }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 17, color: "666666" }),
                  new TextRun({ text: " of ", size: 17, color: "666666" }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 17, color: "666666" }),
                  new TextRun({
                    text: `   Generated ${generatedOn}. General information only - not legal advice.`,
                    size: 17,
                    color: "666666",
                  }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return new Uint8Array(buffer);
}