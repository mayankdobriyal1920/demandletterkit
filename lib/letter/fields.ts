import {
  launchCategorySlugs,
  type LaunchCategorySlug,
  type Tone,
} from "@/lib/letter/types";

/** Shared response windows. These are the writer's chosen windows, not legal deadlines. */
export const responseDayOptions = [
  { value: "7", label: "7 days" },
  { value: "14", label: "14 days" },
  { value: "30", label: "30 days" },
] as const;

export const responseMethodOptions = [
  { value: "email", label: "Email" },
  { value: "post", label: "Post" },
  { value: "either", label: "Email or post" },
] as const;

export const toneOptions: ReadonlyArray<{
  value: Tone;
  label: string;
  description: string;
}> = [
  {
    value: "neutral",
    label: "Neutral",
    description: "Plain, matter-of-fact wording.",
  },
  {
    value: "professional",
    label: "Professional",
    description: "Measured business wording. The default.",
  },
  {
    value: "firm",
    label: "Firm",
    description: "Direct and clear, without threats.",
  },
];

export type FieldKind =
  | "text"
  | "textarea"
  | "date"
  | "currency"
  | "select";

export type FieldDef = {
  /** Key on the category facts object. */
  id: string;
  label: string;
  kind: FieldKind;
  section: string;
  required?: boolean;
  help?: string;
  placeholder?: string;
  autoComplete?: string;
  /** False when the value is kept in the draft but never printed in the letter. */
  inLetter?: boolean;
  options?: ReadonlyArray<{ value: string; label: string }>;
};

const securityDepositFields: FieldDef[] = [
  {
    id: "propertyAddress",
    label: "Rental property address",
    kind: "text",
    section: "The tenancy",
    required: true,
    placeholder: "123 Main St, Apt 4, Springfield, IL 62704",
  },
  { id: "leaseStart", label: "Lease start date", kind: "date", section: "The tenancy", required: true },
  { id: "leaseEnd", label: "Lease end date", kind: "date", section: "The tenancy" },
  { id: "moveOutDate", label: "Move-out date", kind: "date", section: "The tenancy", required: true },
  { id: "keyReturnDate", label: "Keys returned on", kind: "date", section: "The tenancy" },
  {
    id: "depositAmount",
    label: "Deposit paid",
    kind: "currency",
    section: "The deposit",
    required: true,
  },
  { id: "depositPaidDate", label: "Deposit paid on", kind: "date", section: "The deposit" },
  {
    id: "amountReturned",
    label: "Amount already returned",
    kind: "currency",
    section: "The deposit",
    help: "Leave blank if nothing has been returned.",
  },
  {
    id: "amountReturnedDate",
    label: "Returned on",
    kind: "date",
    section: "The deposit",
  },
  {
    id: "deductionsReceivedDate",
    label: "Itemized deductions received on",
    kind: "date",
    section: "The deposit",
  },
  {
    id: "outcome",
    label: "What are you asking for?",
    kind: "select",
    section: "The deposit",
    required: true,
    options: [
      { value: "", label: "Choose an outcome" },
      { value: "full-return", label: "Return the full deposit" },
      { value: "partial-return", label: "Return the remaining balance" },
      { value: "accounting", label: "An itemized written accounting" },
      { value: "corrected-accounting", label: "A corrected itemized accounting" },
    ],
  },
  {
    id: "forwardingAddressDate",
    label: "Forwarding address given on",
    kind: "date",
    section: "The deposit",
  },
  {
    id: "forwardingMethod",
    label: "How the forwarding address was given",
    kind: "select",
    section: "The deposit",
    options: [
      { value: "", label: "Not sure / not given" },
      { value: "email", label: "Email" },
      { value: "post", label: "Post" },
      { value: "in-person", label: "In person" },
      { value: "portal", label: "Landlord portal" },
    ],
  },
];

