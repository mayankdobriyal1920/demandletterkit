"use client";

import { useState } from "react";
import { FilePlus2, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  createDraft,
  deleteDraft,
  loadDraftList,
  MAX_LOCAL_DRAFTS,
  type Draft,
} from "@/lib/drafts";
import { getCategory } from "@/lib/categories";
import {
  activateDraft,
  discardDraft,
  flushDraft,
  refreshDraftList,
  readDraftSnapshot,
  useDraftListState,
  useDraftState,
} from "@/lib/use-draft";

type Notice = {
  tone: "error" | "info" | "success";
  message: string;
};

function draftTitle(draft: Draft, index: number): string {
  const category = draft.categorySlug
    ? getCategory(draft.categorySlug)
    : undefined;
  return `${category?.name ?? "Untitled"} draft ${index + 1}`;
}

export function DraftListControls() {
  const { draft: activeDraft } = useDraftState();
  const { drafts, error: listError } = useDraftListState();
  const [notice, setNotice] = useState<Notice | null>(null);

  function refreshList() {
    refreshDraftList();
  }

  function startNewDraft() {
    setNotice(null);
    flushDraft();
    if (readDraftSnapshot().status === "error") {
      setNotice({
        tone: "error",
        message:
          "The current draft could not be saved, so a new draft was not started.",
      });
      return;
    }

    let savedDrafts: Draft[];
    try {
      savedDrafts = loadDraftList();
    } catch {
      setNotice({
        tone: "error",
        message: "The saved draft list could not be read. No draft was changed.",
      });
      return;
    }
    if (savedDrafts.length >= MAX_LOCAL_DRAFTS) {
      setNotice({
        tone: "error",
        message: `This browser already has ${MAX_LOCAL_DRAFTS} drafts. Delete one before starting another.`,
      });
      return;
    }

    if (!activateDraft(createDraft())) {
      setNotice({
        tone: "error",
        message: "The new draft could not be saved in this browser.",
      });
      return;
    }
    refreshList();
  }

  function openDraft(target: Draft) {
    if (target.id === activeDraft?.id) return;
    setNotice(null);
    flushDraft();
    if (readDraftSnapshot().status === "error") {
      setNotice({
        tone: "error",
        message:
          "The current draft could not be saved, so another draft was not opened.",
      });
      return;
    }

    if (!activateDraft(target)) {
      setNotice({
        tone: "error",
        message: "That draft could not be opened in this browser.",
      });
      return;
    }
    refreshList();
  }

  function removeDraft(target: Draft, title: string) {
    if (
      !window.confirm(
        `Delete ${title} from this browser? This cannot be undone.`,
      )
    ) {
      return;
    }

    setNotice(null);
    const removingActive = target.id === readDraftSnapshot().draft?.id;
    try {
      deleteDraft(target.id);
    } catch {
      setNotice({
        tone: "error",
        message: "The draft could not be deleted from browser storage.",
      });
      refreshList();
      return;
    }

    if (removingActive) {
      discardDraft();
      if (readDraftSnapshot().status === "error") {
        setNotice({
          tone: "error",
          message: "The draft was deleted, but the active draft state could not be cleared.",
        });
        refreshList();
        return;
      }

      try {
        const remaining = loadDraftList();
        if (remaining[0] && !activateDraft(remaining[0])) {
          discardDraft();
          setNotice({
            tone: "error",
            message:
              "The draft was deleted, but another saved draft could not be opened.",
          });
          refreshList();
          return;
        }
      } catch {
        setNotice({
          tone: "error",
          message:
            "The draft was deleted, but the remaining saved drafts could not be read.",
        });
        refreshList();
        return;
      }
    }

    setNotice({ tone: "success", message: "Draft deleted from this browser." });
    refreshList();
  }

  return (
    <details className="mt-4 rounded-2xl border border-ink/10 bg-white/45 p-4 backdrop-blur-md">
      <summary className="cursor-pointer text-sm font-semibold text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal">
        Saved drafts ({drafts.length}/{MAX_LOCAL_DRAFTS})
      </summary>
      <p className="mt-2 text-sm leading-relaxed text-ink/65">
        Drafts stay in this browser and are not uploaded. You can keep up to{" "}
        {MAX_LOCAL_DRAFTS}; delete a draft to make room.
      </p>
      {listError ? (
        <Alert className="mt-3" tone="error" role="alert">
          {listError}
        </Alert>
      ) : null}
      <div className="mt-3">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={startNewDraft}
          disabled={Boolean(listError) || drafts.length >= MAX_LOCAL_DRAFTS}
        >
          <FilePlus2 aria-hidden="true" className="size-4" />
          Start a new draft
        </Button>
      </div>
      {drafts.length === 0 && !listError ? (
        <p className="mt-3 text-sm text-ink/60">No saved drafts yet.</p>
      ) : null}
      {drafts.length > 0 ? (
        <ul className="mt-3 divide-y divide-ink/10">
          {drafts.map((savedDraft, index) => {
            const title = draftTitle(savedDraft, index);
            const isActive = savedDraft.id === activeDraft?.id;
            return (
              <li
                key={savedDraft.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-semibold text-navy">{title}</p>
                  <p className="text-xs text-ink/60">
                    Updated {savedDraft.updatedAt.slice(0, 10)}
                    {isActive ? " · Current draft" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!isActive ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label={`Open ${title}`}
                      onClick={() => openDraft(savedDraft)}
                    >
                      Open
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={`Delete ${title}`}
                    onClick={() => removeDraft(savedDraft, title)}
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                    Delete
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
      {notice ? (
        <Alert
          className="mt-3"
          tone={notice.tone}
          role={notice.tone === "error" ? "alert" : "status"}
        >
          {notice.message}
        </Alert>
      ) : null}
    </details>
  );
}
