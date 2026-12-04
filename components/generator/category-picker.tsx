"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  HardDriveDownload,
  HelpCircle,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { availableCategories, categories, getCategory } from "@/lib/categories";
import {
  discardDraft,
  selectCategory,
  useDraftState,
} from "@/lib/use-draft";
import { cn } from "@/lib/utils";
import { locationWarning, triageQuestions } from "@/lib/letter/triage";
import { isLaunchCategory } from "@/lib/letter/fields";

export function CategoryPicker({
  initialSlug,
  onContinue,
}: {
  initialSlug?: string;
  onContinue: () => void;
}) {
  const { draft, status, savedAt } = useDraftState();
  const [justCleared, setJustCleared] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [triage, setTriage] = useState<string | null>(null);

  const deepLink = initialSlug ? getCategory(initialSlug) : undefined;
  const deepLinkSlug =
    deepLink?.availability === "available" ? deepLink.slug : null;
  // A template link pre-selects its category when the writer reaches Situation.
  // A stored category that no longer ships is ignored rather than continued.
  const savedSlug =
    draft?.categorySlug && isLaunchCategory(draft.categorySlug)
      ? draft.categorySlug
      : null;
  const selection = deepLinkSlug ?? savedSlug ?? null;
  const selectedCategory = selection ? getCategory(selection) : undefined;

  function choose(slug: string) {
    selectCategory(slug);
    setJustCleared(false);
    setConfirmDelete(false);
  }

  function discard() {
    discardDraft();
    setJustCleared(true);
    setConfirmDelete(false);
    setTriage(null);
  }

  const pending = categories.filter((c) => c.availability !== "available");
  const triageAnswer = triageQuestions.find((question) => question.id === triage);

  const saveMessage = justCleared
    ? "Draft deleted from this browser."
    : status === "saving"
      ? "Saving…"
      : status === "error"
        ? "Could not save. Browser storage may be full or blocked."
        : status === "saved" && savedAt
          ? `Saved in this browser at ${new Date(savedAt).toLocaleTimeString(
              "en-US",
              { hour: "numeric", minute: "2-digit" },
            )}.`
          : draft
            ? "Draft restored from this browser."
            : "Nothing saved yet.";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:gap-8">
      <div className="space-y-6">
        <div className="glass-panel rounded-glass p-5 sm:p-7">
          <fieldset>
            <legend className="text-lg font-semibold text-navy">
              What is your situation about?
            </legend>
            <p className="mt-1.5 text-sm text-ink/65">
              Pick the closest fit. You can change this later; changing the
              letter type clears facts that no longer apply.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {availableCategories.map((category) => {
                const Icon = category.icon;
                const isSelected = selection === category.slug;

                return (
                  <label
                    key={category.slug}
                    className={cn(
                      "relative flex cursor-pointer gap-3 rounded-2xl border p-4 transition-all duration-200",
                      isSelected
                        ? "border-royal/45 bg-[linear-gradient(150deg,rgba(228,236,252,0.9),rgba(255,255,255,0.75))] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_28px_-20px_rgba(6,80,149,0.8)]"
                        : "border-ink/10 bg-white/55 hover:-translate-y-0.5 hover:border-ink/20 hover:bg-white/85",
                    )}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={category.slug}
                      checked={isSelected}
                      onChange={() => choose(category.slug)}
                      className="sr-only"
                    />
                    <span
                      className={cn(
                        "mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors",
                        isSelected
                          ? "border-royal bg-[linear-gradient(160deg,var(--color-blue),var(--color-navy))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
                          : "border-white/90 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal",
                      )}
                    >
                      <Icon aria-hidden="true" className="size-4.5" />
                    </span>
                    <span>
                      <span className="flex items-center gap-2 text-sm font-semibold text-navy">
                        {category.name}
                        {isSelected ? (
                          <Check aria-hidden="true" className="size-4 text-royal" />
                        ) : null}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-ink/65">
                        {category.summary}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/8 pt-5">
            <p className="text-sm text-ink/60">
              {selectedCategory
                ? `Selected: ${selectedCategory.name}`
                : "Choose one to continue."}
            </p>
            <Button
              type="button"
              onClick={() => {
                if (!selection) return;
                selectCategory(selection);
                onContinue();
              }}
              disabled={!selection}
            >
              Continue to parties
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>

        <div className="glass rounded-glass p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal">
              <HelpCircle aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-navy">
                Not sure which one fits?
              </h2>
              <p className="mt-1 text-sm text-ink/65">
                These questions are about your situation, not legal tests. Pick
                the closest answer.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {triageQuestions.map((question) => (
                  <button
                    key={question.id}
                    type="button"
                    aria-pressed={triage === question.id}
                    onClick={() => {
                      setTriage(question.id);
                      if (question.route) choose(question.route);
                    }}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-left text-xs font-medium transition-colors",
                      triage === question.id
                        ? "border-royal/40 bg-mist/80 text-royal"
                        : "border-ink/10 bg-white/60 text-ink/65 hover:border-ink/20",
                    )}
                  >
                    {question.label}
                  </button>
                ))}
              </div>

              {triageAnswer ? (
                <div
                  role="status"
                  className={cn(
                    "mt-3 rounded-xl border px-3.5 py-3 text-sm leading-relaxed",
                    triageAnswer.tone === "warning"
                      ? "border-gold/40 bg-gold/12 text-ink/80"
                      : "border-royal/20 bg-mist/45 text-ink/75",
                  )}
                >
                  <p className="flex items-start gap-2">
                    {triageAnswer.tone === "warning" ? (
                      <AlertTriangle
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-gold-deep"
                      />
                    ) : null}
                    <span>
                      {triageAnswer.message}
                      {triageAnswer.href ? (
                        <>
                          {" "}
                          <Link
                            href={triageAnswer.href}
                            className="font-semibold text-royal hover:underline"
                          >
                            {triageAnswer.hrefLabel}
                          </Link>
                        </>
                      ) : null}
                    </span>
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {pending.length > 0 ? (
          <div className="rounded-2xl border border-ink/8 bg-white/45 p-5 backdrop-blur-md">
            <h2 className="text-sm font-semibold text-navy">
              Categories being built ({pending.length})
            </h2>
            <p className="mt-1.5 text-sm text-ink/60">
              These do not open a generator yet. They will appear here when
              their question flow and evidence checklist are complete.
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {pending.map((category) => (
                <li
                  key={category.slug}
                  className="rounded-full border border-white/80 bg-white/60 px-3 py-1 text-xs text-ink/62"
                >
                  {category.shortName}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="rounded-2xl border border-gold/25 bg-[linear-gradient(155deg,rgba(253,250,244,0.92),rgba(245,162,27,0.10))] p-5 backdrop-blur-md">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-navy">
            <AlertTriangle aria-hidden="true" className="size-4 text-gold-deep" />
            A legal letter may not be the right step
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/70">
            Stop and get advice if you are facing an eviction or court deadline,
            an injury or insurance deadline, a government form or statutory
            notice, or any situation where a lawyer has already been involved.
          </p>
          <Link
            href="/guides"
            className="mt-2 inline-block text-sm font-semibold text-royal hover:underline"
          >
            Read the guidance
          </Link>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="glass rounded-glass p-5">
          <h2 className="text-sm font-semibold text-navy">Your draft</h2>

          <p role="status" className="mt-2 flex items-start gap-2 text-sm text-ink/70">
            <HardDriveDownload
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-royal"
            />
            {saveMessage}
          </p>

          {selectedCategory ? (
            <p className="mt-2 text-xs text-ink/55">
              Letter type:{" "}
              <span className="font-medium text-ink/70">
                {selectedCategory.name}
              </span>
            </p>
          ) : null}

          <p className="mt-3 text-xs leading-relaxed text-ink/55">
            Drafts are stored on your device only. Clearing browser data or
            switching devices will remove them. Nothing is uploaded.
          </p>

          {draft ? (
            <div className="mt-3">
              {confirmDelete ? (
                <div className="rounded-xl border border-gold/30 bg-gold/10 p-3">
                  <p className="text-xs font-medium text-ink/80">
                    Delete this draft? This cannot be undone.
                  </p>
                  <div className="mt-2 flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      onClick={discard}
                    >
                      Delete draft
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setConfirmDelete(false)}
                    >
                      Keep it
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-ink/60 hover:text-ink"
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                  Delete draft
                </Button>
              )}
            </div>
          ) : null}
        </div>

        <div className="glass-soft rounded-glass p-5">
          <h2 className="text-sm font-semibold text-navy">Stored locally</h2>
          <p className="mt-2 text-xs leading-relaxed text-ink/60">
            No account, no upload, no analytics in this editor. The only network
            request is the letter preview, which is sent to this site&apos;s own
            server and not logged.
          </p>
          <Badge tone="mist" className="mt-3">
            Anonymous by default
          </Badge>
        </div>

        <div className="rounded-glass border border-ink/8 bg-white/40 p-5 backdrop-blur-md">
          <h2 className="text-sm font-semibold text-navy">Need a person?</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
            {locationWarning}
          </p>
          <Link
            href="/contact"
            className="mt-2 inline-block text-sm font-semibold text-royal hover:underline"
          >
            Contact support
          </Link>
        </div>
      </aside>
    </div>
  );
}
