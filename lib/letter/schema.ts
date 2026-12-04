import { z } from "zod";
import {
  isBefore,
  isOnOrBefore,
  isValidIsoDate,
  parseAmount,
  sumAmounts,
  todayIso,
} from "@/lib/letter/format";
import { categoryAmountOutcomes, categoryFields, type FieldDef } from "@/lib/letter/fields";
import type {
  CategoryFacts,
  ContractorFacts,
  InvoiceFacts,
  LaunchCategorySlug,
  LetterDraftData,
  RefundFacts,
  SecurityDepositFacts,
} from "@/lib/letter/types";
import {
  emptyEvidence,
  emptyParty,
  emptyPriorAttempt,
  MAX_RECIPIENTS,
} from "@/lib/letter/types";

export type FieldProblem = {
  /** Path within the facts object, e.g. `leaseStart`. */
  field: string;
  message: string;
};

export type FactsValidation = {
  ok: boolean;
  errors: FieldProblem[];
  warnings: FieldProblem[];
};

export const MAX_TEXT = 4000;
export const MAX_SHORT = 200;

const shortText = z.string().max(MAX_SHORT);
const longText = z.string().max(MAX_TEXT);

const evidenceSchema = z.object({
  id: shortText,
  label: z.string().max(MAX_SHORT),
  date: z.string().max(10),
  notes: longText,
});

const priorAttemptSchema = z.object({
  id: shortText,
  date: z.string().max(10),
  method: z.string().max(MAX_SHORT),
  summary: longText,
});

const demandFactsSchema = z.object({
  amountRequested: z.string().max(40),
  requestedAction: longText,
  responseDays: z.string().max(10),
  responseMethod: z.string().max(20),
  noPriorContact: z.boolean(),
  priorAttempts: z.array(priorAttemptSchema).max(20),
  evidence: z.array(evidenceSchema).max(30),
  additionalDetails: longText,
});

export const securityDepositFactsSchema = demandFactsSchema.extend({
  propertyAddress: longText,
  leaseStart: z.string().max(10),
  leaseEnd: z.string().max(10),
  moveOutDate: z.string().max(10),
  keyReturnDate: z.string().max(10),
  depositAmount: z.string().max(40),
  depositPaidDate: z.string().max(10),
  amountReturned: z.string().max(40),
  amountReturnedDate: z.string().max(10),
  deductionsReceivedDate: z.string().max(10),
  forwardingAddressDate: z.string().max(10),
  forwardingMethod: z.string().max(30),
  outcome: z.string().max(30),
});

export const invoiceFactsSchema = demandFactsSchema.extend({
  invoiceNumber: z.string().max(MAX_SHORT),
  invoiceDate: z.string().max(10),
  dueDate: z.string().max(10),
  contractReference: z.string().max(MAX_SHORT),
  originalAmount: z.string().max(40),
  paymentsReceived: z.string().max(40),
  credits: z.string().max(40),
  workDescription: longText,
  paymentMethod: z.string().max(MAX_SHORT),
  businessRelationship: z.string().max(MAX_SHORT),
});

export const refundFactsSchema = demandFactsSchema.extend({
  productDescription: z.string().max(MAX_SHORT),
  purchaseDate: z.string().max(10),
  orderNumber: z.string().max(MAX_SHORT),
  amountPaid: z.string().max(40),
  issueType: z.string().max(30),
  issueDescription: longText,
  policySummary: longText,
  requestedRemedy: z.string().max(30),
  paymentMethod: z.string().max(MAX_SHORT),
});

export const contractorFactsSchema = demandFactsSchema.extend({
  projectDescription: z.string().max(MAX_SHORT),
  contractDate: z.string().max(10),
  contractScope: longText,
  contractPrice: z.string().max(40),
  milestones: longText,
  amountPaid: z.string().max(40),
  paymentHistory: longText,
  completedWork: longText,
  workIssues: longText,
  correctionStatus: z.string().max(30),
  correctionRequestDate: z.string().max(10),
  correctionDetails: longText,
  propertyAddress: longText,
  includePropertyAddress: z.string().max(10),
  contractorLicenseDetails: z.string().max(MAX_SHORT),
  requestedOutcome: z.string().max(30),
});

