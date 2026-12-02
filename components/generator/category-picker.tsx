"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, HardDriveDownload, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { availableCategories, categories } from "@/lib/categories";
import { discardDraft, selectCategory, useDraft } from "@/lib/use-draft";
import { cn } from "@/lib/utils";

export function CategoryPicker({ initialSlug }: { initialSlug?: string }) {
  const draft = useDraft();
  const [justCleared, setJustCleared] = useState(false);

  const selected = draft?.categorySlug ?? initialSlug ?? null;

  function choose(slug: string) {
    selectCategory(slug);
    setJustCleared(false);
  }

  function discard() {
    discardDraft();
    setJustCleared(true);
  }

  const pending = categories.filter((c) => c.availability !== "available");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:gap-8">
      <div className="glass-panel rounded-glass p-5 sm:p-7">
        <fieldset>
          <legend className="text-lg font-semibold text-navy">
            What is your situation about?
          </legend>
          <p className="mt-1.5 text-sm text-ink/65">
            Pick the closest fit. You can change this later without losing your
            facts.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {availableCategories.map((category) => {
              const Icon = category.icon;
              const isSelected = selected === category.slug;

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

        <div className="mt-7 rounded-2xl border border-ink/8 bg-white/45 p-5 backdrop-blur-md">
          <h2 className="text-sm font-semibold text-navy">
            Categories being built ({pending.length})
          </h2>
          <p className="mt-1.5 text-sm text-ink/60">
            These do not open a generator yet. They will appear here when their
            question flow and evidence checklist are complete.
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
      </div>

      <aside className="space-y-4">
        <div className="glass rounded-glass p-5">
          <h2 className="text-sm font-semibold text-navy">Your draft</h2>

          <p role="status" className="mt-2 flex items-start gap-2 text-sm text-ink/70">
            <HardDriveDownload
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-royal"
            />
            {justCleared
              ? "Draft deleted from this browser."
              : draft
                ? "Saved in this browser."
                : "Nothing saved yet."}
          </p>

          <p className="mt-3 text-xs leading-relaxed text-ink/55">
            Drafts are stored on your device only. Clearing browser data or
            switching devices will remove them. Nothing is uploaded.
          </p>

          {draft ? (
            <Button
              type="button"
              onClick={discard}
              variant="ghost"
              size="sm"
              className="mt-3 w-full justify-start text-ink/60 hover:text-ink"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Delete draft
            </Button>
          ) : null}
        </div>

        <div className="rounded-glass border border-gold/25 bg-[linear-gradient(155deg,rgba(253,250,244,0.92),rgba(245,162,27,0.10))] p-5 backdrop-blur-md">
          <h2 className="text-sm font-semibold text-navy">
            Need to check something?
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/70">
            If your situation involves an eviction notice, a court deadline, an
            injury or an official form, a demand letter may not be the right
            document.
          </p>
          <Link
            href="/guides"
            className="mt-3 inline-block text-sm font-semibold text-royal hover:underline"
          >
            Read the guidance
          </Link>
        </div>
      </aside>
    </div>
  );
}
