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

export const categoryFields: Record<LaunchCategorySlug, FieldDef[]> = {
  "security-deposit": securityDepositFields,
  "unpaid-invoice": invoiceFields,
  "refund-demand": refundFields,
  "contractor-dispute": contractorFields,
};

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
