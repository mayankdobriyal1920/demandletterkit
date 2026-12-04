"use client";

import { useState } from "react";
import { Copy, Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copyText, downloadFile } from "@/lib/export/download";
import type { TemplateContent } from "@/lib/templates/types";

export function TemplateActions({
  categorySlug,
  content,
}: {
  categorySlug: string;
  content: TemplateContent;
}) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );

  async function copySampleLetter() {
    const ok = await copyText(content.sampleLetter);
    setCopyState(ok ? "copied" : "failed");
    if (ok) {
      setTimeout(() => setCopyState("idle"), 1500);
    }
  }

  function downloadSampleLetter() {
    downloadFile(
      `${categorySlug}-template-letter.txt`,
      "text/plain;charset=utf-8",
      [content.sampleLetter],
    );
  }

  return (
    <div className="mt-4 flex flex-wrap gap-3">
      <Button
        type="button"
        variant="outline"
        onClick={copySampleLetter}
        className="flex-1 sm:flex-auto"
      >
        <Copy aria-hidden="true" className="size-4 mr-1.5" />
        {copyState === "copied"
          ? "Copied"
          : copyState === "failed"
            ? "Copy failed"
            : "Copy sample letter"}
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={downloadSampleLetter}
        className="flex-1 sm:flex-auto"
      >
        <Download aria-hidden="true" className="size-4 mr-1.5" />
        Download TXT
      </Button>
      <Button
        variant="outline"
        href={`/legal-letter-generator?category=${categorySlug}`}
        className="flex-1 sm:flex-auto w-full"
      >
        <FileText aria-hidden="true" className="size-4 mr-1.5" />
        Start from template in generator
      </Button>
    </div>
  );
}
