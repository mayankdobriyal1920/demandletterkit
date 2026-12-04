import { isPositiveAmount, parseAmount, sumAmounts } from "@/lib/letter/format";
import { categoryFields, categoryInvolvesAmount, categoryOutcomeField, categoryPrimaryAmountField } from "@/lib/letter/fields";
import type {
  CategoryFacts,
  ContractorFacts,
  InvoiceFacts,
  LaunchCategorySlug,
  LetterDraftData,
  RefundFacts,
  SecurityDepositFacts,
} from "@/lib/letter/types";
import { isNarrativeCategory } from "@/lib/letter/schema";

/**
 * Document Readiness Score (spec §9).
 *
 * This measures how complete the letter is, not whether a claim is valid or
 * likely to succeed. The weights below are the published defaults. Category
 * overrides are deliberately small and documented — they shift emphasis only.
 */
export const DEFAULT_WEIGHTS = {
  parties: 10,
  resolution: 15,
  dates: 20,
  amounts: 15,
  evidence: 20,
  priorContact: 10,
  response: 10,
} as const;

export type FactorId = keyof typeof DEFAULT_WEIGHTS;

/**
 * Category overrides stay at a 100-point total.
 *
 * Unpaid invoices lean on amount arithmetic (payments and credits) because the
 * balance is the disputed fact. Refunds lean on receipt/evidence records.
 */
export const weightOverrides: Partial<
  Record<LaunchCategorySlug, Partial<Record<FactorId, number>>>
> = {
  "unpaid-invoice": { amounts: 20, evidence: 15 },
  "refund-demand": { dates: 15, evidence: 25 },
};

export const READINESS_NOTE =
  "This score only reflects how complete your letter is. It is not an assessment of legal merit and does not predict any outcome.";

export type FactorStatus = "complete" | "partial" | "missing" | "not-applicable";

export type ReadinessFactor = {
  id: FactorId;
  label: string;
  weight: number;
  earned: number;
  status: FactorStatus;
  explanation: string;
  hint: string;
  field?: string;
  stage?: 2 | 3;
};

export type ReadinessResult = {
  score: number;
  factors: ReadinessFactor[];
  completeCount: number;
  applicableCount: number;
};

export function weightsFor(slug: LaunchCategorySlug): Record<FactorId, number> {
  return { ...DEFAULT_WEIGHTS, ...(weightOverrides[slug] ?? {}) };
}

function ratio(done: number, total: number): number {
  if (total === 0) return 1;
  return Math.max(0, Math.min(1, done / total));
}

function statusFor(earned: number, applicable = true): FactorStatus {
  if (!applicable) return "not-applicable";
  if (earned >= 1) return "complete";
  if (earned > 0) return "partial";
  return "missing";
}

function dateChecks(
  slug: LaunchCategorySlug,
  facts: CategoryFacts,
): { label: string; value: string; field: string }[] {
  if (isNarrativeCategory(slug)) {
    const values = facts as unknown as Record<string, string>;
    return categoryFields[slug]
      .filter((field) => field.kind === "date" && field.required)
      .map((field) => ({ label: field.label, value: values[field.id] ?? "", field: field.id }));
  }
  if (slug === "security-deposit") {
    const deposit = facts as SecurityDepositFacts;
    return [
      { label: "lease start", value: deposit.leaseStart, field: "leaseStart" },
      { label: "move-out", value: deposit.moveOutDate, field: "moveOutDate" },
      {
        label: "deposit payment",
        value: deposit.depositPaidDate,
        field: "depositPaidDate",
      },
    ];
  }
  if (slug === "unpaid-invoice") {
    const invoice = facts as InvoiceFacts;
    return [
      { label: "invoice", value: invoice.invoiceDate, field: "invoiceDate" },
      { label: "payment due", value: invoice.dueDate, field: "dueDate" },
    ];
  }
  if (slug === "contractor-dispute") {
    const contractor = facts as ContractorFacts;
    return [
      {
        label: "contract",
        value: contractor.contractDate,
        field: "contractDate",
      },
    ];
  }
  const refund = facts as RefundFacts;
  return [
    { label: "purchase", value: refund.purchaseDate, field: "purchaseDate" },
  ];
}

