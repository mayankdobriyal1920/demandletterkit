import {
  addDays,
  formatCurrency,
  formatDate,
  formatIsoDate,
  isValidIsoDate,
  parseAmount,
  todayIso,
} from "@/lib/letter/format";
import {
  balanceForInvoice,
  isNarrativeCategory,
  reviewWarnings,
  validateFacts,
  type FieldProblem,
  type NarrativeCategorySlug,
} from "@/lib/letter/schema";
import { categoryFields, categoryOutcomeField } from "@/lib/letter/fields";
import type {
  CategoryFacts,
  ContractorFacts,
  InvoiceFacts,
  LaunchCategorySlug,
  LetterDraftData,
  RefundFacts,
  SecurityDepositFacts,
  Tone,
} from "@/lib/letter/types";
import { emptyParty } from "@/lib/letter/types";

/**
 * Deterministic composition (spec §6 stage 4, §2.7).
 *
 * There is no model here. Every sentence is a fixed frame around facts the
 * writer entered. Nothing is inferred, calculated from a statute, or invented.
 */
export const TEMPLATE_VERSION = "2026-12-04.1";

/**
 * No state-specific rule is used in the launch build. When verified rules are
 * added, this must become the rule-set version that produced the document.
 */
export const LEGAL_SOURCE_VERSION = "none";

export type MissingItem = FieldProblem & {
  stage: 2 | 3;
  label: string;
};

export type ComposedLetter = {
  subject: string;
  text: string;
  missing: MissingItem[];
  warnings: FieldProblem[];
  reference: string;
  templateVersion: string;
  legalSourceVersion: string;
  responseDate: string | null;
};

export type ComposeInput = {
  categorySlug: LaunchCategorySlug;
  data: LetterDraftData;
  today: Date;
  draftId: string;
  /** State or district name for the dispute, resolved from the jurisdiction code. */
  jurisdictionName?: string;
};

const subjectByCategory: Record<LaunchCategorySlug, string> = {
  "security-deposit": "Request for return of security deposit",
  "unpaid-invoice": "Request for payment of an unpaid invoice",
  "refund-demand": "Request for a refund",
  "contractor-dispute": "Request to resolve contractor work concerns",
  "unpaid-wages": "Request for unpaid wages",
  "property-damage": "Request for payment for property damage",
  "cease-and-desist": "Request to cease and desist",
  "personal-loan": "Request for loan repayment",
  "landlord-tenant": "Request to address a lease issue",
  "auto-accident": "Request following a motor vehicle accident",
  "breach-of-contract": "Request to address a breach of contract",
  "insurance-claim": "Request regarding an insurance claim",
};

function isSecurityDeposit(
  slug: LaunchCategorySlug,
  facts: unknown,
): facts is SecurityDepositFacts {
  return slug === "security-deposit" && Boolean(facts);
}

function isInvoice(slug: LaunchCategorySlug, facts: unknown): facts is InvoiceFacts {
  return slug === "unpaid-invoice" && Boolean(facts);
}

function isRefund(slug: LaunchCategorySlug, facts: unknown): facts is RefundFacts {
  return slug === "refund-demand" && Boolean(facts);
}

function isContractor(
  slug: LaunchCategorySlug,
  facts: unknown,
): facts is ContractorFacts {
  return slug === "contractor-dispute" && Boolean(facts);
}

/**
 * The eight narrative categories compose the same way: the opening line names
 * the situation, each answered field prints under its own label, and the
 * chosen outcome becomes the numbered request. Every sentence is a fixed
 * frame around the writer's own words.
 */

/** String view of a narrative fact set, keyed by the field ids above. */
function fieldValues(facts: CategoryFacts): Record<string, string> {
  return facts as unknown as Record<string, string>;
}

/**
 * Opening lines are situational only. The specifics live in the fact
 * paragraphs below, so nothing is stated twice in one letter.
 */
