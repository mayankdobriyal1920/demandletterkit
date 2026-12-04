import { z } from "zod";
import { categoryFactsSchema } from "@/lib/letter/schema";
import {
  emptyParty,
  launchCategorySlugs,
  MAX_RECIPIENTS,
  type LetterDraftData,
  type Tone,
} from "@/lib/letter/types";

/**
 * Anonymous, device-local drafts (spec §13.1).
 *
 * Nothing here touches the network. Drafts live in localStorage, are versioned
 * so a shape change can be migrated or discarded safely, and can be deleted or
 * exported by the user at any time.
 */

export const DRAFT_KEY = "legalleterhub.draft";
export const DRAFTS_KEY = "legalleterhub.drafts";
export const DRAFT_VERSION = 2 as const;
export const MAX_LOCAL_DRAFTS = 10;

export type DraftStage = 1 | 2 | 3 | 4 | 5;

export type Draft = {
  version: typeof DRAFT_VERSION;
  id: string;
  categorySlug: string | null;
  jurisdictionCode: string | null;
  stage: DraftStage;
  data: LetterDraftData;
  updatedAt: string;
};

export type DraftInput = Omit<Draft, "version" | "data"> & {
  data?: Partial<LetterDraftData>;
};

const partySchema = z.object({
  name: z.string(),
  entity: z.string(),
  line1: z.string(),
  line2: z.string(),
  city: z.string(),
  state: z.string(),
  postalCode: z.string(),
  email: z.string(),
  phone: z.string(),
});

export const letterDataSchema = z.object({
  cityCounty: z.string(),
  sender: partySchema,
  recipient: partySchema,
  additionalRecipients: z
    .array(partySchema)
    .max(MAX_RECIPIENTS - 1)
    .default([]),
  facts: categoryFactsSchema.nullable(),
  tone: z.enum(["neutral", "professional", "firm"]),
  bodyOverride: z.string().nullable(),
  templateVersion: z.string().nullable(),
  legalSourceVersion: z.string().nullable(),
});

const draftSchema = z.object({
  version: z.literal(DRAFT_VERSION),
  id: z.string().min(1),
  categorySlug: z.string().nullable(),
  jurisdictionCode: z.string().nullable(),
  stage: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  data: letterDataSchema,
  updatedAt: z.string(),
});
const draftCollectionSchema = z.array(draftSchema);

export function emptyDraftData(): LetterDraftData {
  return {
    cityCounty: "",
    sender: emptyParty(),
    recipient: emptyParty(),
    additionalRecipients: [],
    facts: null,
    tone: "professional",
    bodyOverride: null,
    templateVersion: null,
    legalSourceVersion: null,
  };
}