const invoiceFields: FieldDef[] = [
  {
    id: "businessRelationship",
    label: "Your relationship with the client",
    kind: "text",
    section: "The invoice",
    placeholder: "Freelance design work under a written agreement",
  },
  { id: "invoiceNumber", label: "Invoice number", kind: "text", section: "The invoice", required: true },
  { id: "invoiceDate", label: "Invoice date", kind: "date", section: "The invoice", required: true },
  { id: "dueDate", label: "Payment due date", kind: "date", section: "The invoice" },
  {
    id: "contractReference",
    label: "Contract or purchase-order reference",
    kind: "text",
    section: "The invoice",
    placeholder: "Optional",
  },
  {
    id: "originalAmount",
    label: "Invoice amount",
    kind: "currency",
    section: "Amounts",
    required: true,
  },
  {
    id: "paymentsReceived",
    label: "Payments received",
    kind: "currency",
    section: "Amounts",
    help: "Leave blank if nothing has been paid.",
  },
  {
    id: "credits",
    label: "Credits issued",
    kind: "currency",
    section: "Amounts",
    help: "Leave blank if no credit was agreed.",
  },
  {
    id: "workDescription",
    label: "Work or goods delivered",
    kind: "textarea",
    section: "Work or goods",
    required: true,
    placeholder: "What you delivered, when, and for whom.",
  },
  {
    id: "paymentMethod",
    label: "How you would like to be paid",
    kind: "text",
    section: "Payment",
    placeholder: "Bank transfer, check, or the original payment method",
    inLetter: false,
  },
];

const refundFields: FieldDef[] = [
  {
    id: "productDescription",
    label: "Product or service",
    kind: "text",
    section: "The purchase",
    required: true,
    placeholder: "What you bought",
  },
  { id: "purchaseDate", label: "Purchase date", kind: "date", section: "The purchase", required: true },
  { id: "orderNumber", label: "Order or receipt number", kind: "text", section: "The purchase" },
  {
    id: "amountPaid",
    label: "Amount paid",
    kind: "currency",
    section: "The purchase",
    required: true,
  },
  {
    id: "issueType",
    label: "What went wrong?",
    kind: "select",
    section: "The problem",
    required: true,
    inLetter: false,
    help: "Used to check your answers. The letter prints your description below.",
    options: [
      { value: "", label: "Choose an issue" },
      { value: "not-delivered", label: "Never delivered" },
      { value: "defective", label: "Defective or damaged" },
      { value: "cancelled", label: "Order cancelled" },
      { value: "not-as-described", label: "Not as described" },
      { value: "other", label: "Something else" },
    ],
  },
  {
    id: "issueDescription",
    label: "What happened",
    kind: "textarea",
    section: "The problem",
    required: true,
    placeholder: "Keep to what you observed and when.",
  },
  {
    id: "policySummary",
    label: "Return or refund policy you were shown",
    kind: "textarea",
    section: "The refund",
    help: "Describe or quote the policy. Do not guess what it says.",
  },
  {
    id: "requestedRemedy",
    label: "What remedy are you asking for?",
    kind: "select",
    section: "The refund",
    required: true,
    options: [
      { value: "", label: "Choose a remedy" },
      { value: "refund", label: "A refund" },
      { value: "replacement", label: "A replacement" },
      { value: "repair", label: "A repair" },
      { value: "other", label: "Something else" },
    ],
  },
  {
    id: "paymentMethod",
    label: "How the refund should be sent",
    kind: "text",
    section: "The refund",
    placeholder: "Original payment method, check, or transfer",
    inLetter: false,
  },
];

