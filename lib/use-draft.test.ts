import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DRAFT_KEY, DRAFT_VERSION, createDraft, saveDraft } from "@/lib/drafts";
import {
  AUTOSAVE_DELAY_MS,
  discardDraft,
  flushDraft,
  readDraftSnapshot,
  resetDraftStore,
  selectCategory,
  setJurisdiction,
  updateDraft,
} from "@/lib/use-draft";
import { createMemoryStorage } from "../tests/memory-storage";
import { sampleData } from "../tests/sample-letter";

let storage: Storage;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-03-10T12:00:00.000Z"));
  storage = createMemoryStorage();
  vi.stubGlobal("window", { localStorage: storage });
  resetDraftStore();
});

afterEach(() => {
  resetDraftStore();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("draft autosave store", () => {
  it("marks changes as saving and writes after the debounce", () => {
    selectCategory("security-deposit");

    expect(storage.getItem(DRAFT_KEY)).toBeNull();

    vi.advanceTimersByTime(AUTOSAVE_DELAY_MS - 1);
    expect(storage.getItem(DRAFT_KEY)).toBeNull();

    vi.advanceTimersByTime(1);
    const stored = JSON.parse(storage.getItem(DRAFT_KEY) ?? "null");
    expect(stored.version).toBe(DRAFT_VERSION);
    expect(stored.categorySlug).toBe("security-deposit");
  });

  it("restores a saved draft on the next store read", () => {
    const draft = createDraft({
      categorySlug: "refund-demand",
      jurisdictionCode: "CA",
      stage: 3,
    });
    saveDraft(draft);

    resetDraftStore();
    selectCategory("refund-demand");

    vi.advanceTimersByTime(AUTOSAVE_DELAY_MS);
    const stored = JSON.parse(storage.getItem(DRAFT_KEY) ?? "null");
    expect(stored.id).toBe(draft.id);
    expect(stored.jurisdictionCode).toBe("CA");
    expect(stored.stage).toBe(3);
  });

  it("writes immediately when flushed", () => {
    selectCategory("unpaid-invoice");
    setJurisdiction("TX");

    expect(storage.getItem(DRAFT_KEY)).toBeNull();
    flushDraft();

    const stored = JSON.parse(storage.getItem(DRAFT_KEY) ?? "null");
    expect(stored.categorySlug).toBe("unpaid-invoice");
    expect(stored.jurisdictionCode).toBe("TX");
  });

  it("clears the stored draft on discard", () => {
    selectCategory("refund-demand");
    vi.advanceTimersByTime(AUTOSAVE_DELAY_MS);
    expect(storage.getItem(DRAFT_KEY)).toBeTruthy();

    discardDraft();
    expect(storage.getItem(DRAFT_KEY)).toBeNull();

    // A pending write cannot resurrect the deleted draft.
    vi.advanceTimersByTime(AUTOSAVE_DELAY_MS);
    expect(storage.getItem(DRAFT_KEY)).toBeNull();
  });

  it("clears category facts when the category changes", () => {
    updateDraft((draft) => ({
      ...draft,
      categorySlug: "refund-demand",
      data: sampleData("refund-demand"),
    }));

    selectCategory("security-deposit");
    flushDraft();

    const stored = JSON.parse(storage.getItem(DRAFT_KEY) ?? "null");
    expect(stored.data.facts).toBeNull();
  });

  it("reports a storage failure instead of claiming a save", () => {
    const failing = createMemoryStorage();
    failing.setItem = () => {
      throw new Error("quota");
    };
    vi.stubGlobal("window", { localStorage: failing });
    resetDraftStore();

    selectCategory("refund-demand");
    expect(readDraftSnapshot().status).toBe("saving");

    vi.advanceTimersByTime(AUTOSAVE_DELAY_MS);

    expect(readDraftSnapshot().status).toBe("error");
  });
});
