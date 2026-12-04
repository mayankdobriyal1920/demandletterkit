"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  PenLine,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FactsStep } from "@/components/generator/facts-step";
import { PartiesStep } from "@/components/generator/parties-step";
import { Tooltip } from "@/components/ui/tooltip";
import { composeLetter } from "@/lib/letter/compose";
import { READINESS_NOTE, scoreReadiness } from "@/lib/letter/readiness";
import { reviewWarnings } from "@/lib/letter/schema";
import type { ComposedLetter } from "@/lib/letter/compose";
import type { LaunchCategorySlug, LetterDraftData } from "@/lib/letter/types";
import type { Draft } from "@/lib/drafts";
import { updateDraft } from "@/lib/use-draft";
import { cn } from "@/lib/utils";
import { toneOptions } from "@/lib/letter/fields";
import { SettlementReadinessChecklist } from "./settlement-readiness-checklist";

export function ReviewStep({
  draft,
  categorySlug,
  jurisdictionName,
  onBack,
  onContinue,
  onFix,
}: {
  draft: Draft;
  categorySlug: LaunchCategorySlug;
  jurisdictionName?: string;
  onBack: () => void;
  onContinue: (letter: ComposedLetter) => void;
  onFix: (field: string, stage: 2 | 3) => void;
}) {
  const [serverPreview, setServerPreview] = useState<{
    key: string;
    letter: ComposedLetter;
  } | null>(null);
  const [serverNote, setServerNote] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [editingStructuredDetails, setEditingStructuredDetails] =
    useState(false);
  const [editingParties, setEditingParties] = useState(false);
  const [editingFacts, setEditingFacts] = useState(false);

  const data = draft.data;
  // Edited text is kept locally; the server composes from the structured facts.
  const serialized = JSON.stringify({ ...data, bodyOverride: null });
  // Only show a server preview that was composed from the current facts.
  const previewKey = `${categorySlug}\u0000${jurisdictionName ?? ""}\u0000${serialized}`;
  const local = composeLetter({
    categorySlug,
    data,
    today: new Date(),
    draftId: draft.id,
    jurisdictionName,
  });

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      fetch("/api/v1/letters/preview", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          categorySlug,
          draftId: draft.id,
          data: JSON.parse(serialized) as LetterDraftData,
          jurisdictionName,
        }),
      })
        .then(async (response) => {
          if (!response.ok) throw new Error("preview failed");
          return (await response.json()) as ComposedLetter;
        })
        .then((result) => {
          if (cancelled) return;
          setServerPreview({ key: previewKey, letter: result });
          setServerNote("Preview composed on the server.");
        })
        .catch(() => {
          if (cancelled) return;
          setServerPreview(null);
          setServerNote("Preview composed on this device; the server is unavailable.");
        });
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [previewKey, categorySlug, draft.id, jurisdictionName, serialized]);

  const letter =
    serverPreview && serverPreview.key === previewKey
      ? serverPreview.letter
      : local;
  const previewNote =
    serverPreview?.key === previewKey
      ? "Preview composed on the server."
      : (serverNote ?? "Composing preview…");
  const readiness = scoreReadiness(categorySlug, data);
  const override = data.bodyOverride;
  const shownText = override ?? letter.text;

  function setTone(tone: LetterDraftData["tone"]) {
    updateDraft((current) => ({
      ...current,
      data: { ...current.data, tone },
    }));
  }

  function setBody(next: string) {
    updateDraft((current) => ({
      ...current,
      data: { ...current.data, bodyOverride: next },
    }));
  }

  function clearBody() {
    updateDraft((current) => ({
      ...current,
      data: { ...current.data, bodyOverride: null },
    }));
  }

  function openStructuredEditor(field?: string, targetStage: 2 | 3 = 3) {
    setEditingStructuredDetails(true);
    if (targetStage === 2) setEditingParties(true);
    else setEditingFacts(true);
    if (!field) return;

    window.setTimeout(() => {
      const element = document.getElementById(`field-${field}`);
      if (element instanceof HTMLElement) {
        element.scrollIntoView({ block: "center" });
        element.focus({ preventScroll: true });
      } else {
        onFix(field, targetStage);
      }
    }, 80);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <div className="space-y-6">
        <section className="glass-panel rounded-glass p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-navy">Letter preview</h2>
              <p className="mt-1 text-sm text-ink/60">
                {previewNote}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant={editing ? "primary" : "outline"}
                onClick={() => setEditing((value) => !value)}
              >
                <PenLine aria-hidden="true" className="size-4" />
                {editing ? "Close text editor" : "Edit text"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={editingStructuredDetails ? "primary" : "outline"}
                aria-expanded={editingStructuredDetails}
                aria-controls="review-structured-editor"
                onClick={() =>
                  setEditingStructuredDetails((value) => !value)
                }
              >
                {editingStructuredDetails
                  ? "Close details editor"
                  : "Edit details here"}
              </Button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold tracking-wide text-ink/55 uppercase">
              Tone
            </span>
            {toneOptions.map((option) => (
              <Tooltip key={option.value} content={option.description}>
                <button
                  type="button"
                  aria-pressed={data.tone === option.value}
                  onClick={() => setTone(option.value)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    data.tone === option.value
                      ? "border-royal/40 bg-mist/80 text-royal"
                      : "border-ink/10 bg-white/60 text-ink/60 hover:border-ink/20",
                  )}
                >
                  {option.label}
                </button>
              </Tooltip>
            ))}
            <button
              type="button"
              onClick={() => openStructuredEditor("recipient.name", 2)}
              className="ml-auto text-xs font-semibold text-royal hover:underline"
            >
              Edit parties here
            </button>
          </div>

          {editingStructuredDetails ? (
            <div
              id="review-structured-editor"
              className="mt-4 space-y-5 border-t border-ink/10 pt-4"
            >
              <div>
                <h3 className="text-sm font-semibold text-navy">
                  Edit the details used to compose this letter
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink/60">
                  Changes update the preview as you type. Editing structured
                  details restores generated text if you previously edited the
                  full letter.
                </p>
              </div>
              <details
                className="rounded-2xl border border-ink/10 bg-white/40 p-4"
                open={editingParties}
                onToggle={(event) =>
                  setEditingParties(event.currentTarget.open)
                }
              >
                <summary className="cursor-pointer text-sm font-semibold text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal">
                  Parties and jurisdiction
                </summary>
                <div className="mt-4">
                  <PartiesStep
                    draft={draft}
                    errors={[]}
                    onBack={() => {}}
                    onContinue={() => {}}
                    onClearErrors={() => {}}
                    inline
                  />
                </div>
              </details>
              {draft.data.facts ? (
                <details
                  className="rounded-2xl border border-ink/10 bg-white/40 p-4"
                  open={editingFacts}
                  onToggle={(event) =>
                    setEditingFacts(event.currentTarget.open)
                  }
                >
                  <summary className="cursor-pointer text-sm font-semibold text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal">
                    Facts and demand
                  </summary>
                  <div className="mt-4">
                    <FactsStep
                      categorySlug={categorySlug}
                      facts={draft.data.facts}
                      errors={[]}
                      warnings={reviewWarnings(categorySlug, draft.data.facts)}
                      onBack={() => {}}
                      onContinue={() => {}}
                      inline
                    />
                  </div>
                </details>
              ) : null}
            </div>
          ) : null}

          {override ? (
            <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-xs text-ink/70">
              <Badge tone="gold">Edited copy</Badge>
              Your structured facts are unchanged. Restore the generated text to
              apply a different tone.
              <button
                type="button"
                onClick={clearBody}
                className="inline-flex items-center gap-1 font-semibold text-royal hover:underline"
              >
                <RotateCcw aria-hidden="true" className="size-3.5" />
                Restore generated text
              </button>
            </p>
          ) : null}

          {editing ? (
            <textarea
              aria-label="Edit the letter text"
              value={shownText}
              onChange={(event) => setBody(event.target.value)}
              rows={26}
              className="mt-4 w-full rounded-2xl border border-ink/12 bg-white/85 p-4 font-mono text-[0.8125rem] leading-6 text-ink shadow-inner focus:border-royal focus:outline-none"
            />
          ) : (
            <div className="mt-4 rounded-2xl border border-ink/8 bg-white/85 p-5 shadow-[inset_0_1px_2px_rgba(1,40,96,0.04)] sm:p-7">
              <pre className="font-serif text-[0.9rem] leading-7 whitespace-pre-wrap text-ink">
                {shownText}
              </pre>
            </div>
          )}
        </section>

        <section className="glass rounded-glass p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-navy">
                General information, not legal advice
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink/65">
                This letter uses only the facts you entered. No state-specific
                rule, deadline or penalty has been applied. Check official
                sources or speak with a qualified attorney before relying on a
                legal deadline.
              </p>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <li>
                  <a
                    className="font-semibold text-royal hover:underline"
                    href="https://www.usa.gov/state-consumer"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    State consumer offices (USA.gov)
                  </a>
                </li>
                <li>
                  <a
                    className="font-semibold text-royal hover:underline"
                    href="https://consumer.ftc.gov/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    FTC consumer advice
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <SettlementReadinessChecklist />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="ghost" onClick={onBack}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to facts
          </Button>
          <Button type="button" onClick={() => onContinue(letter)}>
            Continue to export
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24">
        <section className="glass rounded-glass p-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-navy">
                Document Readiness Score
              </h2>
              <p className="mt-0.5 text-xs text-ink/55">
                {readiness.completeCount} of {readiness.applicableCount} factors
                complete
              </p>
            </div>
            <p
              className="text-3xl font-semibold text-navy"
              aria-label={`Readiness score ${readiness.score} out of 100`}
            >
              {readiness.score}
              <span className="text-sm font-medium text-ink/45">/100</span>
            </p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-mist">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-blue),var(--color-navy))]"
              style={{ width: `${readiness.score}%` }}
            />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink/60">
            {READINESS_NOTE}
          </p>

          <ul className="mt-4 space-y-3">
            {readiness.factors.map((factor) => (
              <li key={factor.id} className="flex gap-2.5">
                <span className="mt-0.5">
                  {factor.status === "complete" ? (
                    <Check aria-hidden="true" className="size-4 text-royal" />
                  ) : factor.status === "not-applicable" ? (
                    <Circle aria-hidden="true" className="size-4 text-ink/30" />
                  ) : (
                    <AlertTriangle
                      aria-hidden="true"
                      className="size-4 text-gold-deep"
                    />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-navy">
                    {factor.label}{" "}
                    <span className="font-normal text-ink/45">
                      {factor.weight} pts
                    </span>
                  </p>
                  <p className="text-xs leading-relaxed text-ink/60">
                    {factor.explanation}
                  </p>
                  {factor.status !== "complete" &&
                  factor.status !== "not-applicable" ? (
                    <button
                      type="button"
                      onClick={() =>
                        openStructuredEditor(
                          factor.field ?? "",
                          factor.stage ?? 3,
                        )
                      }
                      className="mt-0.5 text-xs font-semibold text-royal hover:underline"
                    >
                      Fix this
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="glass rounded-glass p-5">
          <h2 className="text-sm font-semibold text-navy">
            Missing information ({letter.missing.length})
          </h2>
          {letter.missing.length === 0 ? (
            <p className="mt-2 text-sm text-ink/65">
              Nothing required is missing.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {letter.missing.slice(0, 12).map((item) => (
                <li
                  key={`${item.field}-${item.message}`}
                  className="rounded-xl border border-gold/25 bg-gold/8 px-3 py-2"
                >
                  <p className="text-xs leading-relaxed text-ink/70">
                    {item.message}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      openStructuredEditor(item.field, item.stage)
                    }
                    className="mt-1 text-xs font-semibold text-royal hover:underline"
                  >
                    Go to {item.stage === 2 ? "parties" : "facts"}
                  </button>
                </li>
              ))}
              {letter.missing.length > 12 ? (
                <li className="text-xs text-ink/55">
                  +{letter.missing.length - 12} more
                </li>
              ) : null}
            </ul>
          )}
        </section>

        {letter.warnings.length > 0 ? (
          <section className="rounded-glass border border-gold/30 bg-gold/10 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-gold-deep">
              <AlertTriangle aria-hidden="true" className="size-4" />
              Check these details
            </h2>
            <ul className="mt-2 space-y-2 text-xs leading-relaxed text-ink/75">
              {letter.warnings.map((warning) => (
                <li key={`${warning.field}-${warning.message}`}>
                  {warning.message}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="px-1 text-[0.6875rem] leading-relaxed text-ink/50">
          Reference {letter.reference} · template {letter.templateVersion} ·
          legal sources {letter.legalSourceVersion}
        </p>
      </aside>
    </div>
  );
}
