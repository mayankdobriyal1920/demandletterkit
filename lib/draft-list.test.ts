import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DRAFT_KEY,
  MAX_LOCAL_DRAFTS,
  clearDraft,
  createDraft,
  deleteDraft,
  loadDraft,
  loadDraftList,
  saveDraft,
} from "@/lib/drafts";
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

describe("local draft list", () => {
  it("includes the existing single-draft key during migration", () => {
    const legacyDraft = createDraft({ id: "legacy-draft" });
    storage.setItem(DRAFT_KEY, JSON.stringify(legacyDraft));

    expect(loadDraftList().map((draft) => draft.id)).toEqual(["legacy-draft"]);
  });

  it("keeps multiple drafts and opens the most recently saved draft", () => {
    const first = createDraft({ id: "first-draft" });
    const second = createDraft({ id: "second-draft" });

    saveDraft(first);
    saveDraft(second);

    expect(loadDraftList()).toHaveLength(2);
    expect(loadDraft()?.id).toBe("second-draft");
  });

  it("enforces the ten-draft limit without evicting an existing draft", () => {
    for (let index = 0; index < MAX_LOCAL_DRAFTS; index += 1) {
      saveDraft(createDraft({ id: `draft-${index}` }));
    }

    expect(() => saveDraft(createDraft({ id: "draft-eleven" }))).toThrow(
      "You can save up to 10 drafts in this browser.",
    );
    expect(loadDraftList()).toHaveLength(MAX_LOCAL_DRAFTS);
    expect(loadDraft()?.id).toBe("draft-9");
  });

  it("deletes only the selected draft and clears the active key when needed", () => {
    saveDraft(createDraft({ id: "keep-draft" }));
    saveDraft(createDraft({ id: "delete-draft" }));

    deleteDraft("keep-draft");
    expect(loadDraft()?.id).toBe("delete-draft");
    expect(loadDraftList().map((draft) => draft.id)).toEqual(["delete-draft"]);

    deleteDraft("delete-draft");
    expect(loadDraft()).toBeNull();
    expect(loadDraftList()).toEqual([]);
  });

  it("clears the active draft but keeps other saved drafts", () => {
    saveDraft(createDraft({ id: "first-draft" }));
    saveDraft(createDraft({ id: "active-draft" }));

    clearDraft();

    expect(loadDraft()).toBeNull();
    expect(loadDraftList().map((draft) => draft.id)).toEqual(["first-draft"]);
  });
});
