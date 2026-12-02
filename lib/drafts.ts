/**
 * Anonymous, device-local drafts (spec §13.1).
 *
 * Nothing here touches the network. A draft lives in localStorage, is
 * versioned so a shape change can be discarded safely, and can be deleted by
 * the user at any time.
 */

export const DRAFT_KEY = "demandletterkit.draft";
export const DRAFT_VERSION = 1 as const;

export type DraftStage = 1 | 2 | 3 | 4 | 5;

export type Draft = {
  version: typeof DRAFT_VERSION;
  id: string;
  categorySlug: string | null;
  jurisdictionCode: string | null;
  stage: DraftStage;
  updatedAt: string;
};

export function createDraft(partial: Partial<Draft> = {}): Draft {
  return {
    version: DRAFT_VERSION,
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `draft-${Date.now()}`,
    categorySlug: null,
    jurisdictionCode: null,
    stage: 1,
    updatedAt: new Date().toISOString(),
    ...partial,
  };
}

export function loadDraft(): Draft | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<Draft>;
    if (parsed.version !== DRAFT_VERSION) {
      window.localStorage.removeItem(DRAFT_KEY);
      return null;
    }

    return {
      ...createDraft(),
      ...parsed,
      version: DRAFT_VERSION,
    } as Draft;
  } catch {
    return null;
  }
}

export function saveDraft(draft: Draft): Draft {
  const next = { ...draft, updatedAt: new Date().toISOString() };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    } catch {
      // Storage full or blocked (private mode). The UI reports save status.
    }
  }
  return next;
}

export function clearDraft(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(DRAFT_KEY);
}
