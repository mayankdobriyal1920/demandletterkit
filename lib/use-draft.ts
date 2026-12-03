"use client";

import { useSyncExternalStore } from "react";
import {
  clearDraft,
  createDraft,
  loadDraft,
  saveDraft,
  type Draft,
  type DraftStage,
} from "@/lib/drafts";

/**
 * Treats the local draft as an external store so components read it without
 * setState-in-effect hacks. The server snapshot is always empty, so hydration
 * is safe and the restored draft appears on the first client pass.
 *
 * Meaningful edits mark the draft "saving" immediately and write it after a
 * short quiet period, which keeps the visible status honest without writing on
 * every keystroke (spec §6, "autosave locally after meaningful changes").
 */

export const AUTOSAVE_DELAY_MS = 500;

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export type DraftSnapshot = {
  draft: Draft | null;
  status: SaveStatus;
  savedAt: string | null;
};

const listeners = new Set<() => void>();
const EMPTY: DraftSnapshot = { draft: null, status: "idle", savedAt: null };

let snapshot: DraftSnapshot | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): DraftSnapshot {
  if (!snapshot) {
    snapshot = { draft: loadDraft(), status: "idle", savedAt: null };
  }
  return snapshot;
}

function getServerSnapshot(): DraftSnapshot {
  return EMPTY;
}

function emit() {
  for (const listener of listeners) listener();
}

function setSnapshot(next: DraftSnapshot) {
  snapshot = next;
  emit();
}

function cancelTimer() {
  if (timer !== null) {
    clearTimeout(timer);
    timer = null;
  }
}

function persistNow() {
  cancelTimer();
  const current = getSnapshot();
  if (!current.draft) return;
  try {
    const saved = saveDraft(current.draft);
    setSnapshot({ draft: saved, status: "saved", savedAt: saved.updatedAt });
  } catch {
    setSnapshot({ ...current, status: "error" });
  }
}

function scheduleSave() {
  cancelTimer();
  timer = setTimeout(() => {
    timer = null;
    persistNow();
  }, AUTOSAVE_DELAY_MS);
}

export function useDraftState(): DraftSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Non-hook read for tests and imperative handlers (print, unload). */
export function readDraftSnapshot(): DraftSnapshot {
  return getSnapshot();
}

export function useDraft(): Draft | null {
  return useDraftState().draft;
}

export function updateDraft(updater: (draft: Draft) => Draft): void {
  const current = getSnapshot().draft ?? createDraft();
  const next = updater(current);
  setSnapshot({ draft: next, status: "saving", savedAt: getSnapshot().savedAt });
  scheduleSave();
}

export function setStage(stage: DraftStage): void {
  updateDraft((draft) => ({ ...draft, stage }));
}

export function setJurisdiction(code: string | null): void {
  updateDraft((draft) => ({ ...draft, jurisdictionCode: code }));
}

/**
 * Selecting a different category clears category-specific facts, because a
 * deposit fact set cannot be reused as invoice facts. The confirmation lives
 * in the UI.
 */
export function selectCategory(slug: string): void {
  updateDraft((draft) => {
    if (draft.categorySlug === slug) return draft;
    return {
      ...draft,
      categorySlug: slug,
      data: {
        ...draft.data,
        facts: null,
        bodyOverride: null,
        templateVersion: null,
        legalSourceVersion: null,
      },
    };
  });
}

export function replaceDraft(draft: Draft): void {
  cancelTimer();
  setSnapshot({ draft, status: "saving", savedAt: null });
  persistNow();
}

export function discardDraft(): void {
  cancelTimer();
  try {
    clearDraft();
    setSnapshot({ draft: null, status: "idle", savedAt: null });
  } catch {
    setSnapshot({ draft: null, status: "error", savedAt: null });
  }
}

/** Write pending changes immediately. Used before print/export and on unload. */
export function flushDraft(): void {
  if (getSnapshot().status === "saving") persistNow();
  else cancelTimer();
}

/** Test-only reset so each case starts from an empty store. */
export function resetDraftStore(): void {
  cancelTimer();
  snapshot = null;
}

export type { Draft, DraftStage };
