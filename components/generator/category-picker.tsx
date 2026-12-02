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
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div>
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
                    "relative flex cursor-pointer gap-3 rounded-card border bg-white p-4 transition-colors",
                    isSelected
                      ? "border-royal ring-2 ring-royal/25"
                      : "border-mist hover:border-mist-deep",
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
                      "mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset",
                      isSelected
                        ? "bg-royal text-white ring-royal"
                        : "bg-mist text-royal ring-mist-deep",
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

        <div className="mt-8 rounded-card border border-mist bg-white/70 p-5">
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
                className="rounded-full border border-mist-deep/60 bg-white px-3 py-1 text-xs text-ink/50"
              >
                {category.shortName}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="rounded-card border border-mist bg-white p-5 shadow-card">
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

        <div className="rounded-card border border-mist bg-mist/40 p-5">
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