const narrativeOpening: Record<NarrativeCategorySlug, (lead: string) => string> = {
  "unpaid-wages": (lead) => `${lead} payment of the wages I say are still owed to me.`,
  "property-damage": (lead) => `${lead} payment for the damage to my property.`,
  "cease-and-desist": (lead) => `${lead} that you stop the activity described below.`,
  "personal-loan": (lead) => `${lead} repayment of the loan I made to you.`,
  "landlord-tenant": (lead) => `${lead} that you address the lease issue described below.`,
  "auto-accident": (lead) => `${lead} payment for the costs of the collision described below.`,
  "breach-of-contract": (lead) =>
    `${lead} that you address the breach of the agreement described below.`,
  "insurance-claim": (lead) =>
    `${lead} a response to the insurance claim described below.`,
};

const narrativeRequests: Record<
  NarrativeCategorySlug,
  Record<string, (facts: Record<string, string>) => string>
> = {
  "unpaid-wages": {
    payment: (facts) => `Pay ${formatCurrency(positiveAmount(facts.amountRequested) ?? 0)} in unpaid wages, as described above.`,
    records: () => "Provide a written breakdown of the hours I worked and the pay I received.",
  },
  "property-damage": {
    payment: (facts) => `Pay ${formatCurrency(positiveAmount(facts.amountRequested) ?? 0)} for the damage described above.`,
    repair: () => "Contact me to arrange repair of the damage described above.",
  },
  "cease-and-desist": {
    stop: (facts) => `Stop ${facts.activityDescription}.`,
    "stop-and-remove": (facts) =>
      `Stop ${facts.activityDescription} and remove the material I identify above${
        facts.removalLocation.trim() ? ` from ${facts.removalLocation.trim()}` : ""
      }.`,
  },
  "personal-loan": {
    "full-payment": (facts) => `Repay the outstanding balance of ${formatCurrency(positiveAmount(facts.amountRequested) ?? 0)}, as described above.`,
    plan: () => "Contact me to agree a written repayment plan for the balance described above.",
  },
  "landlord-tenant": {
    repair: () => "Correct the issue described above.",
    confirmation: () => "Confirm in writing what will be done about the issue described above.",
  },
  "auto-accident": {
    payment: (facts) => `Pay ${formatCurrency(positiveAmount(facts.amountRequested) ?? 0)} for the costs described above.`,
    insurance: () => "Have your insurance company contact me about the costs described above.",
  },
  "breach-of-contract": {
    performance: () => "Carry out the obligation described above.",
    payment: (facts) => `Pay the ${formatCurrency(positiveAmount(facts.amountRequested) ?? 0)} owed under the agreement, as described above.`,
  },
  "insurance-claim": {
    payment: (facts) => `Pay ${formatCurrency(positiveAmount(facts.amountRequested) ?? 0)} for the claim described above.`,
    explanation: () => "Provide a written explanation of the status of my claim.",
  },
};

function narrativeFactsParagraphs(slug: NarrativeCategorySlug, facts: CategoryFacts): string[] {
  const values = fieldValues(facts);
  const paragraphs: string[] = [];
  for (const field of categoryFields[slug]) {
    if (field.inLetter === false) continue;
    const value = (values[field.id] ?? "").trim();
    if (!value) continue;
    if (field.kind === "select") continue; // the outcome becomes a request below
    if (field.kind === "date" && isValidIsoDate(value)) {
      paragraphs.push(`${field.label}: ${formatIsoDate(value)}.`);
      continue;
    }
    if (field.kind === "currency") {
      const amount = parseAmount(value);
      paragraphs.push(`${field.label}: ${amount !== null ? formatCurrency(amount) : value}.`);
      continue;
    }
    paragraphs.push(sentence(`${field.label}: ${value}`));
  }
  return paragraphs;
}

function narrativeRequestLines(slug: NarrativeCategorySlug, facts: CategoryFacts): string[] {
  const values = fieldValues(facts);
  const outcomeField = categoryOutcomeField[slug];
  const outcome = outcomeField ? (values[outcomeField] ?? "") : "";
  const line = outcome ? narrativeRequests[slug][outcome] : undefined;
  return line ? [line(values)] : [];
}

function outcomeRequest(facts: SecurityDepositFacts): string {
  switch (facts.outcome) {
    case "full-return":
      return "the return of my full security deposit";
    case "partial-return":
      return "the return of the remaining balance of my security deposit";
    case "accounting":
      return "an itemized written accounting of my security deposit";
    case "corrected-accounting":
      return "a corrected itemized written accounting of my security deposit";
    default:
      return "the return of my security deposit";
  }
}

