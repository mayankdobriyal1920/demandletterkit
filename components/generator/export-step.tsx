"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Loader2,
  Lock,
  Mail,
  Printer,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { useLicense } from "@/hooks/useLicense";
import { Button } from "@/components/ui/button";
import { getCategory } from "@/lib/categories";
import { composeLetter } from "@/lib/letter/compose";
import type { LaunchCategorySlug } from "@/lib/letter/types";
import { scoreReadiness } from "@/lib/letter/readiness";
import { buildLetterDocx } from "@/lib/export/docx";
import { copyText, downloadFile } from "@/lib/export/download";
import { letterFilename } from "@/lib/export/filename";
import { buildLetterPdf } from "@/lib/export/pdf";
import { buildLetterTxt } from "@/lib/export/txt";
import type { Draft } from "@/lib/drafts";
import { flushDraft } from "@/lib/use-draft";
import { LicenseKeyEntry } from "@/components/license/LicenseKeyEntry";
import { PrintPreviewStep } from "./print-preview-step";

type Confirmation = {
  format: string;
  reference: string;
  at: string;
};

export function ExportStep({
  draft,
  categorySlug,
  jurisdictionName,
  onBack,
}: {
  draft: Draft;
  categorySlug: LaunchCategorySlug;
  jurisdictionName?: string;
  onBack: () => void;
}) {
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const [docxState, setDocxState] = useState<"idle" | "building" | "done" | "failed">("idle");
  const [previewingPrint, setPreviewingPrint] = useState(false);
  const [emailState, setEmailState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const { isActive, plan } = useLicense();
  const licensed = isActive && plan !== "free";

  const category = getCategory(categorySlug);
  const letter = composeLetter({
    categorySlug,
    data: draft.data,
    today: new Date(),
    draftId: draft.id,
    jurisdictionName,
  });
  const readiness = scoreReadiness(categorySlug, draft.data);

  function confirm(format: string) {
    flushDraft();
    setConfirmation({
      format,
      reference: letter.reference,
      at: new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }),
    });
  }

  function downloadTxt() {
    const txt = buildLetterTxt(letter.text);
    downloadFile(
      letterFilename(categorySlug, letter.reference, "txt"),
      "text/plain;charset=utf-8",
      [txt],
    );
    confirm("TXT");
  }

  async function downloadPdf() {
    const fileName = letterFilename(categorySlug, letter.reference, "pdf");
    const start = Date.now();
    try {
      const response = await fetch("/api/v1/letters/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categorySlug,
          draftId: draft.id,
          data: draft.data,
          jurisdictionName,
        }),
      });
      if (!response.ok) throw new Error(`Server returned ${response.status}`);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = fileName;
      anchor.rel = "noopener";
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      const duration = Date.now() - start;
      confirm("PDF");
      // Log server-side generation timing for the p95 budget target.
      console.log(
        `[EXPORT] Server PDF generated in ${duration}ms for ${fileName}`,
      );
    } catch {
      // Fall back to client-side generation if the server endpoint is unavailable.
      const pdf = buildLetterPdf(letter.text, {
        reference: letter.reference,
        generatedOn: new Date().toISOString().slice(0, 10),
        evidence: Array.isArray(draft.data.facts?.evidence)
          ? draft.data.facts.evidence.filter((item) => item.label.trim())
          : [],
      });
      downloadFile(fileName, "application/pdf", [pdf]);
      const duration = Date.now() - start;
      console.log(
        `[EXPORT] Client PDF fallback generated in ${duration}ms for ${fileName}`,
      );
      confirm("PDF");
    }
  }

  async function downloadDocx() {
    setDocxState("building");
    try {
      const docx = await buildLetterDocx(letter.text, {
        reference: letter.reference,
        generatedOn: new Date().toISOString().slice(0, 10),
        evidence: Array.isArray(draft.data.facts?.evidence)
          ? draft.data.facts.evidence.filter((item) => item.label.trim())
          : [],
      });
      downloadFile(
        letterFilename(categorySlug, letter.reference, "docx"),
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        [docx],
      );
      setDocxState("done");
      flushDraft();
      confirm("DOCX");
    } catch {
      setDocxState("failed");
    }
  }

  async function copy() {
    const ok = await copyText(letter.text);
    setCopyState(ok ? "copied" : "failed");
  }

  function print() {
    flushDraft();
    confirm("Print");
    window.print();
  }

  async function emailSelf(formData: {
    email: string;
    consent: boolean;
  }) {
    setEmailState("sending");
    setEmailError(null);
    try {
      const response = await fetch("/api/v1/letter/email-self", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email.trim(),
          letterText: letter.text,
          reference: letter.reference,
          category: category?.slug,
          consent: formData.consent,
        }),
      });
      const body = (await response.json()) as Record<string, unknown>;
      if (!response.ok || !body.success) {
        setEmailState("failed");
        setEmailError(
          typeof body.message === "string" ? body.message : "Could not send the email.",
        );
        return;
      }
      setEmailState("sent");
      flushDraft();
      confirm("Email");
    } catch {
      setEmailState("failed");
      setEmailError("Could not send the email. Try again later.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-glass p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[0.6875rem] font-semibold tracking-[0.16em] text-royal uppercase">
              Export
            </p>
            <h2 className="mt-1 text-xl font-semibold text-navy">
              {category?.name ?? "Your legal letter"}
            </h2>
            <p className="mt-1 text-sm text-ink/65">
              Free copies are complete and unwatermarked. No account is needed.
            </p>
          </div>
          <Badge tone="mist">Readiness {readiness.score}/100</Badge>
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
      </section>

      {previewingPrint ? (
        <PrintPreviewStep
          categorySlug={categorySlug}
          jurisdictionName={jurisdictionName}
          letter={letter}
          onPrint={print}
          onClose={() => setPreviewingPrint(false)}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <ExportCard
            icon={<Copy aria-hidden="true" className="size-5" />}
            title="Copy text"
            description="Paste into email or a word processor."
            action={
              <Button type="button" variant="outline" onClick={copy}>
                <Copy aria-hidden="true" className="size-4" />
                {copyState === "copied"
                  ? "Copied"
                  : copyState === "failed"
                    ? "Copy failed"
                    : "Copy letter"}
              </Button>
            }
          />
          <ExportCard
            icon={<Printer aria-hidden="true" className="size-5" />}
            title="Print"
            description="Preview how the letter will look on paper, then print."
            action={
              <Button type="button" variant="outline" onClick={() => setPreviewingPrint(true)}>
                <Printer aria-hidden="true" className="size-4" />
                Preview print
              </Button>
            }
          />
          <ExportCard
            icon={<FileText aria-hidden="true" className="size-5" />}
            title="Plain text (.txt)"
            description="Keeps every word and works in any editor."
            action={
              <Button type="button" variant="outline" onClick={downloadTxt}>
                <Download aria-hidden="true" className="size-4" />
                Download TXT
              </Button>
            }
          />
          <ExportCard
            icon={<FileText aria-hidden="true" className="size-5" />}
            title="Basic PDF (.pdf)"
            description="US Letter pages with page numbers and a general-information footer. Characters outside Latin-1 become ? — TXT keeps the original text. This PDF is not tagged for screen readers; download TXT for a text alternative."
            action={
              <Button type="button" variant="outline" onClick={downloadPdf}>
                <Download aria-hidden="true" className="size-4" />
                Download PDF
              </Button>
            }
          />
          <ExportCard
            icon={<Mail aria-hidden="true" className="size-5" />}
            title="Email to myself"
            description="Send a copy to your inbox with your explicit consent."
            action={
              <div className="space-y-3">
                <label className="flex items-start gap-2 text-sm leading-relaxed">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value.trim())}
                    placeholder="you@example.com"
                    className="flex-shrink-0 w-full sm:w-auto border rounded px-2 py-1.5 text-sm disabled:opacity-50"
                    disabled={emailState === "sending"}
                  />
                  <span className="mt-0.5 text-ink/60">Send this letter to:</span>
                </label>
                <label className="flex items-center gap-2 text-sm text-ink/70 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="shrink-0"
                    disabled={emailState === "sending"}
                  />
                  I explicitly consent to this letter being emailed to the
                  address above. No copy is stored on our servers.
                </label>
                {emailError ? (
                  <p className="rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-sm text-ink/75">
                    {emailError}
                  </p>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  disabled={
                    emailState === "sending" ||
                    !consent ||
                    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
                  }
                  onClick={() => emailSelf({ email, consent })}
                  className="w-full sm:w-auto"
                >
                  {emailState === "sending" ? (
                    <>
                      <Loader2 aria-hidden="true" className="size-4 animate-spin mr-1.5" />
                      Sending…
                    </>
                  ) : emailState === "sent" ? (
                    <>
                      <Check className="size-4 mr-1.5 text-success" aria-hidden="true" />
                      Sent
                    </>
                  ) : (
                    <>
                      <Mail aria-hidden="true" className="size-4 mr-1.5" />
                      Send to my email
                    </>
                  )}
                </Button>
              </div>
            }
          />
        </div>
      )}

      {copyState === "failed" ? (
        <p role="status" className="rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-ink/75">
          Copying was blocked by the browser. Select the text in the preview and
          copy it manually, or download the TXT file.
        </p>
      ) : null}

      {confirmation ? (
        <section
          role="status"
          className="rounded-glass border border-royal/20 bg-[linear-gradient(155deg,rgba(228,236,252,0.75),rgba(255,255,255,0.85))] p-5 backdrop-blur-md"
        >
          <h2 className="flex items-center gap-2 text-sm font-semibold text-navy">
            <Check aria-hidden="true" className="size-4 text-royal" />
            {confirmation.format === "Print"
              ? "Print dialog opened"
              : confirmation.format === "Email"
                ? "Email sent"
                : `${confirmation.format} download started`}
          </h2>
          <p className="mt-1 text-sm text-ink/70">
            Reference <span className="font-mono">{confirmation.reference}</span>{" "}
            · {confirmation.at}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink/55">
            Keep the reference if you contact support. This free export has no
            receipt or charge.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <Link
              href="/refund-policy"
              className="font-semibold text-royal hover:underline"
            >
              Refund policy
            </Link>
            <Link
              href="/contact"
              className="font-semibold text-royal hover:underline"
            >
              Contact support
            </Link>
          </div>
        </section>
      ) : null}

      <section className="rounded-glass border border-ink/10 bg-white/45 p-5 backdrop-blur-md">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-royal">
            <FileText aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-navy">
              Editable DOCX
              {licensed ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success-soft px-2 py-0.5 text-xs font-semibold text-success">
                  <CheckCircle2 aria-hidden="true" className="size-3" />
                  Included in your plan
                </span>
              ) : (
                <Badge tone="neutral">Paid plans</Badge>
              )}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink/65">
              {licensed ? (
                <>
                  A Word-ready editable document with standard margins — open
                  it in Word, LibreOffice or Google Docs and edit every line.
                </>
              ) : (
                <>
                  The editable Word document is included with paid plans. The
                  free TXT, PDF, copy and print options are complete copies
                  with no watermark.
                </>
              )}
            </p>
            {licensed ? (
              <Button
                type="button"
                onClick={downloadDocx}
                disabled={docxState === "building"}
                className="mt-3"
              >
                {docxState === "building" ? (
                  <>
                    <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                    Building…
                  </>
                ) : (
                  <>
                    <Download aria-hidden="true" className="size-4" />
                    Download DOCX
                  </>
                )}
              </Button>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Button type="button" variant="outline" href="/pricing">
                  <Lock aria-hidden="true" className="size-4" />
                  Upgrade to unlock DOCX
                </Button>
                <span className="text-xs text-ink/55">From $9.99 one-time</span>
              </div>
            )}
            {docxState === "failed" && (
              <Alert tone="error" className="mt-2">
                The DOCX build failed — try again, or use the PDF/TXT export.
              </Alert>
            )}
          </div>
        </div>
      </section>

      <LicenseKeyEntry className="mt-6" compact />

      <section className="glass rounded-glass p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-navy">
          <ShieldCheck aria-hidden="true" className="size-4 text-royal" />
          Before you send
        </h2>
        <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-ink/70">
          <li>Re-read every date and amount against your records.</li>
          <li>
            Check any official deadline yourself — this letter does not calculate
            one.
          </li>
          <li>
            Keep a copy of the letter and proof of sending. See the{" "}
            <Link href="/guides" className="font-semibold text-royal hover:underline">
              guides
            </Link>
            .
          </li>
        </ul>
        <p className="mt-3 flex items-center gap-2 text-xs text-ink/50">
          <Mail aria-hidden="true" className="size-3.5" />
          Email-to-self is not enabled in this build.
        </p>
      </section>

      <article className="print-sheet" aria-hidden="true">
        <pre>{letter.text}</pre>
      </article>

      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Button type="button" variant="ghost" onClick={onBack}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to review
        </Button>
        <Button variant="ghost" href="/">
          Done for now
        </Button>
      </div>
    </div>
  );
}

function ExportCard({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action: ReactNode;
}) {
  return (
    <section className="glass flex flex-col justify-between gap-4 rounded-glass p-5">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal">
          {icon}
        </span>
        <div>
          <h3 className="text-sm font-semibold text-navy">{title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink/60">
            {description}
          </p>
        </div>
      </div>
      <div>{action}</div>
    </section>
  );
}