/**
 * The eight narrative categories (2026-12) describe a situation in the
 * writer's own words instead of a single structured fact. Their schemas are
 * generated from the published field definitions, so a field added to
 * `categoryFields` is validated without a second list to maintain.
 */
const narrativeCategorySlugs = [
  "unpaid-wages",
  "property-damage",
  "cease-and-desist",
  "personal-loan",
  "landlord-tenant",
  "auto-accident",
  "breach-of-contract",
  "insurance-claim",
] as const satisfies readonly LaunchCategorySlug[];

export type NarrativeCategorySlug = (typeof narrativeCategorySlugs)[number];

export function isNarrativeCategory(
  slug: LaunchCategorySlug,
): slug is NarrativeCategorySlug {
  return (narrativeCategorySlugs as readonly string[]).includes(slug);
}

function narrativeSchemaFor(slug: NarrativeCategorySlug) {
  const shape: Record<string, z.ZodString> = {};
  for (const field of categoryFields[slug]) {
    shape[field.id] =
      field.kind === "date"
        ? z.string().max(10)
        : field.kind === "currency"
          ? z.string().max(40)
          : field.kind === "textarea"
            ? longText
            : shortText;
  }
  return demandFactsSchema.extend(shape);
}

export const wagesFactsSchema = narrativeSchemaFor("unpaid-wages");
export const propertyDamageFactsSchema = narrativeSchemaFor("property-damage");
export const ceaseAndDesistFactsSchema = narrativeSchemaFor("cease-and-desist");
export const personalLoanFactsSchema = narrativeSchemaFor("personal-loan");
export const landlordTenantFactsSchema = narrativeSchemaFor("landlord-tenant");
export const autoAccidentFactsSchema = narrativeSchemaFor("auto-accident");
export const breachOfContractFactsSchema = narrativeSchemaFor("breach-of-contract");
export const insuranceClaimFactsSchema = narrativeSchemaFor("insurance-claim");

/**
 * Runtime shapes are generated per category; this list keeps the union's
 * static type the named `CategoryFacts` union rather than an index-signature
 * object, which the automated field generation cannot express.
 */
const narrativeFactsSchemas = [
  wagesFactsSchema,
  propertyDamageFactsSchema,
  ceaseAndDesistFactsSchema,
  personalLoanFactsSchema,
  landlordTenantFactsSchema,
  autoAccidentFactsSchema,
  breachOfContractFactsSchema,
  insuranceClaimFactsSchema,
] as unknown as ReadonlyArray<z.ZodType<CategoryFacts>>;

export const categoryFactsSchema = z.union([
  securityDepositFactsSchema,
  invoiceFactsSchema,
  refundFactsSchema,
  contractorFactsSchema,
  ...narrativeFactsSchemas,
]);

