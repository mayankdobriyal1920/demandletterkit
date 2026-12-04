import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DRAFT_KEY,
  DRAFT_VERSION,
  clearDraft,
  createDraft,
  exportDraftJson,
  importDraftJson,
  loadDraft,
  parseStoredDraft,
  saveDraft,
} from "@/lib/drafts";
import { sampleData } from "../tests/sample-letter";
import { createMemoryStorage } from "../tests/memory-storage";

let storage: Storage;

beforeEach(() => {
  storage = createMemoryStorage();
  vi.stubGlobal("window", { localStorage: storage });
});

afterEach(() => {
  vi.unstubAllGlobals();
  storage.clear();
});

describe("draft store", () => {
  it("saves and loads a versioned draft", () => {
    const draft = createDraft({
      categorySlug: "security-deposit",
      jurisdictionCode: "IL",
      stage: 3,
      data: sampleData("security-deposit"),
    });

    saveDraft(draft);
    const loaded = loadDraft();

    expect(loaded?.version).toBe(DRAFT_VERSION);
    expect(loaded?.categorySlug).toBe("security-deposit");
    expect(loaded?.data.facts).toMatchObject({ depositAmount: "1800.00" });
    expect(loaded?.updatedAt).toBeTruthy();
  });

  it("round-trips contractor facts in a local draft", () => {
    const draft = createDraft({
      categorySlug: "contractor-dispute",
      jurisdictionCode: "IL",
      stage: 3,
      data: sampleData("contractor-dispute"),
    });

    saveDraft(draft);
    const loaded = loadDraft();

    expect(loaded?.categorySlug).toBe("contractor-dispute");
    expect(loaded?.data.facts).toMatchObject({
      contractDate: "2026-01-10",
      includePropertyAddress: "no",
    });
  });

  it("returns null when nothing is stored", () => {
    expect(loadDraft()).toBeNull();
  });

  it("migrates a v1 draft without inventing data", () => {
    storage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        version: 1,
        id: "draft-old",
        categorySlug: "refund-demand",
        jurisdictionCode: "CA",
        stage: 2,
        updatedAt: "2026-01-01T00:00:00.000Z",
      }),
    );

    const loaded = loadDraft();
    expect(loaded?.version).toBe(DRAFT_VERSION);
    expect(loaded?.id).toBe("draft-old");
    expect(loaded?.categorySlug).toBe("refund-demand");
    expect(loaded?.jurisdictionCode).toBe("CA");
    expect(loaded?.stage).toBe(2);
    expect(loaded?.data.facts).toBeNull();
    expect(loaded?.data.sender.name).toBe("");
  });

  it("resets a draft whose category no longer ships", () => {
    const raw = JSON.stringify({
      ...createDraft({
        categorySlug: "retired-category",
        stage: 4,
        data: sampleData("refund-demand"),
      }),
      categorySlug: "retired-category",
      stage: 4,
    });
    const restored = parseStoredDraft(raw);

    expect(restored?.categorySlug).toBeNull();
    expect(restored?.stage).toBe(1);
    expect(restored?.data.facts).toBeNull();
  });

  it("discards corrupt JSON and unknown versions", () => {
    storage.setItem(DRAFT_KEY, "{not json");
    expect(loadDraft()).toBeNull();
    expect(storage.getItem(DRAFT_KEY)).toBeNull();

    storage.setItem(DRAFT_KEY, JSON.stringify({ version: 99, id: "x" }));
    expect(loadDraft()).toBeNull();
    expect(storage.getItem(DRAFT_KEY)).toBeNull();
  });

  it("rejects a draft whose shape does not match", () => {
    const raw = JSON.stringify({
      version: DRAFT_VERSION,
      id: "draft-1",
      categorySlug: "refund-demand",
      jurisdictionCode: null,
      stage: 3,
      data: { sender: "not-an-object" },
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
    expect(parseStoredDraft(raw)).toBeNull();
  });

  it("clears the stored draft", () => {
    saveDraft(createDraft({ categorySlug: "refund-demand" }));
    expect(storage.getItem(DRAFT_KEY)).toBeTruthy();
    clearDraft();
    expect(storage.getItem(DRAFT_KEY)).toBeNull();
  });

  it("round-trips an exported draft and rejects tampered JSON", () => {
    const draft = createDraft({
      categorySlug: "unpaid-invoice",
      data: sampleData("unpaid-invoice"),
    });
    const json = exportDraftJson(draft);
    const restored = importDraftJson(json);

    expect(restored?.id).toBe(draft.id);
    expect(restored?.data.facts).toEqual(draft.data.facts);
    expect(importDraftJson('{"version":2}')).toBeNull();
  });
});
