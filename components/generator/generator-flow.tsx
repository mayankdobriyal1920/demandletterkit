"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, HardDriveDownload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CategoryPicker } from "@/components/generator/category-picker";
import { PartiesStep } from "@/components/generator/parties-step";
import { FactsStep } from "@/components/generator/facts-step";
import { ReviewStep } from "@/components/generator/review-step";
import { ExportStep } from "@/components/generator/export-step";
import { StageNav } from "@/components/generator/stage-nav";
import { DraftListControls } from "@/components/generator/draft-list-controls";
import { DraftBackupControls } from "@/components/generator/draft-backup-controls";
import { getCategory } from "@/lib/categories";
import { getJurisdiction } from "@/lib/jurisdictions";
import {
  getJurisdictionRisk,
  isJurisdictionRiskPermitted,
  restrictionReason,
} from "@/lib/legal/jurisdiction-risk";
import {
  emptyFacts,
  reviewWarnings,
  validateFacts,
  validateParties,
  type FieldProblem,
} from "@/lib/letter/schema";
import { isLaunchCategory } from "@/lib/letter/fields";
import type { ComposedLetter } from "@/lib/letter/compose";
import { updateDraft, useDraftState } from "@/lib/use-draft";

export function GeneratorFlow({ initialSlug }: { initialSlug?: string }) {
  const { draft, status } = useDraftState();
  const [errors, setErrors] = useState<FieldProblem[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const savedSlug = draft?.categorySlug ?? null;
  const draftCategoryIsLive = Boolean(savedSlug && isLaunchCategory(savedSlug));
  const categorySlug =
    savedSlug && isLaunchCategory(savedSlug)
      ? savedSlug
      : initialSlug && isLaunchCategory(initialSlug)
        ? initialSlug
        : null;
  // A draft saved against a category that no longer ships restarts at stage 1.
  const stage = draftCategoryIsLive ? (draft?.stage ?? 1) : 1;

  // Warn before leaving while a save is still pending (spec §6).
  useEffect(() => {
    if (status !== "saving") return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  function focusHeading() {
    window.setTimeout(() => headingRef.current?.focus(), 30);
  }

  function goToStage(next: 1 | 2 | 3 | 4 | 5) {
    setErrors([]);
    // updateDraft creates the draft when the store is still empty, so this
    // works on the first visit before any autosave has happened.
    updateDraft((current) => {
      const slug =
        current.categorySlug && isLaunchCategory(current.categorySlug)
          ? current.categorySlug
          : null;
      const facts =
        next >= 3 && slug && !current.data.facts
          ? emptyFacts(slug)
          : current.data.facts;
      return { ...current, stage: next, data: { ...current.data, facts } };
    });
    focusHeading();
  }

  function goToField(field: string, targetStage: 2 | 3) {
    setErrors([]);
    updateDraft((current) => {
      const slug =
        current.categorySlug && isLaunchCategory(current.categorySlug)
          ? current.categorySlug
          : null;
      const facts =
        targetStage === 3 && slug && !current.data.facts
          ? emptyFacts(slug)
          : current.data.facts;
      return {
        ...current,
        stage: targetStage,
        data: { ...current.data, facts },
      };
    });
    window.setTimeout(() => {
      const element = document.getElementById(`field-${field}`);
      if (element instanceof HTMLElement) {
        element.scrollIntoView({ block: "center" });
        element.focus({ preventScroll: true });
      }
    }, 80);
  }

  function continueFromParties() {
    if (!draft || !categorySlug) return;
    const result = validateParties(draft.data, draft.jurisdictionCode);
    if (!result.ok) {
      setErrors(result.errors);
      const first = result.errors[0]?.field;
      if (first) goToFieldWithoutStage(first);
      return;
    }
    // Fail-closed: high-risk category / jurisdiction pairs that have not been
    // verified cannot proceed. Medium and low risk categories are permitted.
    if (!isJurisdictionRiskPermitted(categorySlug, draft.jurisdictionCode)) {
      setErrors([
        ...result.errors,
        {
          field: "jurisdictionCode",
          message:
            restrictionReason(categorySlug, draft.jurisdictionCode) ??
            "This category is not available for the selected jurisdiction.",
        },
      ]);
      goToFieldWithoutStage("jurisdictionCode");
      return;
    }
    goToStage(3);
  }

  function goToFieldWithoutStage(field: string) {
    window.setTimeout(() => {
      const element = document.getElementById(`field-${field}`);
      if (element instanceof HTMLElement) {
        element.scrollIntoView({ block: "center" });
        element.focus({ preventScroll: true });
      }
    }, 60);
  }

  function continueFromFacts() {
    if (!draft || !draft.data.facts || !categorySlug) return;
    const result = validateFacts(categorySlug, draft.data.facts);
    if (!result.ok) {
      setErrors(result.errors);
      const first = result.errors[0]?.field;
      if (first) goToFieldWithoutStage(first);
      return;
    }
    goToStage(4);
  }

  function continueFromReview(letter: ComposedLetter) {
    if (!draft) return;
    setErrors([]);
    updateDraft((current) => ({
      ...current,
      stage: 5,
      data: {
        ...current.data,
        templateVersion: letter.templateVersion,
        legalSourceVersion: letter.legalSourceVersion,
      },
    }));
    focusHeading();
  }

  const stageCopy = {
    1: {
      eyebrow: "Stage 1 of 5",
      title: "Create a legal letter",
      description:
        "Five short stages. Everything is editable, and nothing is sent anywhere until you export it.",
    },
    2: {
      eyebrow: "Stage 2 of 5",
      title: "Parties and jurisdiction",
      description:
        "Who is writing, who receives it, and where the dispute arose.",
    },
    3: {
      eyebrow: "Stage 3 of 5",
      title: "Facts and demand",
      description:
        "Dates, amounts and the outcome you are asking for. Your wording is kept as written.",
    },
    4: {
      eyebrow: "Stage 4 of 5",
      title: "Review and improve",
      description:
        "Read the composed letter, check the readiness score and fix any gaps.",
    },
    5: {
      eyebrow: "Stage 5 of 5",
      title: "Export",
      description:
        "Free copy, print, TXT and basic PDF. No account, watermark or signup.",
    },
  } as const;

  const copy = stageCopy[stage];

  const requestedCategory = initialSlug ? getCategory(initialSlug) : undefined;
  const draftCategory = draft?.categorySlug
    ? getCategory(draft.categorySlug)
    : undefined;
  const ignoredDeepLink =
    requestedCategory &&
    draftCategory &&
    requestedCategory.slug !== draftCategory.slug &&
    draft &&
    draft.stage > 1
      ? requestedCategory
      : undefined;

  return (
    <div>
      <p className="sr-only" role="status" aria-live="polite">
        {status === "saving"
          ? "Saving your draft in this browser."
          : status === "error"
            ? "The draft could not be saved. Check browser storage."
            : status === "saved"
              ? "Draft saved in this browser."
              : ""}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StageNav current={stage} onSelect={goToStage} />
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={status === "error" ? "warn" : "mist"}>
            <HardDriveDownload aria-hidden="true" className="size-3.5" />
            {status === "saving"
              ? "Saving…"
              : status === "error"
                ? "Save failed"
                : "Local draft"}
          </Badge>
          {stage < 5 ? (
            <Badge tone="warn">Preview build · paid exports not yet available</Badge>
          ) : null}
        </div>
      </div>

      <DraftListControls />
      <DraftBackupControls />

      <div className="mt-7 max-w-2xl">
        <p className="text-[0.6875rem] font-semibold tracking-[0.16em] text-royal uppercase">
          {copy.eyebrow}
        </p>
        <h1
          ref={headingRef}
          tabIndex={-1}
          id="generator-stage-heading"
          className="mt-2 scroll-mt-24 text-2xl font-semibold text-navy outline-none sm:text-[2rem]"
        >
          {copy.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">
          {copy.description}
        </p>
        {ignoredDeepLink && draftCategory ? (
          <div className="mt-4 rounded-2xl border border-gold/30 bg-gold/10 p-4 text-sm leading-relaxed text-ink/75">
            <p>
              A saved {draftCategory.name} draft is in progress, so it took
              priority over the {ignoredDeepLink.name} link you followed. Your
              saved answers are untouched.
            </p>
            <button
              type="button"
              onClick={() => goToStage(1)}
              className="mt-1.5 text-sm font-semibold text-royal hover:underline"
            >
              Go to Situation to start over
            </button>
          </div>
        ) : null}
      </div>

      {stage === 1 || !draft || !categorySlug ? (
        <div className="mt-7">
          <CategoryPicker initialSlug={initialSlug} onContinue={() => goToStage(2)} />
        </div>
      ) : stage === 2 ? (
        <div className="mt-7">
          <PartiesStep
            draft={draft}
            errors={errors}
            onBack={() => goToStage(1)}
            onContinue={continueFromParties}
            onClearErrors={() => setErrors([])}
          />
        </div>
      ) : stage === 3 ? (
        <div className="mt-7">
          {draft.data.facts ? (
            <FactsStep
              categorySlug={categorySlug}
              facts={draft.data.facts}
              errors={errors}
              warnings={reviewWarnings(categorySlug, draft.data.facts)}
              onBack={() => goToStage(2)}
              onContinue={continueFromFacts}
            />
          ) : (
            <MissingFacts onBack={() => goToStage(2)} />
          )}
        </div>
      ) : stage === 4 ? (
        <div className="mt-7">
          {draft.data.facts ? (
            <ReviewStep
              draft={draft}
              categorySlug={categorySlug}
              jurisdictionName={
                draft.jurisdictionCode
                  ? getJurisdiction(draft.jurisdictionCode)?.name
                  : undefined
              }
              onBack={() => goToStage(3)}
              onContinue={continueFromReview}
              onFix={goToField}
            />
          ) : (
            <MissingFacts onBack={() => goToStage(2)} />
          )}
        </div>
      ) : (
        <div className="mt-7">
          {draft.data.facts ? (
            <ExportStep
              draft={draft}
              categorySlug={categorySlug}
              jurisdictionName={
                draft.jurisdictionCode
                  ? getJurisdiction(draft.jurisdictionCode)?.name
                  : undefined
              }
              onBack={() => goToStage(4)}
            />
          ) : (
            <MissingFacts onBack={() => goToStage(2)} />
          )}
        </div>
      )}
    </div>
  );
}

function MissingFacts({ onBack }: { onBack: () => void }) {
  return (
    <div className="glass-panel rounded-glass p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-navy">
        <AlertTriangle aria-hidden="true" className="size-5 text-gold-deep" />
        Add the dispute facts first
      </h2>
      <p className="mt-2 text-sm text-ink/65">
        This stage needs the dates, amounts and outcome from the facts step.
      </p>
      <button
        type="button"
        onClick={onBack}
        className="mt-4 text-sm font-semibold text-royal hover:underline"
      >
        Go to the facts step
      </button>
    </div>
  );
}