export function emptyFacts(slug: LaunchCategorySlug): CategoryFacts {
  const demand = {
    amountRequested: "",
    requestedAction: "",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [],
    evidence: [],
    additionalDetails: "",
  };

  if (slug === "security-deposit") {
    const facts: SecurityDepositFacts = {
      ...demand,
      propertyAddress: "",
      leaseStart: "",
      leaseEnd: "",
      moveOutDate: "",
      keyReturnDate: "",
      depositAmount: "",
      depositPaidDate: "",
      amountReturned: "",
      amountReturnedDate: "",
      deductionsReceivedDate: "",
      forwardingAddressDate: "",
      forwardingMethod: "",
      outcome: "",
    };
    return facts;
  }

  if (slug === "unpaid-invoice") {
    const facts: InvoiceFacts = {
      ...demand,
      invoiceNumber: "",
      invoiceDate: "",
      dueDate: "",
      contractReference: "",
      originalAmount: "",
      paymentsReceived: "",
      credits: "",
      workDescription: "",
      paymentMethod: "",
      businessRelationship: "",
    };
    return facts;
  }

  if (slug === "refund-demand") {
    const facts: RefundFacts = {
      ...demand,
      productDescription: "",
      purchaseDate: "",
      orderNumber: "",
      amountPaid: "",
      issueType: "",
      issueDescription: "",
      policySummary: "",
      requestedRemedy: "",
      paymentMethod: "",
    };
    return facts;
  }

  if (isNarrativeCategory(slug)) {
    return emptyNarrativeFacts(slug);
  }

  const facts: ContractorFacts = {
    ...demand,
    projectDescription: "",
    contractDate: "",
    contractScope: "",
    contractPrice: "",
    milestones: "",
    amountPaid: "",
    paymentHistory: "",
    completedWork: "",
    workIssues: "",
    correctionStatus: "",
    correctionRequestDate: "",
    correctionDetails: "",
    propertyAddress: "",
    includePropertyAddress: "no",
    contractorLicenseDetails: "",
    requestedOutcome: "",
  };
  return facts;
}

/** The shared demand facts, blank, with the default response window. */
function emptyDemandFacts() {
  return {
    amountRequested: "",
    requestedAction: "",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [] as Array<ReturnType<typeof emptyPriorAttempt>>,
    evidence: [] as Array<ReturnType<typeof emptyEvidence>>,
    additionalDetails: "",
  };
}

function emptyNarrativeFacts(slug: NarrativeCategorySlug): CategoryFacts {
  const values: Record<string, string> = {};
  for (const field of categoryFields[slug]) values[field.id] = "";
  // The generated keys are exactly the category's fields; the cast keeps the
  // named fact type at the boundary.
  return { ...emptyDemandFacts(), ...values } as unknown as CategoryFacts;
}

export function emptyDraftData() {
  return {
    cityCounty: "",
    sender: emptyParty(),
    recipient: emptyParty(),
    additionalRecipients: [],
    facts: null,
    tone: "professional" as const,
    bodyOverride: null,
    templateVersion: null,
    legalSourceVersion: null,
  };
}

export function emptyEvidenceItem() {
  return emptyEvidence();
}

export function emptyPriorAttemptItem() {
  return emptyPriorAttempt();
}

function requiredProblem(
  errors: FieldProblem[],
  facts: Record<string, unknown>,
  field: string,
  label: string,
) {
  const value = facts[field];
  if (typeof value !== "string" || value.trim() === "") {
    errors.push({ field, message: `${label} is required.` });
  }
}

function dateProblem(
  errors: FieldProblem[],
  facts: Record<string, unknown>,
  field: string,
  label: string,
  required = false,
  today?: Date,
  allowFuture = false,
) {
  const value = facts[field];
  if (typeof value !== "string" || value === "") {
    if (required) errors.push({ field, message: `${label} is required.` });
    return;
  }
  if (!isValidIsoDate(value)) {
    errors.push({ field, message: `${label} is not a real calendar date.` });
    return;
  }
  if (today && !allowFuture && isBefore(todayIso(today), value)) {
    errors.push({ field, message: `${label} cannot be in the future.` });
  }
}

function orderProblem(
  errors: FieldProblem[],
  first: string,
  firstLabel: string,
  second: string,
  secondLabel: string,
  secondField: string,
) {
  if (!first || !second) return;
  if (isBefore(first, second)) return;
  errors.push({
    field: secondField,
    message: `${secondLabel} must be after ${firstLabel.toLowerCase()}.`,
  });
}

function amountProblem(
  errors: FieldProblem[],
  facts: Record<string, unknown>,
  field: string,
  label: string,
  required = false,
  allowZero = false,
) {
  const value = facts[field];
  if (typeof value !== "string" || value.trim() === "") {
    if (required) errors.push({ field, message: `${label} is required.` });
    return;
  }
  const amount = parseAmount(value);
  if (amount === null) {
    errors.push({ field, message: `${label} must be an amount, like 1250.00.` });
    return;
  }
  if (amount < 0) {
    errors.push({ field, message: `${label} cannot be negative.` });
  } else if (!allowZero && amount === 0) {
    errors.push({ field, message: `${label} must be more than zero.` });
  }
}