const contractorFields: FieldDef[] = [
  {
    id: "projectDescription",
    label: "Project",
    kind: "text",
    section: "The agreement",
    required: true,
    placeholder: "Kitchen renovation, fence installation, or other project",
  },
  {
    id: "contractDate",
    label: "Contract date",
    kind: "date",
    section: "The agreement",
    required: true,
  },
  {
    id: "contractScope",
    label: "Agreed scope of work",
    kind: "textarea",
    section: "The agreement",
    required: true,
    placeholder: "Describe the work the agreement says would be done.",
  },
  {
    id: "contractPrice",
    label: "Agreed contract price",
    kind: "currency",
    section: "The agreement",
    required: true,
    help: "Enter the amount shown in your agreement. Do not estimate.",
  },
  {
    id: "milestones",
    label: "Milestones or schedule",
    kind: "textarea",
    section: "The agreement",
    placeholder: "List any dates or milestones stated in your agreement.",
  },
  {
    id: "contractorLicenseDetails",
    label: "Contractor license details, if known",
    kind: "text",
    section: "The agreement",
    placeholder: "Leave blank if unknown.",
    help: "Use details from a record only. Any information you enter is included as supplied and is not verified.",
  },
  {
    id: "propertyAddress",
    label: "Project property address",
    kind: "text",
    section: "The project",
    inLetter: false,
    placeholder: "Optional",
    help: "This stays in your local draft and is omitted unless you choose to include it below.",
  },
  {
    id: "includePropertyAddress",
    label: "Include the property address in the letter?",
    kind: "select",
    section: "The project",
    inLetter: false,
    options: [
      { value: "no", label: "No — leave it out" },
      { value: "yes", label: "Yes — include it" },
    ],
  },
  {
    id: "amountPaid",
    label: "Amount paid so far",
    kind: "currency",
    section: "Work and payments",
    help: "Enter 0 if you have made no payments; leave blank if you are unsure.",
  },
  {
    id: "paymentHistory",
    label: "Payment dates and details",
    kind: "textarea",
    section: "Work and payments",
    placeholder: "List the payment dates and amounts shown in your records.",
  },
  {
    id: "completedWork",
    label: "Work completed",
    kind: "textarea",
    section: "Work and payments",
    required: true,
    placeholder: "Describe what is complete, or enter “None.”",
  },
  {
    id: "workIssues",
    label: "Work that remains incomplete or needs correction",
    kind: "textarea",
    section: "Work and payments",
    required: true,
    placeholder: "Describe the specific items and what you observed.",
    help: "Describe what you observed; the tool does not determine whether work is legally defective.",
  },
  {
    id: "correctionStatus",
    label: "Have you asked the contractor to address these items?",
    kind: "select",
    section: "Earlier correction requests",
    required: true,
    inLetter: false,
    options: [
      { value: "", label: "Choose an answer" },
      { value: "asked", label: "Yes, I asked" },
      { value: "not-asked", label: "No, I have not asked" },
      { value: "unsure", label: "Not sure / not applicable" },
    ],
  },
  {
    id: "correctionRequestDate",
    label: "Date you asked for correction",
    kind: "date",
    section: "Earlier correction requests",
  },
  {
    id: "correctionDetails",
    label: "What you asked for and the response",
    kind: "textarea",
    section: "Earlier correction requests",
    placeholder: "Summarize your request and the contractor’s response, if any.",
  },
  {
    id: "requestedOutcome",
    label: "What outcome are you asking for?",
    kind: "select",
    section: "Requested outcome",
    required: true,
    options: [
      { value: "", label: "Choose an outcome" },
      { value: "complete-work", label: "Complete the remaining work" },
      { value: "correct-work", label: "Address the listed items" },
      { value: "refund", label: "Discuss a refund for specific work" },
      { value: "settlement", label: "Discuss a written settlement" },
      { value: "other", label: "Other resolution" },
    ],
  },
];

const wagesFields: FieldDef[] = [
  {
    id: "employerName",
    label: "Employer or company name",
    kind: "text",
    section: "The work",
    required: true,
  },
  {
    id: "workLocation",
    label: "Work location",
    kind: "text",
    section: "The work",
    placeholder: "City and state, or the worksite",
  },
  {
    id: "jobTitle",
    label: "Your job title",
    kind: "text",
    section: "The work",
    required: true,
  },
  {
    id: "employmentStart",
    label: "Employment start date",
    kind: "date",
    section: "The work",
    required: true,
  },
  { id: "employmentEnd", label: "Employment end date", kind: "date", section: "The work" },
  {
    id: "payRecords",
    label: "Pay periods, hours and rates",
    kind: "textarea",
    section: "Hours and pay",
    required: true,
    placeholder:
      "List each pay period, the hours you worked, your rate, and the amount you were paid.",
  },
  {
    id: "unpaidBreakdown",
    label: "What remains unpaid",
    kind: "textarea",
    section: "Hours and pay",
    required: true,
    placeholder:
      "Total the hours or amounts you say are still owed, from your own records.",
    help: "Total your own records. The tool does not calculate wages or overtime.",
  },
  {
    id: "wageOutcome",
    label: "What are you asking for?",
    kind: "select",
    section: "Requested outcome",
    required: true,
    options: [
      { value: "", label: "Choose an outcome" },
      { value: "payment", label: "Payment of the unpaid amount" },
      { value: "records", label: "A written breakdown of hours and pay" },
      { value: "other", label: "Another correction" },
    ],
  },
];

