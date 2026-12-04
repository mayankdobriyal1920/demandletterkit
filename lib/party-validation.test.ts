import { describe, expect, it } from "vitest";
import { emptyDraftData } from "@/lib/drafts";
import { validateParties } from "@/lib/letter/schema";

function completeParties() {
  const data = emptyDraftData();
  data.sender = {
    ...data.sender,
    name: "Sender",
    line1: "Unverified street address",
    city: "Springfield",
    state: "IL",
    postalCode: "62704-1234",
  };
  data.recipient = {
    ...data.recipient,
    name: "Recipient",
    line1: "Another unverified address",
    city: "Springfield",
    state: "IL",
    postalCode: "62704",
  };
  return data;
}

describe("local party address fallback", () => {
  it("accepts address text with a correctly formatted ZIP without claiming deliverability", () => {
    const result = validateParties(completeParties(), "IL");

    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("rejects malformed ZIP formats for the specific party", () => {
    const data = completeParties();
    data.sender.postalCode = "6270";

    const result = validateParties(data, "IL");

    expect(result.ok).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({
        field: "sender.postalCode",
        message: "Use a 5-digit ZIP code, or ZIP+4 like 62704-1234.",
      }),
    );
  });

  it("validates required fields and ZIP format for each additional recipient", () => {
    const data = completeParties();
    data.additionalRecipients.push({
      ...data.recipient,
      name: "Additional recipient",
      line1: "",
      postalCode: "6270",
    });

    const result = validateParties(data, "IL");

    expect(result.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          field: "additionalRecipients.0.line1",
        }),
        expect.objectContaining({
          field: "additionalRecipients.0.postalCode",
        }),
      ]),
    );
  });
});