export function scoreReadiness(
  slug: LaunchCategorySlug,
  data: LetterDraftData,
): ReadinessResult {
  const weights = weightsFor(slug);
  const facts = data.facts;
  const factors: ReadinessFactor[] = [];

  // 1. Parties
  const recipients = [
    data.recipient,
    ...data.additionalRecipients,
  ];
  const partyChecks = [
    data.sender.name.trim(),
    ...recipients.flatMap((recipient) => [
      recipient.name.trim(),
      recipient.line1.trim(),
      recipient.city.trim(),
      recipient.state.trim(),
    ]),
  ];
  const partiesDone = partyChecks.filter(Boolean).length;
  const partiesEarned = ratio(partiesDone, partyChecks.length);
  factors.push({
    id: "parties",
    label: "Parties identified",
    weight: weights.parties,
    earned: partiesEarned,
    status: statusFor(partiesEarned),
    explanation:
      partiesDone === partyChecks.length
        ? "All parties and recipient addresses are complete."
        : "Some party or address details are still blank.",
    hint: "Add your name and every recipient's full name and address.",
    field: "recipient.line1",
    stage: 2,
  });

  // 2. Requested resolution
  let resolutionEarned = 0;
  let resolutionHint = "State what you want the recipient to do.";
  if (facts) {
    const values = facts as unknown as Record<string, string>;
    const outcomeField = categoryOutcomeField[slug];
    const hasAction = facts.requestedAction.trim().length > 0;
    const hasCategoryChoice = outcomeField
      ? Boolean(values[outcomeField])
      : isPositiveAmount(values.amountRequested ?? "");
    resolutionEarned = hasCategoryChoice && hasAction ? 1 : hasCategoryChoice || hasAction ? 0.5 : 0;
    if (hasCategoryChoice && !hasAction) {
      resolutionHint = "Add a short sentence describing the outcome you want.";
    }
  }
  factors.push({
    id: "resolution",
    label: "Clear requested resolution",
    weight: weights.resolution,
    earned: resolutionEarned,
    status: statusFor(resolutionEarned),
    explanation:
      resolutionEarned === 1
        ? "The letter states the requested outcome and a specific action."
        : resolutionEarned === 0.5
          ? "The requested outcome is partly described."
          : "No requested outcome has been described yet.",
    hint: resolutionHint,
    field: "requestedAction",
    stage: 3,
  });

  // 3. Dates and timeline
  let datesEarned = 0;
  let datesExplanation = "Add the dates that support the timeline.";
  let datesField =
    slug === "contractor-dispute" ? "contractDate" : "leaseStart";
  if (facts) {
    const checks = dateChecks(slug, facts);
    const done = checks.filter((check) => check.value.trim()).length;
    datesEarned = ratio(done, checks.length);
    datesExplanation =
      done === checks.length
        ? "The key dates for this dispute are present."
        : `${done} of ${checks.length} key dates are present.`;
    const firstMissing = checks.find((check) => !check.value.trim());
    datesField = firstMissing?.field ?? checks[0]?.field ?? "leaseStart";
    if (firstMissing) {
      datesExplanation = `Missing: ${firstMissing.label} date.`;
    }
  }
  factors.push({
    id: "dates",
    label: "Relevant dates and timeline",
    weight: weights.dates,
    earned: datesEarned,
    status: statusFor(datesEarned),
    explanation: datesExplanation,
    hint: "Add the missing dates. Do not guess a date you are unsure of.",
    field: datesField,
    stage: 3,
  });

  // 4. Amounts
  let amountsEarned = 0;
  let amountsExplanation = "Add the amount at issue.";
  let amountsField = "amountRequested";
  // Categories that never ask for a payment (a cease-and-desist, a written
  // confirmation) have no amount to score.
  const amountsApplicable = categoryInvolvesAmount(slug);
  if (facts && amountsApplicable) {
    if (slug === "unpaid-invoice") {
      const invoice = facts as InvoiceFacts;
      const original = parseAmount(invoice.originalAmount);
      const requested = parseAmount(invoice.amountRequested);
      const paid = sumAmounts(invoice.paymentsReceived, invoice.credits);
      if (original !== null && original > 0) {
        amountsEarned = 0.5;
        amountsExplanation = "The invoice amount is present.";
        if (requested !== null && requested > 0) {
          amountsEarned = 1;
          amountsExplanation =
            "The invoice amount, payments or credits, and the amount requested are present.";
        }
        if (paid > original) amountsEarned = 0.5;
      }
    } else if (slug === "security-deposit") {
      const deposit = facts as SecurityDepositFacts;
      amountsEarned = isPositiveAmount(deposit.depositAmount) ? 0.5 : 0;
      amountsExplanation = amountsEarned
        ? "The deposit amount is present."
        : "Add the deposit amount.";
      if (isPositiveAmount(deposit.amountRequested)) {
        amountsEarned = 1;
        amountsExplanation = "The deposit and the amount requested are present.";
      }
      amountsField = "amountRequested";
    } else if (slug === "contractor-dispute") {
      const contractor = facts as ContractorFacts;
      const price = parseAmount(contractor.contractPrice);
      const paid = parseAmount(contractor.amountPaid);
      const requested = parseAmount(contractor.amountRequested);
      const hasPrice = price !== null && price > 0;
      const hasPaid = paid !== null && paid >= 0;
      const needsRequestedAmount = contractor.requestedOutcome === "refund";
      amountsEarned = hasPrice ? 0.5 : 0;
      amountsExplanation = amountsEarned
        ? "The agreed contract price is present."
        : "Add the agreed contract price from your records.";
      amountsField = "contractPrice";
      if (hasPrice && hasPaid) {
        amountsEarned = needsRequestedAmount ? 0.75 : 1;
        amountsExplanation =
          needsRequestedAmount
            ? "The agreed price and amount paid are present; add the amount you want to discuss."
            : "The agreed price and amount paid are present; check these against your records.";
        amountsField = "amountPaid";
      }
      if (
        hasPrice &&
        hasPaid &&
        needsRequestedAmount &&
        requested !== null &&
        requested > 0
      ) {
        amountsEarned = 1;
        amountsExplanation =
          "The agreed price, amount paid, and requested amount are present.";
        amountsField = "amountRequested";
      }
    } else if (isNarrativeCategory(slug)) {
      const values = facts as unknown as Record<string, string>;
      const requested = parseAmount(values.amountRequested ?? "");
      const primary = categoryPrimaryAmountField[slug];
      const primaryLabel =
        categoryFields[slug].find((field) => field.id === primary)?.label.toLowerCase() ??
        "amount at issue";

      if (primary) {
        const primaryValue = parseAmount(values[primary] ?? "");
        amountsEarned = primaryValue !== null && primaryValue > 0 ? 0.5 : 0;
        amountsExplanation = amountsEarned
          ? `The ${primaryLabel} is present.`
          : `Add the ${primaryLabel} from your records.`;
        amountsField = primary;
        if (amountsEarned === 0.5 && requested !== null && requested > 0) {
          amountsEarned = 1;
          amountsExplanation = `The ${primaryLabel} and the amount requested are present.`;
          amountsField = "amountRequested";
        }
      } else {
        amountsEarned = requested !== null && requested > 0 ? 1 : 0;
        amountsExplanation = amountsEarned
          ? "The amount you are asking for is present."
          : "Add the amount you are requesting.";
        amountsField = "amountRequested";
      }
    } else {
      const refund = facts as RefundFacts;
      amountsEarned = isPositiveAmount(refund.amountPaid) ? 0.5 : 0;
      amountsExplanation = amountsEarned
        ? "The amount paid is present."
        : "Add the amount paid.";
      if (isPositiveAmount(refund.amountRequested)) {
        amountsEarned = 1;
        amountsExplanation = "The amount paid and the amount requested are present.";
      }
      amountsField = "amountRequested";
    }
  }
  factors.push({
    id: "amounts",
    label: "Amount and calculation clarity",
    weight: weights.amounts,
    earned: amountsEarned,
    status: statusFor(amountsEarned, amountsApplicable),
    explanation: amountsApplicable
      ? amountsExplanation
      : "Not applicable: this letter asks the recipient to act, not to pay.",
    hint: amountsApplicable
      ? "Use the figures on your receipts or statements. Do not estimate."
      : "State the action you are asking for instead.",
    field: amountsField,
    stage: 3,
  });

  // 5. Evidence inventory
  const evidence = facts?.evidence.filter((item) => item.label.trim()) ?? [];
  const evidenceEarned = evidence.length === 0 ? 0 : evidence.length >= 2 ? 1 : 0.5;
  factors.push({
    id: "evidence",
    label: "Supporting evidence inventory",
    weight: weights.evidence,
    earned: evidenceEarned,
    status: statusFor(evidenceEarned),
    explanation:
      evidence.length === 0
        ? "No supporting documents have been listed."
        : `${evidence.length} supporting ${evidence.length === 1 ? "document is" : "documents are"} listed.`,
    hint: "List the documents you already have — photos, receipts, messages or statements.",
    field: "evidence",
    stage: 3,
  });

  // 6. Prior contact
  const priorApplicable = !facts?.noPriorContact;
  const attempts = facts?.priorAttempts.filter((item) => item.summary.trim() || item.date) ?? [];
  const priorEarned = likelyPrior(priorApplicable, attempts.length);
  factors.push({
    id: "priorContact",
    label: "Prior communication documented",
    weight: weights.priorContact,
    earned: priorEarned,
    status: statusFor(priorEarned, priorApplicable),
    explanation: !priorApplicable
      ? "Not applicable: you told us there was no earlier contact."
      : attempts.length > 0
        ? `${attempts.length} earlier ${attempts.length === 1 ? "contact is" : "contacts are"} recorded.`
        : "No earlier contact has been recorded.",
    hint: "Add the date, method and a short summary of each earlier request.",
    field: "priorAttempts",
    stage: 3,
  });

  // 7. Response method and window
  const responseEarned = facts
    ? (facts.responseDays ? 0.6 : 0) + (facts.responseMethod ? 0.4 : 0)
    : 0;
  factors.push({
    id: "response",
    label: "Response method and window",
    weight: weights.response,
    earned: responseEarned,
    status: statusFor(responseEarned),
    explanation:
      responseEarned === 1
        ? "A response window and method are specified."
        : "The response window or method is incomplete.",
    hint: "Choose a 7, 14 or 30 day response window and how to reply.",
    field: "responseDays",
    stage: 3,
  });

  const applicable = factors.filter((factor) => factor.status !== "not-applicable");
  const totalWeight = applicable.reduce((total, factor) => total + factor.weight, 0);
  const earnedWeight = applicable.reduce(
    (total, factor) => total + factor.weight * factor.earned,
    0,
  );
  const score = totalWeight === 0 ? 0 : Math.round((earnedWeight / totalWeight) * 100);

  return {
    score,
    factors,
    completeCount: applicable.filter((factor) => factor.status === "complete").length,
    applicableCount: applicable.length,
  };
}

function likelyPrior(applicable: boolean, count: number): number {
  if (!applicable) return 1;
  return count === 0 ? 0 : 1;
}