const propertyDamageFields: FieldDef[] = [
  { id: "incidentDate", label: "Date of the incident", kind: "date", section: "The incident", required: true },
  { id: "incidentTime", label: "Time of the incident", kind: "text", section: "The incident" },
  {
    id: "incidentLocation",
    label: "Where it happened",
    kind: "text",
    section: "The incident",
    required: true,
  },
  {
    id: "incidentDescription",
    label: "What happened",
    kind: "textarea",
    section: "The incident",
    required: true,
    placeholder: "Describe the events as you observed them, with dates.",
  },
  {
    id: "damageDescription",
    label: "What was damaged",
    kind: "textarea",
    section: "The damage",
    required: true,
    placeholder: "List each item and describe the damage.",
  },
  {
    id: "repairEstimates",
    label: "Repair estimates or quotes",
    kind: "textarea",
    section: "The damage",
    placeholder: "Summarize the estimates you have, with the amounts shown.",
  },
  {
    id: "policeReportNumber",
    label: "Police report number",
    kind: "text",
    section: "The damage",
  },
  {
    id: "damageOutcome",
    label: "What are you asking for?",
    kind: "select",
    section: "Requested outcome",
    required: true,
    options: [
      { value: "", label: "Choose an outcome" },
      { value: "payment", label: "Payment for the damage" },
      { value: "repair", label: "Repair arranged with you" },
      { value: "other", label: "Another outcome" },
    ],
  },
];

const ceaseAndDesistFields: FieldDef[] = [
  {
    id: "activityDescription",
    label: "The activity you want stopped",
    kind: "text",
    section: "The activity",
    required: true,
    placeholder: "Describe the conduct in a few words",
  },
  {
    id: "activityHistory",
    label: "What has happened, with dates",
    kind: "textarea",
    section: "The activity",
    required: true,
    placeholder: "Give the dates and factual examples you can document.",
  },
  {
    id: "harmBasis",
    label: "Why it concerns you",
    kind: "textarea",
    section: "The activity",
    required: true,
    placeholder: "Describe the impact in your own words.",
    help: "The letter states your position. It does not decide whether the conduct is unlawful.",
  },
  {
    id: "removalLocation",
    label: "Where the material appears",
    kind: "text",
    section: "Requested outcome",
    placeholder: "Website, platform or account, if applicable",
  },
  {
    id: "desistOutcome",
    label: "What are you asking for?",
    kind: "select",
    section: "Requested outcome",
    required: true,
    options: [
      { value: "", label: "Choose an outcome" },
      { value: "stop", label: "Stop the activity" },
      { value: "stop-and-remove", label: "Stop it and remove the material" },
      { value: "other", label: "Something else" },
    ],
  },
];

const personalLoanFields: FieldDef[] = [
  { id: "loanDate", label: "Date the loan was made", kind: "date", section: "The loan", required: true },
  {
    id: "loanAmount",
    label: "Amount loaned",
    kind: "currency",
    section: "The loan",
    required: true,
  },
  {
    id: "loanTerms",
    label: "Repayment terms agreed",
    kind: "textarea",
    section: "The loan",
    required: true,
    placeholder:
      "Quote the terms you agreed — due date, installments, or interest, if any.",
  },
  {
    id: "paymentsReceived",
    label: "Repayments received",
    kind: "currency",
    section: "The balance",
    help: "Leave blank if nothing has been repaid.",
  },
  { id: "lastPaymentDate", label: "Date of the last repayment", kind: "date", section: "The balance" },
  {
    id: "balanceOwed",
    label: "Balance still owed",
    kind: "currency",
    section: "The balance",
    required: true,
  },
  {
    id: "loanOutcome",
    label: "What are you asking for?",
    kind: "select",
    section: "Requested outcome",
    required: true,
    options: [
      { value: "", label: "Choose an outcome" },
      { value: "full-payment", label: "Repayment of the balance" },
      { value: "plan", label: "A written repayment plan" },
      { value: "other", label: "Another arrangement" },
    ],
  },
];

const landlordTenantFields: FieldDef[] = [
  {
    id: "propertyAddress",
    label: "Rental property address",
    kind: "text",
    section: "The tenancy",
    required: true,
  },
  { id: "unitNumber", label: "Unit number", kind: "text", section: "The tenancy" },
  {
    id: "tenancyDescription",
    label: "Your tenancy",
    kind: "textarea",
    section: "The tenancy",
    required: true,
    placeholder: "For example: renting unit 2B since January 2025.",
  },
  {
    id: "issueDescription",
    label: "The issue, with dates",
    kind: "textarea",
    section: "The issue",
    required: true,
    placeholder: "Describe the problem and when it started.",
  },
  {
    id: "issueImpact",
    label: "How it has affected you",
    kind: "textarea",
    section: "The issue",
  },
  {
    id: "priorRequests",
    label: "Earlier requests you made",
    kind: "textarea",
    section: "The issue",
    placeholder: "List the dates you contacted the landlord and any response.",
  },
  {
    id: "leaseClause",
    label: "Lease clause, if any",
    kind: "textarea",
    section: "The issue",
    help: "Quote or summarize the clause. Do not guess what the lease says.",
  },
  {
    id: "tenantOutcome",
    label: "What are you asking for?",
    kind: "select",
    section: "Requested outcome",
    required: true,
    options: [
      { value: "", label: "Choose an outcome" },
      { value: "repair", label: "Repair or correct the issue" },
      { value: "confirmation", label: "Written confirmation of what will be done" },
      { value: "other", label: "Another step" },
    ],
  },
];

