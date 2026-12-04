import type {
  ContractorFacts,
  InvoiceFacts,
  LaunchCategorySlug,
  LetterDraftData,
  RefundFacts,
  SecurityDepositFacts,
} from "@/lib/letter/types";

export const fixedToday = new Date("2026-03-10T12:00:00.000Z");

export const sampleSender = {
  name: "Avery Chen",
  entity: "",
  line1: "18 Willow Lane",
  line2: "",
  city: "Springfield",
  state: "IL",
  postalCode: "62704",
  email: "avery@example.com",
  phone: "555-0100",
};

export const sampleRecipient = {
  name: "Jordan Patel",
  entity: "Patel Property Management",
  line1: "900 Market Street",
  line2: "Suite 210",
  city: "Springfield",
  state: "IL",
  postalCode: "62701",
  email: "",
  phone: "",
};

export function sampleSecurityDepositFacts(): SecurityDepositFacts {
  return {
    amountRequested: "1600.00",
    requestedAction: "Confirm in writing that no further deductions are claimed.",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [
      {
        id: "attempt-1",
        date: "2026-03-06",
        method: "Email",
        summary: "Asked for the remaining balance and a copy of the deductions",
      },
    ],
    evidence: [
      { id: "ev-1", label: "Move-in inspection photos", date: "2025-03-30", notes: "" },
      { id: "ev-2", label: "Move-out inspection report", date: "2026-02-28", notes: "" },
    ],
    additionalDetails: "",
    propertyAddress: "42 Elm Street, Unit 3, Springfield, IL 62704",
    leaseStart: "2025-04-01",
    leaseEnd: "2026-02-28",
    moveOutDate: "2026-02-28",
    keyReturnDate: "2026-03-01",
    depositAmount: "1800.00",
    depositPaidDate: "2025-04-01",
    amountReturned: "200.00",
    amountReturnedDate: "2026-03-05",
    deductionsReceivedDate: "2026-03-05",
    forwardingAddressDate: "2026-02-27",
    forwardingMethod: "email",
    outcome: "partial-return",
  };
}

export function sampleInvoiceFacts(): InvoiceFacts {
  return {
    amountRequested: "1900.00",
    requestedAction: "Confirm the payment date in writing.",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [
      {
        id: "attempt-1",
        date: "2026-02-20",
        method: "Email",
        summary: "Sent a reminder with a copy of the invoice",
      },
    ],
    evidence: [
      { id: "ev-1", label: "Signed statement of work", date: "2026-01-05", notes: "" },
      { id: "ev-2", label: "Invoice INV-1042", date: "2026-01-15", notes: "" },
    ],
    additionalDetails: "",
    invoiceNumber: "INV-1042",
    invoiceDate: "2026-01-15",
    dueDate: "2026-02-14",
    contractReference: "SOW-2026-03",
    originalAmount: "2400.00",
    paymentsReceived: "400.00",
    credits: "100.00",
    workDescription: "Delivered the complete brand identity package described in the statement of work.",
    paymentMethod: "Bank transfer",
    businessRelationship: "Freelance design work under a written agreement",
  };
}

export function sampleRefundFacts(): RefundFacts {
  return {
    amountRequested: "549.99",
    requestedAction: "Confirm the refund date in writing.",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [
      {
        id: "attempt-1",
        date: "2026-02-10",
        method: "Support chat",
        summary: "Reported the fault and asked for a refund",
      },
    ],
    evidence: [
      { id: "ev-1", label: "Order confirmation ORD-5512", date: "2026-01-05", notes: "" },
      { id: "ev-2", label: "Photos of the fault", date: "2026-02-09", notes: "" },
    ],
    additionalDetails: "",
    productDescription: "Adjustable standing desk",
    purchaseDate: "2026-01-05",
    orderNumber: "ORD-5512",
    amountPaid: "549.99",
    issueType: "defective",
    issueDescription: "The motor stopped raising the desk after three weeks of normal use.",
    policySummary: "The product page described a 30-day return window for faulty items.",
    requestedRemedy: "refund",
    paymentMethod: "The original payment card",
  };
}

export function sampleContractorFacts(): ContractorFacts {
  return {
    amountRequested: "",
    requestedAction: "Please send a proposed schedule for addressing these items.",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [
      {
        id: "attempt-1",
        date: "2026-02-20",
        method: "Email",
        summary: "Asked for the remaining items to be addressed and requested a schedule",
      },
    ],
    evidence: [
      { id: "ev-1", label: "Signed project agreement", date: "2026-01-10", notes: "" },
      { id: "ev-2", label: "Photos of the work area", date: "2026-02-18", notes: "" },
    ],
    additionalDetails: "",
    projectDescription: "Bathroom renovation",
    contractDate: "2026-01-10",
    contractScope: "Replace the vanity and install tile in the shower.",
    contractPrice: "8500.00",
    milestones: "Work was scheduled to begin in January.",
    amountPaid: "4250.00",
    paymentHistory: "$2,500 paid January 12 and $1,750 paid January 28.",
    completedWork: "The old vanity was removed and some tile was installed.",
    workIssues: "The new vanity is not installed and several tile edges appear uneven.",
    correctionStatus: "asked",
    correctionRequestDate: "2026-02-20",
    correctionDetails: "I asked for the remaining work to be addressed and requested a schedule.",
    propertyAddress: "42 Elm Street, Unit 3, Springfield, IL 62704",
    includePropertyAddress: "no",
    contractorLicenseDetails: "",
    requestedOutcome: "correct-work",
  };
}

export function sampleFacts(slug: LaunchCategorySlug) {
  if (slug === "security-deposit") return sampleSecurityDepositFacts();
  if (slug === "unpaid-invoice") return sampleInvoiceFacts();
  if (slug === "refund-demand") return sampleRefundFacts();
  return sampleContractorFacts();
}

export function sampleData(slug: LaunchCategorySlug): LetterDraftData {
  return {
    cityCounty: "",
    sender: { ...sampleSender },
    recipient: { ...sampleRecipient },
    facts: sampleFacts(slug),
    tone: "professional",
    bodyOverride: null,
    templateVersion: null,
    legalSourceVersion: null,
  };
}

export function sampleSlugs(): LaunchCategorySlug[] {
  return [
    "security-deposit",
    "unpaid-invoice",
    "refund-demand",
    "contractor-dispute",
  ];
}
