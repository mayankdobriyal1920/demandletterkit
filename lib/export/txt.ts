/**
 * Consistent line wrapping for TXT export (spec §17).
 *
 * Wraps each line of a composed letter to a fixed width at word boundaries,
 * preserving paragraph breaks (blank lines) so the TXT file reads well in any
 * text editor without horizontal scrolling. The composer's paragraph structure
 * is preserved: blank lines stay blank, and each paragraph is wrapped
 * independently.
 */

export const DEFAULT_TXT_WIDTH = 80;

/** Wrap a single line to maxChars at word boundaries. */
function wrapLine(line: string, maxChars: number): string[] {
  if (line.length <= maxChars) return [line];
  const words = line.split(/\s+/).filter(Boolean);
  const wrapped: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current.length === 0 ? word : `${current} ${word}`;
    if (next.length <= maxChars) {
      current = next;
    } else {
      if (current.length > 0) wrapped.push(current);
      if (word.length > maxChars) {
        // Forcibly break an overlong word.
        for (let i = 0; i < word.length; i += maxChars) {
          wrapped.push(word.slice(i, i + maxChars));
        }
        current = "";
      } else {
        current = word;
      }
    }
  }
  if (current.length > 0) wrapped.push(current);
  return wrapped;
}

/**
 * Wrap the whole letter text to a consistent width. Blank lines (paragraph
 * breaks) are preserved.
 */
export function wrapTxtLines(
  text: string,
  maxChars: number = DEFAULT_TXT_WIDTH,
): string[] {
  const lines = text.split("\n");
  const wrapped: string[] = [];
  for (const line of lines) {
    wrapped.push(...wrapLine(line, maxChars));
  }
  return wrapped;
}

/**
 * Build the TXT export body: the letter text wrapped to a consistent width,
 * with a trailing newline.
 */
export function buildLetterTxt(
  text: string,
  options?: { width?: number },
): string {
  const lines = wrapTxtLines(text, options?.width);
  return lines.join("\n") + "\n";
}