const autoAccidentFields: FieldDef[] = [
  { id: "accidentDate", label: "Date of the accident", kind: "date", section: "The collision", required: true },
  { id: "accidentTime", label: "Time of the accident", kind: "text", section: "The collision" },
  {
    id: "accidentLocation",
    label: "Where it happened",
    kind: "text",
    section: "The collision",
    required: true,
  },
  {
    id: "accidentDescription",
    label: "What happened",
    kind: "textarea",
    section: "The collision",
    required: true,
    placeholder: "Describe the collision as you observed it.",
  },
  {
    id: "vehicleDamage",
    label: "Damage to your vehicle or property",
    kind: "textarea",
    section: "The damage",
    required: true,
    placeholder: "Describe the damage and include injury only if you choose to.",
  },
  {
    id: "otherVehiclePlate",
    label: "The other vehicle's plate",
    kind: "text",
    section: "The damage",
  },
  {
    id: "policeReportNumber",
    label: "Police report number",
    kind: "text",
    section: "The damage",
  },
  {
    id: "faultBasis",
    label: "Why you believe the other driver was responsible",
    kind: "textarea",
    section: "The damage",
    required: true,
    placeholder: "Keep to what you observed or what a report states.",
    help: "The letter states your position. It does not decide fault.",
  },
  {
    id: "accidentOutcome",
    label: "What are you asking for?",
    kind: "select",
    section: "Requested outcome",
    required: true,
    options: [
      { value: "", label: "Choose an outcome" },
      { value: "payment", label: "Payment for the costs" },
      { value: "insurance", label: "Your insurer contacts me about the costs" },
      { value: "other", label: "Another step" },
    ],
  },
];

const breachOfContractFields: FieldDef[] = [
  {
    id: "contractName",
    label: "What the agreement was for",
    kind: "text",
    section: "The agreement",
    required: true,
    placeholder: "Website design services, equipment lease, supply of goods",
  },
  { id: "contractDate", label: "Date of the agreement", kind: "date", section: "The agreement", required: true },
  {
    id: "contractDescription",
    label: "What the agreement covers",
    kind: "textarea",
    section: "The agreement",
    required: true,
    placeholder: "Summarize what each side agreed to do.",
  },
  {
    id: "breachedObligation",
    label: "The obligation that was not met",
    kind: "textarea",
    section: "The breach",
    required: true,
    placeholder: "State the specific term you say was not carried out.",
  },
  {
    id: "breachDetails",
    label: "What happened, with dates",
    kind: "textarea",
    section: "The breach",
    required: true,
  },
  {
    id: "priorReminders",
    label: "Earlier reminders",
    kind: "textarea",
    section: "The breach",
    placeholder: "List the dates and how you followed up.",
  },
  {
    id: "contractOutcome",
    label: "What are you asking for?",
    kind: "select",
    section: "Requested outcome",
    required: true,
    options: [
      { value: "", label: "Choose an outcome" },
      { value: "performance", label: "The obligation carried out" },
      { value: "payment", label: "Payment of the amount owed" },
      { value: "other", label: "Another cure" },
    ],
  },
];