function validateDemand(
  facts: Record<string, unknown>,
  errors: FieldProblem[],
): void {
  const evidence = Array.isArray(facts.evidence) ? facts.evidence : [];
  evidence.forEach((item, index) => {
    const row = item as Record<string, unknown>;
    if (typeof row.date === "string" && row.date && !isValidIsoDate(row.date)) {
      errors.push({
        field: `evidence.${index}.date`,
        message: "Evidence date is not a real calendar date.",
      });
    }
  });

  const attempts = Array.isArray(facts.priorAttempts) ? facts.priorAttempts : [];
  attempts.forEach((item, index) => {
    const row = item as Record<string, unknown>;
    if (typeof row.date === "string" && row.date && !isValidIsoDate(row.date)) {
      errors.push({
        field: `priorAttempts.${index}.date`,
        message: "Contact date is not a real calendar date.",
      });
    }
  });

  if (typeof facts.responseDays === "string" && facts.responseDays !== "") {
    if (!["7", "14", "30"].includes(facts.responseDays)) {
      errors.push({
        field: "responseDays",
        message: "Choose a 7, 14 or 30 day response window.",
      });
    }
  }
}

export function validateFacts(
  slug: LaunchCategorySlug,
  facts: CategoryFacts,
  today = new Date(),
): FactsValidation {
  const errors: FieldProblem[] = [];
  const warnings: FieldProblem[] = [];
  const raw = facts as unknown as Record<string, unknown>;

  const parsed = categoryFactsSchema.safeParse(facts);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path.join(".");
      if (!errors.some((problem) => problem.field === field)) {
        errors.push({ field, message: "This value is too long or has the wrong shape." });
      }
    }
  }

  if (slug === "security-deposit") {
    requiredProblem(errors, raw, "propertyAddress", "Property address");
    dateProblem(errors, raw, "leaseStart", "Lease start date", true, today);
    dateProblem(errors, raw, "leaseEnd", "Lease end date", false, today, true);
    dateProblem(errors, raw, "moveOutDate", "Move-out date", true, today);
    dateProblem(errors, raw, "keyReturnDate", "Key return date", false, today);
    dateProblem(errors, raw, "depositPaidDate", "Deposit payment date", false, today);
    dateProblem(errors, raw, "amountReturnedDate", "Deposit return date", false, today);
    dateProblem(
      errors,
      raw,
      "deductionsReceivedDate",
      "Itemized deduction date",
      false,
      today,
    );
    dateProblem(
      errors,
      raw,
      "forwardingAddressDate",
      "Forwarding address date",
      false,
      today,
    );
    amountProblem(errors, raw, "depositAmount", "Deposit amount", true);
    amountProblem(errors, raw, "amountReturned", "Amount returned");
    amountProblem(errors, raw, "amountRequested", "Amount requested");

    if (typeof raw.outcome !== "string" || raw.outcome === "") {
      errors.push({ field: "outcome", message: "Choose what you are asking for." });
    }

    if (typeof raw.leaseEnd === "string" && raw.leaseEnd && typeof raw.leaseStart === "string" && raw.leaseStart) {
      if (isBefore(raw.leaseEnd, raw.leaseStart)) {
        errors.push({
          field: "leaseEnd",
          message: "Lease end date cannot be before the lease start date.",
        });
      }
    }
    orderProblem(
      errors,
      typeof raw.leaseStart === "string" ? raw.leaseStart : "",
      "Lease start date",
      typeof raw.moveOutDate === "string" ? raw.moveOutDate : "",
      "Move-out date",
      "moveOutDate",
    );
    orderProblem(
      errors,
      typeof raw.moveOutDate === "string" ? raw.moveOutDate : "",
      "Move-out date",
      typeof raw.keyReturnDate === "string" ? raw.keyReturnDate : "",
      "Key return date",
      "keyReturnDate",
    );

    const deposit = parseAmount(String(raw.depositAmount ?? ""));
    const returned = parseAmount(String(raw.amountReturned ?? "")) ?? 0;
    const requested = parseAmount(String(raw.amountRequested ?? ""));
    if (deposit !== null && returned > deposit) {
      errors.push({
        field: "amountReturned",
        message: "The amount returned cannot be more than the deposit paid.",
      });
    }
    if (deposit !== null && requested !== null && requested + returned > deposit) {
      warnings.push({
        field: "amountRequested",
        message:
          "The requested amount plus what was already returned is more than the deposit paid. Check the figures.",
      });
    }
  }

  if (slug === "unpaid-invoice") {
    dateProblem(errors, raw, "invoiceDate", "Invoice date", true, today);
    dateProblem(errors, raw, "dueDate", "Payment due date", false, today);
    requiredProblem(errors, raw, "invoiceNumber", "Invoice number");
    requiredProblem(errors, raw, "workDescription", "Work or goods delivered");
    amountProblem(errors, raw, "originalAmount", "Invoice amount", true);
    amountProblem(errors, raw, "paymentsReceived", "Payments received");
    amountProblem(errors, raw, "credits", "Credits issued");
    amountProblem(errors, raw, "amountRequested", "Amount requested", true);

    orderProblem(
      errors,
      typeof raw.invoiceDate === "string" ? raw.invoiceDate : "",
      "Invoice date",
      typeof raw.dueDate === "string" ? raw.dueDate : "",
      "Payment due date",
      "dueDate",
    );

    const original = parseAmount(String(raw.originalAmount ?? ""));
    const paid = parseAmount(String(raw.paymentsReceived ?? "")) ?? 0;
    const credits = parseAmount(String(raw.credits ?? "")) ?? 0;
    const requested = parseAmount(String(raw.amountRequested ?? ""));
    if (original !== null && paid + credits > original) {
      errors.push({
        field: "paymentsReceived",
        message: "Payments and credits cannot be more than the invoice amount.",
      });
    }
    if (original !== null && requested !== null && requested > original - paid - credits + 0.005) {
      warnings.push({
        field: "amountRequested",
        message:
          "The amount requested is more than the unpaid balance shown by your figures.",
      });
    }
  }

  if (slug === "refund-demand") {
    dateProblem(errors, raw, "purchaseDate", "Purchase date", true, today);
    requiredProblem(errors, raw, "productDescription", "Product or service");
    requiredProblem(errors, raw, "issueDescription", "What happened");
    amountProblem(errors, raw, "amountPaid", "Amount paid", true);
    amountProblem(errors, raw, "amountRequested", "Amount requested");

    if (typeof raw.issueType !== "string" || raw.issueType === "") {
      errors.push({ field: "issueType", message: "Choose what went wrong." });
    }
    if (
      typeof raw.requestedRemedy !== "string" ||
      raw.requestedRemedy === ""
    ) {
      errors.push({ field: "requestedRemedy", message: "Choose a remedy." });
    }

    const paid = parseAmount(String(raw.amountPaid ?? ""));
    const requested = parseAmount(String(raw.amountRequested ?? ""));
    if (paid !== null && requested !== null && requested > paid) {
      warnings.push({
        field: "amountRequested",
        message: "The requested amount is more than the amount paid. Check the figure.",
      });
    }
  }

  if (slug === "contractor-dispute") {
    requiredProblem(errors, raw, "projectDescription", "Project");
    dateProblem(errors, raw, "contractDate", "Contract date", true, today);
    requiredProblem(errors, raw, "contractScope", "Agreed scope of work");
    requiredProblem(errors, raw, "completedWork", "Work completed");
    requiredProblem(errors, raw, "workIssues", "Work needing attention");
    amountProblem(errors, raw, "contractPrice", "Contract price", true);
    amountProblem(errors, raw, "amountPaid", "Amount paid", false, true);
    const refundAmountRequired = raw.requestedOutcome === "refund";
    amountProblem(
      errors,
      raw,
      "amountRequested",
      refundAmountRequired ? "Refund amount" : "Amount requested",
      refundAmountRequired,
    );

    if (
      typeof raw.correctionStatus !== "string" ||
      !["asked", "not-asked", "unsure"].includes(raw.correctionStatus)
    ) {
      errors.push({
        field: "correctionStatus",
        message: "Choose whether you asked the contractor to address the items.",
      });
    } else if (
      raw.correctionStatus === "asked" &&
      (typeof raw.correctionDetails !== "string" ||
        raw.correctionDetails.trim() === "")
    ) {
      errors.push({
        field: "correctionDetails",
        message: "Summarize your correction request and the response, if any.",
      });
    }

    dateProblem(
      errors,
      raw,
      "correctionRequestDate",
      "Correction request date",
      false,
      today,
    );
    if (
      typeof raw.contractDate === "string" &&
      isValidIsoDate(raw.contractDate) &&
      typeof raw.correctionRequestDate === "string" &&
      isValidIsoDate(raw.correctionRequestDate) &&
      isBefore(raw.correctionRequestDate, raw.contractDate)
    ) {
      errors.push({
        field: "correctionRequestDate",
        message: "Correction request date cannot be before the contract date.",
      });
    }

    if (
      typeof raw.includePropertyAddress !== "string" ||
      !["yes", "no"].includes(raw.includePropertyAddress)
    ) {
      errors.push({
        field: "includePropertyAddress",
        message: "Choose whether to include the property address.",
      });
    } else if (
      raw.includePropertyAddress === "yes" &&
      (typeof raw.propertyAddress !== "string" ||
        raw.propertyAddress.trim() === "")
    ) {
      errors.push({
        field: "propertyAddress",
        message: "Enter the property address or choose to leave it out.",
      });
    }

    if (
      typeof raw.requestedOutcome !== "string" ||
      ![
        "complete-work",
        "correct-work",
        "refund",
        "settlement",
        "other",
      ].includes(raw.requestedOutcome)
    ) {
      errors.push({
        field: "requestedOutcome",
        message: "Choose the outcome you are asking for.",
      });
    }
  }

  if (isNarrativeCategory(slug)) {
    validateNarrative(slug, raw, errors, today);
  }

  validateDemand(raw, errors);

  return { ok: errors.length === 0, errors, warnings };
}

