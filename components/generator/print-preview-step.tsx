"use client";

import { ArrowLeft, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { paginateLetter, DEFAULT_LINES_PER_PAGE } from "@/lib/export/print-preview";
import type { ComposedLetter } from "@/lib/letter/compose";
import type { LaunchCategorySlug } from "@/lib/letter/types";
import { cn } from "@/lib/utils";

export function PrintPreviewStep({
  categorySlug,
  jurisdictionName,
  letter,
  onPrint,
  onClose,
}: {
  categorySlug: LaunchCategorySlug;
  jurisdictionName?: string;
  letter: ComposedLetter;
  onPrint: () => void;
  onClose: () => void;
}) {
  const pages = paginateLetter(letter.text, DEFAULT_LINES_PER_PAGE);
  const generatedOn = new Date().toISOString().slice(0, 10);

  return (
    <section className="space-y-6">
      <div className="glass-panel rounded-glass p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[0.6875rem] font-semibold tracking-[0.16em] text-royal uppercase">
              Print preview
            </p>
            <h2 className="mt-1 text-xl font-semibold text-navy">
              {categorySlug === "security-deposit"
                ? "Security deposit demand"
                : categorySlug.replace(/-/g, " ").replace(/\b\w/g, (c) =>
                    c.toUpperCase(),
                  )}
            </h2>
            <p className="mt-1 text-sm text-ink/65">
              Review exactly how the letter will look on paper. Page breaks,
              margins and the reference footer match the printed output.
            </p>
          </div>
          <Badge tone="mist">{pages.length} page{pages.length === 1 ? "" : "s"}</Badge>
        </div>

        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-ink/8 bg-white/55 px-3 py-2.5">
            <dt className="text-[0.6875rem] font-semibold tracking-wide text-ink/50 uppercase">
              Reference
            </dt>
            <dd className="mt-0.5 font-mono text-sm text-navy">
              {letter.reference}
            </dd>
          </div>
          <div className="rounded-xl border border-ink/8 bg-white/55 px-3 py-2.5">
            <dt className="text-[0.6875rem] font-semibold tracking-wide text-ink/50 uppercase">
              Template
            </dt>
            <dd className="mt-0.5 font-mono text-sm text-navy">
              {letter.templateVersion}
            </dd>
          </div>
          <div className="rounded-xl border border-ink/8 bg-white/55 px-3 py-2.5">
            <dt className="text-[0.6875rem] font-semibold tracking-wide text-ink/50 uppercase">
              Legal sources
            </dt>
            <dd className="mt-0.5 font-mono text-sm text-navy">
              {letter.legalSourceVersion}
            </dd>
          </div>
        </dl>
      </div>

      <section className="rounded-glass border border-ink/10 bg-white/45 p-5 backdrop-blur-md max-w-2xl mx-auto">
        <p className="text-[0.6875rem] font-semibold tracking-wide text-ink/50 uppercase mb-3">
          Letter preview
        </p>
        <div className="prose-sm max-w-none" aria-label="Print preview">
          {pages.map((page) => (
            <article
              key={page.pageNumber}
              className={cn(
                "relative break-inside-avoid border border-ink/10 bg-white rounded-2xl p-8 mb-8 shadow-sm",
                page.pageNumber < pages.length ? "pb-12" : "pb-6",
              )}
            >
              <pre className="font-serif text-[11pt] leading-relaxed text-ink/90 whitespace-pre-wrap">
                {page.lines.join("\n")}
              </pre>
              <footer className="mt-6 pt-4 border-t border-ink/10 flex items-center justify-between text-[8.5pt] text-ink/50 font-mono">
                <span>
                  LegalLetterHub &middot; {letter.reference}
                </span>
                <span>
                  Page {page.pageNumber} of {pages.length}
                </span>
              </footer>
            </article>
          ))}
        </div>
        <p className="mt-2 text-[0.75rem] text-ink/50 leading-relaxed">
          {generatedOn ? `Generated ${generatedOn}. ` : ""}
          General information only - not legal advice.
        </p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          onClick={onClose}
          className="flex-1 sm:flex-auto"
        >
          <ArrowLeft aria-hidden="true" className="size-4 mr-1.5" />
          Close preview
        </Button>
        <Button
          type="button"
          onClick={onPrint}
          className="flex-1 sm:flex-auto"
        >
          <Printer className="size-4 mr-1.5" aria-hidden="true" />
          Print now
        </Button>
      </div>
    </section>
  );
}