export function createDraft(partial: Partial<DraftInput> = {}): Draft {
  return {
    version: DRAFT_VERSION,
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `draft-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    categorySlug: null,
    jurisdictionCode: null,
    stage: 1,
    updatedAt: new Date().toISOString(),
    ...partial,
    data: { ...emptyDraftData(), ...(partial.data ?? {}) },
  };
}

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * A v1 draft only held the chosen category. Migrating it keeps that selection
 * and starts the remaining stages empty; nothing is invented.
 */
function migrateV1(parsed: Record<string, unknown>): Draft | null {
  const id = typeof parsed.id === "string" && parsed.id ? parsed.id : null;
  if (!id) return null;
  const stage = [1, 2, 3, 4, 5].includes(Number(parsed.stage))
    ? (Number(parsed.stage) as DraftStage)
    : 1;
  return sanitizeCategory(
    createDraft({
      id,
      categorySlug:
        typeof parsed.categorySlug === "string" ? parsed.categorySlug : null,
      jurisdictionCode:
        typeof parsed.jurisdictionCode === "string"
          ? parsed.jurisdictionCode
          : null,
      stage,
    }),
  );
}

/**
 * A saved category that no longer ships cannot be opened. Reset to Situation
 * instead of rendering a flow whose fields do not match.
 */
function sanitizeCategory(draft: Draft): Draft {
  if (
    !draft.categorySlug ||
    (launchCategorySlugs as readonly string[]).includes(draft.categorySlug)
  ) {
    return draft;
  }
  return {
    ...draft,
    categorySlug: null,
    stage: 1,
    data: {
      ...draft.data,
      facts: null,
      bodyOverride: null,
      templateVersion: null,
      legalSourceVersion: null,
    },
  };
}

export function parseStoredDraft(raw: string): Draft | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;

  const record = parsed as Record<string, unknown>;
  if (record.version === 1) return migrateV1(record);

  const result = draftSchema.safeParse(parsed);
  return result.success ? sanitizeCategory(result.data) : null;
}

export function loadDraft(): Draft | null {
  const store = storage();
  if (!store) return null;

  const raw = store.getItem(DRAFT_KEY);
  if (!raw) return null;

  const draft = parseStoredDraft(raw);
  if (!draft) {
    store.removeItem(DRAFT_KEY);
    return null;
  }
  try {
    const savedCopy = readStoredDrafts(store).find(
      (saved) => saved.id === draft.id,
    );
    return savedCopy && savedCopy.updatedAt > draft.updatedAt
      ? savedCopy
      : draft;
  } catch {
    return draft;
  }
}

function readStoredDrafts(store: Storage): Draft[] {
  const raw = store.getItem(DRAFTS_KEY);
  let drafts: Draft[] = [];
  if (raw) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error("The saved draft list is not valid JSON.");
    }

    const result = draftCollectionSchema.safeParse(parsed);
    if (!result.success) {
      throw new Error("The saved draft list has an invalid format.");
    }
    drafts = result.data.map(sanitizeCategory);
  }

  const activeRaw = store.getItem(DRAFT_KEY);
  const active = activeRaw ? parseStoredDraft(activeRaw) : null;
  if (active) {
    const activeIndex = drafts.findIndex((draft) => draft.id === active.id);
    if (activeIndex === -1) {
      drafts.push(active);
    } else if (active.updatedAt > drafts[activeIndex].updatedAt) {
      drafts[activeIndex] = active;
    }
  }

  return drafts.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function loadDraftList(): Draft[] {
  const store = storage();
  return store ? readStoredDrafts(store) : [];
}

/** Throws when storage fails or the local draft limit would be exceeded. */
export function saveDraft(draft: Draft): Draft {
  const next = { ...draft, updatedAt: new Date().toISOString() };
  const store = storage();
  if (store) {
    const drafts = readStoredDrafts(store);
    const alreadySaved = drafts.some((saved) => saved.id === next.id);
    if (!alreadySaved && drafts.length >= MAX_LOCAL_DRAFTS) {
      throw new Error(`You can save up to ${MAX_LOCAL_DRAFTS} drafts in this browser.`);
    }
    const updatedDrafts = [
      next,
      ...drafts.filter((saved) => saved.id !== next.id),
    ];
    store.setItem(DRAFTS_KEY, JSON.stringify(updatedDrafts));
    store.setItem(DRAFT_KEY, JSON.stringify(next));
  }
  return next;
}

function removeStoredDraft(store: Storage, id: string): void {
  const remaining = readStoredDrafts(store).filter((draft) => draft.id !== id);
  store.setItem(DRAFTS_KEY, JSON.stringify(remaining));

  const activeRaw = store.getItem(DRAFT_KEY);
  const active = activeRaw ? parseStoredDraft(activeRaw) : null;
  if (active?.id === id) store.removeItem(DRAFT_KEY);
}

export function deleteDraft(id: string): void {
  const store = storage();
  if (store) removeStoredDraft(store, id);
}

export function clearDraft(id?: string): void {
  const store = storage();
  if (!store) return;

  const activeRaw = store.getItem(DRAFT_KEY);
  const active = activeRaw ? parseStoredDraft(activeRaw) : null;
  const targetId = id ?? active?.id;
  if (targetId) {
    removeStoredDraft(store, targetId);
  } else {
    store.removeItem(DRAFT_KEY);
  }
}

export function exportDraftJson(draft: Draft): string {
  return JSON.stringify(draft, null, 2);
}

export function importDraftJson(raw: string): Draft | null {
  return parseStoredDraft(raw);
}

export function isTone(value: string): value is Tone {
  return value === "neutral" || value === "professional" || value === "firm";
}