/**
 * Outcome values that make the requested amount the disputed number, so the
 * writer must state it. Categories whose outcomes are non-monetary (a
 * cease-and-desist, a written confirmation) never require an amount.
 */
const amountRequiredOutcomes = categoryAmountOutcomes;

function selectProblem(
  errors: FieldProblem[],
  raw: Record<string, unknown>,
  field: FieldDef,
) {
  const value = raw[field.id];
  const options = (field.options ?? []).map((option) => option.value).filter(Boolean);
  if (typeof value !== "string" || !options.includes(value)) {
    errors.push({ field: field.id, message: `Choose an answer for ${field.label.toLowerCase()}.` });
  }
}

function validateNarrative(
  slug: NarrativeCategorySlug,
  raw: Record<string, unknown>,
  errors: FieldProblem[],
  today?: Date,
) {
  const outcomeField = categoryFields[slug].find((field) => field.kind === "select");
  const outcomeValue = outcomeField ? String(raw[outcomeField.id] ?? "") : "";

  for (const field of categoryFields[slug]) {
    if (field.kind === "select") continue;

    if (field.kind === "date") {
      dateProblem(errors, raw, field.id, field.label, field.required, today);
      continue;
    }

    if (field.kind === "currency") {
      amountProblem(
        errors,
        raw,
        field.id,
        field.label,
        field.required,
        // Repayments and claims may legitimately be zero.
        field.id === "paymentsReceived" || field.id === "amountClaimed",
      );
      continue;
    }

    if (field.required) {
      requiredProblem(errors, raw, field.id, field.label);
    }
  }

  if (outcomeField) selectProblem(errors, raw, outcomeField);

  const requiresAmount = (amountRequiredOutcomes[slug] ?? []).includes(outcomeValue);
  amountProblem(errors, raw, "amountRequested", "Amount requested", requiresAmount);

  // Date order checks, only between dates the writer actually supplied.
  const order: Record<
    NarrativeCategorySlug,
    Array<{ first: string; firstLabel: string; second: string; secondLabel: string }>
  > = {
    "personal-loan": [
      {
        first: "loanDate",
        firstLabel: "Loan date",
        second: "lastPaymentDate",
        secondLabel: "Date of the last repayment",
      },
    ],
    "insurance-claim": [
      {
        first: "lossDate",
        firstLabel: "Date of the loss",
        second: "claimFiledDate",
        secondLabel: "Date you filed the claim",
      },
    ],
    "unpaid-wages": [
      {
        first: "employmentStart",
        firstLabel: "Employment start date",
        second: "employmentEnd",
        secondLabel: "Employment end date",
      },
    ],
    "property-damage": [],
    "cease-and-desist": [],
    "landlord-tenant": [],
    "auto-accident": [],
    "breach-of-contract": [],
  };
  for (const check of order[slug]) {
    const firstValue = String(raw[check.first] ?? "");
    const secondValue = String(raw[check.second] ?? "");
    if (firstValue && secondValue) {
      orderProblem(
        errors,
        firstValue,
        check.firstLabel,
        secondValue,
        check.secondLabel,
        check.second,
      );
    }
  }
}