const insuranceClaimFields: FieldDef[] = [
  {
    id: "policyNumber",
    label: "Policy number",
    kind: "text",
    section: "The policy",
    required: true,
  },
  {
    id: "claimNumber",
    label: "Claim number",
    kind: "text",
    section: "The policy",
    required: true,
  },
  { id: "lossDate", label: "Date of the loss", kind: "date", section: "The loss", required: true },
  { id: "lossLocation", label: "Location of the loss", kind: "text", section: "The loss" },
  {
    id: "lossDescription",
    label: "What happened",
    kind: "textarea",
    section: "The loss",
    required: true,
    placeholder: "Describe the loss and what was damaged.",
  },
  {
    id: "claimFiledDate",
    label: "Date you filed the claim",
    kind: "date",
    section: "The claim",
  },
  {
    id: "insurerResponse",
    label: "The insurer's response, if any",
    kind: "textarea",
    section: "The claim",
    placeholder: "Summarize any decision, delay or explanation you received.",
  },
  {
    id: "amountClaimed",
    label: "Amount claimed",
    kind: "currency",
    section: "The claim",
  },
  {
    id: "claimOutcome",
    label: "What are you asking for?",
    kind: "select",
    section: "Requested outcome",
    required: true,
    options: [
      { value: "", label: "Choose an outcome" },
      { value: "payment", label: "Payment of the claim" },
      { value: "explanation", label: "A written explanation of the delay or denial" },
      { value: "other", label: "Another response" },
    ],
  },
];

export const categoryFields: Record<LaunchCategorySlug, FieldDef[]> = {
  "security-deposit": securityDepositFields,
  "unpaid-invoice": invoiceFields,
  "refund-demand": refundFields,
  "contractor-dispute": contractorFields,
  "unpaid-wages": wagesFields,
  "property-damage": propertyDamageFields,
  "cease-and-desist": ceaseAndDesistFields,
  "personal-loan": personalLoanFields,
  "landlord-tenant": landlordTenantFields,
  "auto-accident": autoAccidentFields,
  "breach-of-contract": breachOfContractFields,
  "insurance-claim": insuranceClaimFields,
};

/**
 * The select field that records the writer's chosen outcome for a category.
 * The four original categories name theirs inline in compose; the narrative
 * categories added in 2026-12 all follow the same `xxxOutcome` convention.
 */
export const categoryOutcomeField: Record<LaunchCategorySlug, string | null> = {
  "security-deposit": "outcome",
  "unpaid-invoice": null,
  "refund-demand": "requestedRemedy",
  "contractor-dispute": "requestedOutcome",
  "unpaid-wages": "wageOutcome",
  "property-damage": "damageOutcome",
  "cease-and-desist": "desistOutcome",
  "personal-loan": "loanOutcome",
  "landlord-tenant": "tenantOutcome",
  "auto-accident": "accidentOutcome",
  "breach-of-contract": "contractOutcome",
  "insurance-claim": "claimOutcome",
};

/**
 * The currency field that anchors the "amount at issue" readiness factor,
 * alongside the shared `amountRequested`. Null for categories where the money
 * fact is the requested amount itself.
 */
export const categoryPrimaryAmountField: Record<LaunchCategorySlug, string | null> = {
  "security-deposit": "depositAmount",
  "unpaid-invoice": "originalAmount",
  "refund-demand": "amountPaid",
  "contractor-dispute": "contractPrice",
  "unpaid-wages": null,
  "property-damage": null,
  "cease-and-desist": null,
  "personal-loan": "balanceOwed",
  "landlord-tenant": null,
  "auto-accident": null,
  "breach-of-contract": null,
  "insurance-claim": "amountClaimed",
};

/**
 * Outcome values whose request is monetary, so the writer must state the
 * amount. A category with no money outcome anywhere (a cease-and-desist, a
 * written confirmation) never asks for an amount, and its readiness score
 * does not include the amounts factor.
 */
export const categoryAmountOutcomes: Partial<
  Record<LaunchCategorySlug, readonly string[]>
> = {
  "unpaid-wages": ["payment"],
  "property-damage": ["payment"],
  "personal-loan": ["full-payment", "plan"],
  "auto-accident": ["payment"],
  "breach-of-contract": ["payment"],
  "insurance-claim": ["payment"],
};

/** True when the category's flow can ask for a payment at all. */
export function categoryInvolvesAmount(slug: LaunchCategorySlug): boolean {
  return (
    categoryPrimaryAmountField[slug] !== null ||
    (categoryAmountOutcomes[slug]?.length ?? 0) > 0
  );
}

export function isLaunchCategory(slug: string | null): slug is LaunchCategorySlug {
  return (launchCategorySlugs as readonly string[]).includes(slug ?? "");
}

export function fieldSections(slug: LaunchCategorySlug) {
  const fields = categoryFields[slug];
  const seen: string[] = [];
  for (const field of fields) {
    if (!seen.includes(field.section)) seen.push(field.section);
  }
  return seen.map((section) => ({
    section,
    fields: fields.filter((field) => field.section === section),
  }));
}
