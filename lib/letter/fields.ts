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

export const categoryFields: Record<LaunchCategorySlug, FieldDef[]> = {
  "security-deposit": securityDepositFields,
  "unpaid-invoice": invoiceFields,
  "refund-demand": refundFields,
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