/** Cross-field warnings shown on the review stage (spec §6, stage 4). */
export function reviewWarnings(
  slug: LaunchCategorySlug,
  facts: CategoryFacts,
  today = new Date(),
): FieldProblem[] {
  const { warnings } = validateFacts(slug, facts, today);
  const extra: FieldProblem[] = [];
  const raw = facts as unknown as Record<string, unknown>;

  if (typeof raw.moveOutDate === "string" && raw.moveOutDate) {
    const depositPaid = raw.depositPaidDate;
    if (
      typeof depositPaid === "string" &&
      depositPaid &&
      isBefore(depositPaid, raw.moveOutDate) === false &&
      isValidIsoDate(depositPaid) &&
      isValidIsoDate(raw.moveOutDate)
    ) {
      extra.push({
        field: "depositPaidDate",
        message:
          "The deposit payment date is on or after the move-out date. Check the dates.",
      });
    }
  }

  const attempts = Array.isArray(raw.priorAttempts)
    ? (raw.priorAttempts as Array<{ date?: string }>)
    : [];
  const dates = attempts
    .map((attempt) => attempt.date ?? "")
    .filter((date) => isValidIsoDate(date))
    .sort();

  if (dates.length > 1) {
    // Same-day entries are fine; only contradictory ordering is surfaced.
    const reversed = dates.some(
      (date, index) => index > 0 && isOnOrBefore(date, dates[index - 1]),
    );
    if (reversed) {
      extra.push({
        field: "priorAttempts",
        message: "Prior contact dates are out of order. Check them.",
      });
    }
  }

  if (
    typeof raw.amountReturned === "string" &&
    raw.amountReturned &&
    !raw.amountReturnedDate
  ) {
    extra.push({
      field: "amountReturnedDate",
      message: "You entered a returned amount but no return date.",
    });
  }

  if (
    slug === "security-deposit" &&
    typeof raw.forwardingAddressDate === "string" &&
    raw.forwardingAddressDate &&
    typeof raw.moveOutDate === "string" &&
    raw.moveOutDate &&
    isBefore(raw.forwardingAddressDate, raw.moveOutDate)
  ) {
    extra.push({
      field: "forwardingAddressDate",
      message:
        "The forwarding address date is before the move-out date. Check the dates.",
    });
  }

  if (
    slug === "personal-loan" &&
    typeof raw.balanceOwed === "string" &&
    raw.balanceOwed.trim()
  ) {
    const loaned = parseAmount(String(raw.loanAmount ?? ""));
    const repaid = parseAmount(String(raw.paymentsReceived ?? "")) ?? 0;
    const balance = parseAmount(raw.balanceOwed);
    if (loaned !== null && balance !== null && balance > loaned - repaid + 0.005) {
      extra.push({
        field: "balanceOwed",
        message:
          "The balance owed is more than the loan amount minus the repayments you listed. Check the figures.",
      });
    }
  }

  return [...warnings, ...extra];
}

