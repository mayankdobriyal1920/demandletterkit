/**
 * Settlement-readiness checklist (spec §9.3).
 *
 * Neutral considerations the writer reviews before agreeing to a settlement.
 * These are practical checks, not legal advice: they do not assess legal
 * merit, predict an outcome, or tell the writer whether to accept or reject
 * an offer. The writer decides; a licensed attorney should review anything
 * significant or disputed.
 */

export type SettlementReadinessItem = {
  id: string;
  text: string;
};

/** The checklist items, in the order they should be considered. */
export const settlementReadinessItems: ReadonlyArray<SettlementReadinessItem> = [
  {
    id: "terms-in-writing",
    text:
      "I have the settlement offer in writing, including the amount and exactly what it covers.",
  },
  {
    id: "payment-deadline-method",
    text:
      "I know the payment deadline and how payment will be made (date, method, account).",
  },
  {
    id: "full-and-final",
    text:
      "I understand whether accepting settles the matter in full or whether other claims remain open.",
  },
  {
    id: "compare-to-records",
    text:
      "I have compared the offer against my own records of what I am owed and what I have already received.",
  },
  {
    id: "no-more-later",
    text:
      "I am aware that once I accept a settlement, I may not be able to ask for more later.",
  },
  {
    id: "consider-attorney",
    text:
      "I have considered speaking with a licensed attorney before accepting, especially for a significant amount or a disputed claim.",
  },
];

/**
 * The number of items the writer must acknowledge before the checklist is
 * considered complete. All items must be checked.
 */
export function allItemsChecked(
  checked: ReadonlyArray<{ id: string; checked: boolean }>,
): boolean {
  return (
    settlementReadinessItems.length > 0 &&
    settlementReadinessItems.every((item) =>
      checked.some((entry) => entry.id === item.id && entry.checked),
    )
  );
}

export const SETTLEMENT_READINESS_NOTE =
  "This checklist is practical guidance only. It is not legal advice, does not assess the strength of your position, and does not predict whether a settlement is fair. You decide whether to accept. When in doubt, speak with a licensed attorney.";
