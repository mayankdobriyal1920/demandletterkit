import { describe, expect, it } from "vitest";
import { createDraft, parseStoredDraft } from "@/lib/drafts";
import { emptyParty, MAX_RECIPIENTS } from "@/lib/letter/types";

describe("recipient draft compatibility", () => {
  it("defaults additional recipients when restoring an older draft", () => {
    const draft = createDraft({ id: "legacy-recipient-draft" });
    const raw = JSON.stringify({
      ...draft,
      data: { ...draft.data, additionalRecipients: undefined },
    });

    expect(parseStoredDraft(raw)?.data.additionalRecipients).toEqual([]);
  });

  it("accepts five total recipients and rejects a sixth", () => {
    const draft = createDraft({ id: "recipient-limit-draft" });
    const allowed = Array.from(
      { length: MAX_RECIPIENTS - 1 },
      (_, index) => ({
        ...emptyParty(),
        name: `Recipient ${index + 2}`,
      }),
    );
    const tooMany = [...allowed, emptyParty()];

    const parsedAllowed = parseStoredDraft(
      JSON.stringify({
        ...draft,
        data: { ...draft.data, additionalRecipients: allowed },
      }),
    );
    const parsedTooMany = parseStoredDraft(
      JSON.stringify({
        ...draft,
        data: { ...draft.data, additionalRecipients: tooMany },
      }),
    );

    expect(parsedAllowed?.data.additionalRecipients).toHaveLength(4);
    expect(parsedTooMany).toBeNull();
  });
});