function refundRequest(facts: RefundFacts): string {
  if (facts.requestedRemedy === "replacement") return "a replacement";
  if (facts.requestedRemedy === "repair") return "a repair";
  if (facts.requestedRemedy === "other") return "a resolution";
  return "a refund";
}

function joinAddress(parts: string[]): string[] {
  return parts.map((part) => part.trim()).filter(Boolean);
}

function partyLines(party: ReturnType<typeof emptyParty>): string[] {
  const cityLine = [
    party.city.trim(),
    [party.state.trim(), party.postalCode.trim()].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");
  return joinAddress([
    party.name,
    party.entity,
    party.line1,
    party.line2,
    cityLine,
  ]);
}

function joinRecipientNames(names: string[]): string {
  return names.reduce((joined, name, index) => {
    if (index === 0) return name;
    if (index === names.length - 1) {
      return names.length > 2 ? `${joined}, and ${name}` : `${joined} and ${name}`;
    }
    return `${joined}, ${name}`;
  }, "");
}

function sentence(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const withStop = /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
  return withStop.charAt(0).toUpperCase() + withStop.slice(1);
}

function positiveAmount(value: string): number | null {
  const amount = parseAmount(value);
  return amount !== null && amount > 0 ? amount : null;
}

function depositFactsParagraphs(facts: SecurityDepositFacts): string[] {
  const paragraphs: string[] = [];
  if (facts.leaseStart) {
    paragraphs.push(
      `The lease began on ${formatIsoDate(facts.leaseStart)}${
        facts.leaseEnd ? ` and ended on ${formatIsoDate(facts.leaseEnd)}` : ""
      }.`,
    );
  }

  const timeline: string[] = [];
  if (facts.moveOutDate) timeline.push(`I moved out on ${formatIsoDate(facts.moveOutDate)}`);
  if (facts.keyReturnDate) {
    timeline.push(`I returned the keys on ${formatIsoDate(facts.keyReturnDate)}`);
  }
  const deposit = positiveAmount(facts.depositAmount);
  if (deposit !== null) {
    timeline.push(
      `I paid a security deposit of ${formatCurrency(deposit)}${
        facts.depositPaidDate ? ` on ${formatIsoDate(facts.depositPaidDate)}` : ""
      }`,
    );
  }
  if (timeline.length > 0) paragraphs.push(sentence(timeline.join(". ")));

  const accounting: string[] = [];
  const returned = positiveAmount(facts.amountReturned);
  if (returned !== null) {
    accounting.push(
      `${formatCurrency(returned)} has been returned${
        facts.amountReturnedDate
          ? ` on ${formatIsoDate(facts.amountReturnedDate)}`
          : ""
      }`,
    );
  }
  if (facts.deductionsReceivedDate) {
    accounting.push(
      `I received an itemized statement of deductions on ${formatIsoDate(facts.deductionsReceivedDate)}`,
    );
  }
  if (facts.forwardingAddressDate) {
    accounting.push(
      `I provided my forwarding address on ${formatIsoDate(facts.forwardingAddressDate)}${
        facts.forwardingMethod
          ? ` by ${facts.forwardingMethod.replace("-", " ")}`
          : ""
      }`,
    );
  }
  if (accounting.length > 0) paragraphs.push(sentence(accounting.join(". ")));

  return paragraphs;
}

function invoiceFactsParagraphs(facts: InvoiceFacts): string[] {
  const paragraphs: string[] = [];
  paragraphs.push(
    `Invoice ${facts.invoiceNumber} was issued on ${formatIsoDate(facts.invoiceDate)}${
      facts.dueDate ? ` and was due on ${formatIsoDate(facts.dueDate)}` : ""
    }.`,
  );

  const amounts: string[] = [];
  const original = positiveAmount(facts.originalAmount);
  if (original !== null) amounts.push(`The invoice amount was ${formatCurrency(original)}`);
  const paid = positiveAmount(facts.paymentsReceived);
  if (paid !== null) amounts.push(`${formatCurrency(paid)} has been paid`);
  const credits = positiveAmount(facts.credits);
  if (credits !== null) amounts.push(`${formatCurrency(credits)} in credits was issued`);
  const balance = balanceForInvoice(facts);
  if (original !== null) amounts.push(`The outstanding balance is ${formatCurrency(balance)}`);
  if (amounts.length > 0) paragraphs.push(sentence(amounts.join(". ")));

  if (facts.workDescription.trim()) {
    paragraphs.push(sentence(facts.workDescription));
  }
  if (facts.businessRelationship.trim()) {
    paragraphs.push(sentence(facts.businessRelationship));
  }
  if (facts.contractReference.trim()) {
    paragraphs.push(sentence(`The work was provided under ${facts.contractReference}`));
  }

  return paragraphs;
}

function refundFactsParagraphs(facts: RefundFacts): string[] {
  const paragraphs: string[] = [];
  const purchased = [
    `I purchased ${facts.productDescription}`,
    `on ${formatIsoDate(facts.purchaseDate)}`,
  ];
  const amount = positiveAmount(facts.amountPaid);
  if (amount !== null) purchased.push(`for ${formatCurrency(amount)}`);
  if (facts.orderNumber.trim()) purchased.push(`under order ${facts.orderNumber}`);
  paragraphs.push(sentence(purchased.join(" ")));

  paragraphs.push(sentence(facts.issueDescription));

  if (facts.policySummary.trim()) {
    paragraphs.push(
      sentence(`The return or refund policy I was given states: ${facts.policySummary}`),
    );
  }

  return paragraphs;
}

function contractorFactsParagraphs(facts: ContractorFacts): string[] {
  const paragraphs = [
    sentence(
      `The project was ${facts.projectDescription} under an agreement dated ${formatIsoDate(facts.contractDate)}`,
    ),
    sentence(`The agreed scope of work was: ${facts.contractScope}`),
  ];
  const contractPrice = positiveAmount(facts.contractPrice);
  if (contractPrice !== null) {
    paragraphs.push(
      `The contract price recorded in my agreement is ${formatCurrency(contractPrice)}.`,
    );
  }
  if (facts.milestones.trim()) {
    paragraphs.push(sentence(`The schedule or milestones recorded are: ${facts.milestones}`));
  }

  const amountPaid = parseAmount(facts.amountPaid);
  if (amountPaid !== null && amountPaid >= 0) {
    paragraphs.push(`My records show that I have paid ${formatCurrency(amountPaid)}.`);
  }
  if (facts.paymentHistory.trim()) {
    paragraphs.push(sentence(`The payment dates and details in my records are: ${facts.paymentHistory}`));
  }
  if (facts.includePropertyAddress === "yes" && facts.propertyAddress.trim()) {
    paragraphs.push(sentence(`The project property address is ${facts.propertyAddress}`));
  }
  if (facts.contractorLicenseDetails.trim()) {
    paragraphs.push(
      sentence(`The contractor license information I have recorded is: ${facts.contractorLicenseDetails}`),
    );
  }
  paragraphs.push(sentence(`The work completed so far is: ${facts.completedWork}`));
  paragraphs.push(
    sentence(
      `The items I believe remain incomplete or need correction are: ${facts.workIssues}`,
    ),
  );
  if (facts.correctionStatus === "asked" && facts.correctionDetails.trim()) {
    const date = isValidIsoDate(facts.correctionRequestDate)
      ? ` on ${formatIsoDate(facts.correctionRequestDate)}`
      : "";
    paragraphs.push(
      sentence(
        `I previously asked the contractor to address these items${date}: ${facts.correctionDetails}`,
      ),
    );
  }

  return paragraphs;
}

function priorContactParagraphs(facts: {
  noPriorContact: boolean;
  priorAttempts: Array<{ date: string; method: string; summary: string }>;
}): string[] {
  const attempts = facts.priorAttempts.filter(
    (attempt) => attempt.summary.trim() || attempt.date || attempt.method.trim(),
  );
  if (facts.noPriorContact) {
    return ["I have not contacted you about this before."];
  }
  if (attempts.length === 0) return [];

  const paragraphs = ["I have contacted you about this before:"];
  for (const attempt of attempts) {
    const when = isValidIsoDate(attempt.date) ? formatIsoDate(attempt.date) : "";
    const method = attempt.method.trim() ? ` by ${attempt.method.trim()}` : "";
    const summary = attempt.summary.trim();
    paragraphs.push(
      `- ${when || "On an earlier date"}${method}${summary ? `: ${summary}` : ""}`,
    );
  }
  return paragraphs;
}

function evidenceParagraphs(facts: {
  evidence: Array<{ label: string; date: string; notes: string }>;
}): string[] {
  const items = facts.evidence.filter((item) => item.label.trim());
  if (items.length === 0) return [];
  const lines = ["I have kept the following supporting documents:"];
  for (const item of items) {
    const date = isValidIsoDate(item.date) ? ` (${formatIsoDate(item.date)})` : "";
    lines.push(`- ${item.label.trim()}${date}`);
  }
  return lines;
}

function requestLines(slug: LaunchCategorySlug, facts: CategoryFacts): string[] {
  const requests: string[] = [];

  if (isNarrativeCategory(slug)) {
    requests.push(...narrativeRequestLines(slug, facts));
    if (facts.requestedAction.trim()) {
      requests.push(sentence(facts.requestedAction));
    }
    return requests;
  }

  if (isSecurityDeposit(slug, facts)) {
    const amount = positiveAmount(facts.amountRequested);
    if (amount !== null) {
      requests.push(`Return ${formatCurrency(amount)} of the security deposit.`);
    } else if (facts.outcome === "full-return") {
      requests.push("Return the full security deposit.");
    } else if (facts.outcome === "partial-return") {
      requests.push("Return the remaining balance of the security deposit.");
    }
    if (facts.outcome === "accounting" || facts.outcome === "corrected-accounting") {
      requests.push(
        `${facts.outcome === "corrected-accounting" ? "Provide a corrected" : "Provide an"} itemized written statement of any deductions from the deposit.`,
      );
    }
  }

  if (isInvoice(slug, facts)) {
    const balance = balanceForInvoice(facts);
    requests.push(
      `Pay the outstanding balance of ${formatCurrency(balance)} for invoice ${facts.invoiceNumber}.`,
    );
  }

  if (isRefund(slug, facts)) {
    const amount = positiveAmount(facts.amountRequested);
    const remedy = refundRequest(facts);
    if (amount !== null) {
      requests.push(
        `Provide ${remedy} of ${formatCurrency(amount)} for ${facts.productDescription}.`,
      );
    } else {
      requests.push(`Provide ${remedy} for ${facts.productDescription}.`);
    }
  }

  if (isContractor(slug, facts)) {
    switch (facts.requestedOutcome) {
      case "complete-work":
        requests.push("Complete the remaining work described above.");
        break;
      case "correct-work":
        requests.push("Address the items I identified as incomplete or needing correction.");
        break;
      case "refund": {
        const amount = positiveAmount(facts.amountRequested);
        requests.push(
          amount !== null
            ? `Discuss a refund of ${formatCurrency(amount)} for the work described above.`
            : "Discuss a refund for the work described above.",
        );
        break;
      }
      case "settlement":
        requests.push("Discuss a written settlement addressing the work described above.");
        break;
      case "other":
        requests.push("Discuss the other resolution described below.");
        break;
    }
  }

  if (facts.requestedAction.trim()) {
    requests.push(sentence(facts.requestedAction));
  }

  return requests;
}

function openingLine(
  slug: LaunchCategorySlug,
  facts: CategoryFacts,
  tone: Tone,
): string {
  const lead =
    tone === "firm"
      ? "I am writing to request your prompt attention to"
      : tone === "professional"
        ? "I am writing to formally request"
        : "I am writing to request";

  if (isSecurityDeposit(slug, facts)) {
    return `${lead} ${outcomeRequest(facts)} for the rental property${
      facts.propertyAddress.trim() ? ` at ${facts.propertyAddress.trim()}` : ""
    }.`;
  }
  if (isInvoice(slug, facts)) {
    return `${lead} payment of invoice ${facts.invoiceNumber}.`;
  }
  if (isRefund(slug, facts)) {
    return `${lead} ${refundRequest(facts)} for ${facts.productDescription}, purchased on ${formatIsoDate(facts.purchaseDate)}.`;
  }
  if (isContractor(slug, facts)) {
    return `${lead} a resolution about the contractor work for ${facts.projectDescription}.`;
  }
  if (isNarrativeCategory(slug)) {
    return narrativeOpening[slug](lead);
  }
  return lead;
}

function closingLine(tone: Tone): string {
  if (tone === "firm") {
    return "I would appreciate your prompt response so we can resolve this matter.";
  }
  if (tone === "neutral") {
    return "Thank you for your attention to this.";
  }
  return "Thank you for your prompt attention to this matter.";
}

function missingPartyItems(data: LetterDraftData): MissingItem[] {
  const missing: MissingItem[] = [];
  const checks: Array<[keyof LetterDraftData["sender"], string, string]> = [
    ["name", "sender.name", "Your name"],
    ["line1", "sender.line1", "Your street address"],
    ["city", "sender.city", "Your city"],
    ["state", "sender.state", "Your state"],
    ["postalCode", "sender.postalCode", "Your ZIP code"],
  ];
  for (const [key, field, label] of checks) {
    if (!data.sender[key].trim()) {
      missing.push({
        field,
        label,
        stage: 2,
        message: `${label} is needed for the letter.`,
      });
    }
  }

  const recipientChecks: Array<
    [keyof LetterDraftData["recipient"], string, string]
  > = [
    ["name", "recipient.name", "Recipient name"],
    ["line1", "recipient.line1", "Recipient street address"],
    ["city", "recipient.city", "Recipient city"],
    ["state", "recipient.state", "Recipient state"],
    ["postalCode", "recipient.postalCode", "Recipient ZIP code"],
  ];
  for (const [key, field, label] of recipientChecks) {
    if (!data.recipient[key].trim()) {
      missing.push({
        field,
        label,
        stage: 2,
        message: `${label} is needed for the letter.`,
      });
    }
  }

  for (const [index, recipient] of data.additionalRecipients.entries()) {
    for (const [key, , label] of recipientChecks) {
      if (!recipient[key].trim()) {
        const recipientLabel = label.replace(
          /^Recipient/,
          `Recipient ${index + 2}`,
        );
        missing.push({
          field: `additionalRecipients.${index}.${key}`,
          label: recipientLabel,
          stage: 2,
          message: `${recipientLabel} is needed for the letter.`,
        });
      }
    }
  }

  return missing;
}

function fieldLabel(slug: LaunchCategorySlug, field: string): string {
  const direct = categoryFields[slug].find((item) => item.id === field);
  if (direct) return direct.label;
  if (field.startsWith("priorAttempts.")) return "Prior contact details";
  if (field.startsWith("evidence.")) return "Evidence entry";
  if (field === "amountRequested") return "Amount requested";
  if (field === "requestedAction") return "Requested action";
  if (field === "responseDays") return "Response window";
  return field;
}

export function composeLetter(input: ComposeInput): ComposedLetter {
  const { categorySlug, data, today, draftId, jurisdictionName } = input;
  const facts = data.facts;
  const sender = data.sender;
  const recipients = [
    data.recipient,
    ...data.additionalRecipients.filter((party) =>
      partyLines(party).some((line) => line.trim()),
    ),
  ];
  const todayValue = todayIso(today);

  const missing = missingPartyItems(data);
  const warnings: FieldProblem[] = [];

  if (facts) {
    const validation = validateFacts(categorySlug, facts, today);
    for (const problem of validation.errors) {
      missing.push({
        ...problem,
        stage: 3,
        label: fieldLabel(categorySlug, problem.field),
      });
    }
    warnings.push(
      ...validation.warnings,
      ...reviewWarnings(categorySlug, facts, today),
    );
  } else {
    missing.push({
      field: "facts",
      label: "Dispute details",
      stage: 3,
      message: "Add the facts for this dispute.",
    });
  }

  const lines: string[] = [];
  lines.push(formatDate(today));
  lines.push("");
  lines.push(...partyLines(sender));
  lines.push("");
  recipients.forEach((recipient, index) => {
    const address = partyLines(recipient);
    lines.push(...(address.length > 0 ? address : ["Recipient"]));
    if (index < recipients.length - 1) lines.push("");
  });
  lines.push("");

  let subject = subjectByCategory[categorySlug];
  if (isSecurityDeposit(categorySlug, facts) && facts.propertyAddress.trim()) {
    subject += ` - ${facts.propertyAddress.trim()}`;
  }
  if (isInvoice(categorySlug, facts) && facts.invoiceNumber.trim()) {
    subject += ` - Invoice ${facts.invoiceNumber.trim()}`;
  }
  if (isRefund(categorySlug, facts) && facts.productDescription.trim()) {
    subject += ` - ${facts.productDescription.trim()}`;
  }
  if (isContractor(categorySlug, facts) && facts.projectDescription.trim()) {
    subject += ` - ${facts.projectDescription.trim()}`;
  }
  lines.push(`Re: ${subject}`);
  if (jurisdictionName || data.cityCounty.trim()) {
    lines.push(
      [
        jurisdictionName ? `Jurisdiction: ${jurisdictionName}` : "",
        data.cityCounty.trim() ? `Location: ${data.cityCounty.trim()}` : "",
      ]
        .filter(Boolean)
        .join(" | "),
    );
  }
  lines.push("");
  const recipientNames = recipients
    .map((recipient) => recipient.name.trim())
    .filter(Boolean);
  const salutation = joinRecipientNames(recipientNames);
  lines.push(salutation ? `Dear ${salutation},` : "Dear Sir or Madam,");
  lines.push("");

  const body: string[] = [];
  if (facts) {
    body.push(openingLine(categorySlug, facts, data.tone));
    if (isSecurityDeposit(categorySlug, facts)) {
      body.push(...depositFactsParagraphs(facts));
    } else if (isInvoice(categorySlug, facts)) {
      body.push(...invoiceFactsParagraphs(facts));
    } else if (isRefund(categorySlug, facts)) {
      body.push(...refundFactsParagraphs(facts));
    } else if (isContractor(categorySlug, facts)) {
      body.push(...contractorFactsParagraphs(facts));
    } else if (isNarrativeCategory(categorySlug)) {
      body.push(...narrativeFactsParagraphs(categorySlug, facts));
    }
    body.push(...priorContactParagraphs(facts));
    body.push(...evidenceParagraphs(facts));
  }

  lines.push(...body);

  const responseDays = facts ? Number(facts.responseDays) : NaN;
  const responseDate =
    facts && Number.isInteger(responseDays) && responseDays > 0
      ? addDays(todayValue, responseDays)
      : null;

  const requests = facts ? requestLines(categorySlug, facts) : [];
  if (requests.length > 0) {
    lines.push("");
    lines.push("What I am asking for");
    requests.forEach((request, index) => {
      lines.push(`${index + 1}. ${request}`);
    });
  }

  if (responseDate) {
    lines.push("");
    lines.push(
      `I would appreciate a response by ${formatIsoDate(responseDate)}${
        facts && facts.responseMethod
          ? ` by ${facts.responseMethod === "either" ? "email or post" : facts.responseMethod}`
          : ""
      }.`,
    );
  }

  const contact = [
    sender.email.trim() ? `by email at ${sender.email.trim()}` : "",
    sender.phone.trim() ? `by phone at ${sender.phone.trim()}` : "",
  ].filter(Boolean);
  if (contact.length > 0) {
    lines.push("");
    lines.push(`You can reach me ${contact.join(" or ")}.`);
  }

  if (facts?.additionalDetails.trim()) {
    lines.push("");
    lines.push(facts.additionalDetails.trim());
  }

  lines.push("");
  lines.push(closingLine(data.tone));
  lines.push("");
  lines.push("Sincerely,");
  if (sender.name.trim()) lines.push(sender.name.trim());
  if (sender.entity.trim()) lines.push(sender.entity.trim());
  lines.push("");
  lines.push(
    `Generated with LegalLetterHub on ${formatDate(today)}. General information only - not legal advice.`,
  );

  const text = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();

  return {
    subject,
    text: data.bodyOverride ?? text,
    missing,
    warnings,
    reference: `LLH-${draftId.slice(0, 8).toUpperCase()}`,
    templateVersion: TEMPLATE_VERSION,
    legalSourceVersion: LEGAL_SOURCE_VERSION,
    responseDate,
  };
}

/** Exposed for stage 3 previews without composing the whole letter. */
export function generatedBody(
  categorySlug: LaunchCategorySlug,
  data: LetterDraftData,
  today: Date,
): string {
  return composeLetter({
    categorySlug,
    data: { ...data, bodyOverride: null },
    today,
    draftId: "preview",
  }).text;
}