/**
 * Party and jurisdiction checks (spec §6 stage 2).
 *
 * No address-lookup provider is connected in this build. Format checks are the
 * documented fallback: they catch typos but never claim an address is valid.
 */
export function validateParties(
  data: LetterDraftData,
  jurisdictionCode: string | null,
): FactsValidation {
  const errors: FieldProblem[] = [];

  if (!jurisdictionCode) {
    errors.push({
      field: "jurisdictionCode",
      message: "Choose the state or district where the dispute arose.",
    });
  }

  const requiredParty: Array<[keyof LetterDraftData["sender"], string, string]> = [
    ["name", "sender.name", "Your name"],
    ["line1", "sender.line1", "Your street address"],
    ["city", "sender.city", "Your city"],
    ["state", "sender.state", "Your state"],
    ["postalCode", "sender.postalCode", "Your ZIP code"],
  ];
  for (const [key, field, label] of requiredParty) {
    if (!data.sender[key].trim()) {
      errors.push({ field, message: `${label} is required.` });
    }
  }

  const requiredRecipient: Array<
    [keyof LetterDraftData["recipient"], string, string, string]
  > = [
    ["name", "recipient.name", "Recipient name", "name"],
    ["line1", "recipient.line1", "Recipient street address", "street address"],
    ["city", "recipient.city", "Recipient city", "city"],
    ["state", "recipient.state", "Recipient state", "state"],
    ["postalCode", "recipient.postalCode", "Recipient ZIP code", "ZIP code"],
  ];
  for (const [key, field, label] of requiredRecipient) {
    if (!data.recipient[key].trim()) {
      errors.push({ field, message: `${label} is required.` });
    }
  }

  for (const [index, recipient] of data.additionalRecipients.entries()) {
    for (const [key, , , label] of requiredRecipient) {
      if (!recipient[key].trim()) {
        errors.push({
          field: `additionalRecipients.${index}.${key}`,
          message: `Recipient ${index + 2} ${label} is required.`,
        });
      }
    }
  }

  const addressedParties = [
    { path: "sender", party: data.sender },
    { path: "recipient", party: data.recipient },
    ...data.additionalRecipients.map((party, index) => ({
      path: `additionalRecipients.${index}`,
      party,
    })),
  ];
  for (const { path, party } of addressedParties) {
    const postal = party.postalCode.trim();
    if (postal && !/^\d{5}(-\d{4})?$/.test(postal)) {
      errors.push({
        field: `${path}.postalCode`,
        message: "Use a 5-digit ZIP code, or ZIP+4 like 62704-1234.",
      });
    }
    const email = party.email.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push({
        field: `${path}.email`,
        message: "This email address looks incomplete.",
      });
    }
  }

  if (data.additionalRecipients.length > MAX_RECIPIENTS - 1) {
    errors.push({
      field: "additionalRecipients",
      message: `A letter can have at most ${MAX_RECIPIENTS} recipients.`,
    });
  }

  return { ok: errors.length === 0, errors, warnings: [] };
}

export function balanceForInvoice(facts: InvoiceFacts): number {
  const original = parseAmount(facts.originalAmount) ?? 0;
  return Math.max(
    0,
    Math.round((original - sumAmounts(facts.paymentsReceived, facts.credits)) * 100) / 100,
  );
}
