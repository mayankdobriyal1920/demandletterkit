import type {
  AutoAccidentFacts,
  BreachOfContractFacts,
  CeaseAndDesistFacts,
  ContractorFacts,
  InsuranceClaimFacts,
  InvoiceFacts,
  LandlordTenantFacts,
  LaunchCategorySlug,
  LetterDraftData,
  PersonalLoanFacts,
  PropertyDamageFacts,
  RefundFacts,
  SecurityDepositFacts,
  WagesFacts,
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

export function sampleWagesFacts(): WagesFacts {
  return {
    amountRequested: "1774.50",
    requestedAction: "Confirm the wage calculation in writing and the date the payment will be made.",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [
      {
        id: "attempt-1",
        date: "2026-03-02",
        method: "Email",
        summary: "Asked payroll for the unpaid hours on the final two pay periods",
      },
    ],
    evidence: [
      { id: "ev-1", label: "Pay stubs through February 2026", date: "2026-03-01", notes: "" },
      { id: "ev-2", label: "Time-clock records", date: "2026-02-28", notes: "" },
    ],
    additionalDetails: "",
    employerName: "Brightline Logistics",
    workLocation: "Springfield, IL",
    jobTitle: "Warehouse associate",
    employmentStart: "2024-06-03",
    employmentEnd: "2026-02-27",
    payRecords:
      "Pay periods ran the 1st to the 15th and the 16th to month end. My rate was $19.50 per hour. My records show 82 regular hours and 6 overtime hours across the final two pay periods.",
    unpaidBreakdown:
      "82 regular hours at $19.50 is $1,599.00, and 6 overtime hours at $29.25 is $175.50, which totals $1,774.50 in unpaid wages.",
    wageOutcome: "payment",
  };
}

export function samplePropertyDamageFacts(): PropertyDamageFacts {
  return {
    amountRequested: "3180.00",
    requestedAction: "Confirm the payment date in writing.",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [
      {
        id: "attempt-1",
        date: "2026-02-04",
        method: "Email",
        summary: "Sent the repair estimate and asked how the damage would be resolved",
      },
    ],
    evidence: [
      { id: "ev-1", label: "Photos of the damaged wall", date: "2026-01-25", notes: "" },
      { id: "ev-2", label: "Written repair estimate", date: "2026-01-30", notes: "" },
    ],
    additionalDetails: "",
    incidentDate: "2026-01-24",
    incidentTime: "Around 4:30 pm",
    incidentLocation: "415 Walnut Street, Springfield, IL",
    incidentDescription:
      "Water from a downspout on the adjacent property ran onto my side of the shared fence line during a storm and pooled against my garage wall.",
    damageDescription:
      "The garage wall framing is saturated and the drywall is stained and soft along the bottom two feet.",
    repairEstimates:
      "A written estimate from a local contractor totals $3,180.00 for framing and drywall repair.",
    policeReportNumber: "",
    damageOutcome: "payment",
  };
}

export function sampleCeaseAndDesistFacts(): CeaseAndDesistFacts {
  return {
    amountRequested: "",
    requestedAction: "Remove the photograph and confirm in writing that it will not be used again.",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: true,
    priorAttempts: [],
    evidence: [
      { id: "ev-1", label: "Dated screenshots of the photograph on the website", date: "2026-02-20", notes: "" },
      { id: "ev-2", label: "The original image file with its creation date", date: "2025-08-11", notes: "" },
    ],
    additionalDetails: "",
    activityDescription: "using my photograph on your website",
    activityHistory:
      "The photograph has appeared on your website since at least January 12, 2026, and it was still posted when I checked again on February 20, 2026.",
    harmBasis:
      "I took the photograph, and I did not give permission for it to be copied or used.",
    removalLocation: "your website",
    desistOutcome: "stop-and-remove",
  };
}

export function samplePersonalLoanFacts(): PersonalLoanFacts {
  return {
    amountRequested: "1600.00",
    requestedAction: "Confirm the repayment date in writing.",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [
      {
        id: "attempt-1",
        date: "2026-03-01",
        method: "Text message",
        summary: "Asked about the missed repayment date and the remaining balance",
      },
    ],
    evidence: [
      { id: "ev-1", label: "Bank transfer record for the loan", date: "2025-09-15", notes: "" },
      { id: "ev-2", label: "Text messages agreeing the repayment date", date: "2025-09-16", notes: "" },
    ],
    additionalDetails: "",
    loanDate: "2025-09-15",
    loanAmount: "2000.00",
    loanTerms: "We agreed the loan would be repaid in full by March 1, 2026.",
    paymentsReceived: "400.00",
    lastPaymentDate: "2025-11-10",
    balanceOwed: "1600.00",
    loanOutcome: "full-payment",
  };
}

export function sampleLandlordTenantFacts(): LandlordTenantFacts {
  return {
    amountRequested: "",
    requestedAction: "Schedule and complete the heating repair, and confirm the date in writing.",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [
      {
        id: "attempt-1",
        date: "2026-02-03",
        method: "Email",
        summary: "Asked the property manager to schedule a heating repair",
      },
    ],
    evidence: [
      { id: "ev-1", label: "Photos of the thermostat readings", date: "2026-02-18", notes: "" },
      { id: "ev-2", label: "Email to the property manager", date: "2026-02-03", notes: "" },
    ],
    additionalDetails: "",
    propertyAddress: "128 Ridgeway Avenue, Springfield, IL",
    unitNumber: "2B",
    tenancyDescription: "I have rented unit 2B under a written lease since January 2025.",
    issueDescription:
      "The heating system has not heated the unit since February 2, 2026, despite my written request on February 3, 2026.",
    issueImpact:
      "Indoor temperatures have stayed in the low 60s, and the unit has been uncomfortable to live in.",
    priorRequests:
      "I emailed the property manager on February 3, 2026 and followed up on February 17, 2026. No repair has been scheduled.",
    leaseClause: "The lease states the landlord will keep the heating system in working order.",
    tenantOutcome: "repair",
  };
}

export function sampleAutoAccidentFacts(): AutoAccidentFacts {
  return {
    amountRequested: "2460.00",
    requestedAction: "Confirm the payment date in writing.",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [
      {
        id: "attempt-1",
        date: "2026-02-24",
        method: "Email",
        summary: "Sent the repair estimate and the police report number",
      },
    ],
    evidence: [
      { id: "ev-1", label: "Photos of the vehicle damage", date: "2026-02-07", notes: "" },
      { id: "ev-2", label: "Written repair estimate", date: "2026-02-12", notes: "" },
    ],
    additionalDetails: "",
    accidentDate: "2026-02-07",
    accidentTime: "8:15 am",
    accidentLocation: "the intersection of 5th Street and Washington Street, Springfield, IL",
    accidentDescription:
      "Your vehicle struck the rear of my vehicle while I was stopped at the intersection waiting for the light to change.",
    vehicleDamage:
      "The rear bumper and tailgate are damaged, and the trunk no longer closes flush.",
    otherVehiclePlate: "IL ABC-1234",
    policeReportNumber: "SPD-2026-0214",
    faultBasis:
      "The police report states my vehicle was stopped when the collision occurred, and the officer noted damage consistent with a rear-end collision.",
    accidentOutcome: "payment",
  };
}

export function sampleBreachOfContractFacts(): BreachOfContractFacts {
  return {
    amountRequested: "1500.00",
    requestedAction: "Confirm the payment date in writing.",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [
      {
        id: "attempt-1",
        date: "2026-02-10",
        method: "Email",
        summary: "Sent a second reminder for the final installment",
      },
    ],
    evidence: [
      { id: "ev-1", label: "Signed design agreement", date: "2025-11-05", notes: "" },
      { id: "ev-2", label: "Delivery confirmation email", date: "2026-01-20", notes: "" },
    ],
    additionalDetails: "",
    contractName: "Website design services",
    contractDate: "2025-11-05",
    contractDescription:
      "I agreed to design and launch a five-page website, and the client agreed to pay $3,000.00 in two installments.",
    breachedObligation:
      "The second installment of $1,500.00 was due on delivery and has not been paid.",
    breachDetails:
      "The website was delivered on January 20, 2026. The first installment was paid on November 5, 2025; the second has not been paid despite reminders on January 27 and February 10, 2026.",
    priorReminders: "I sent reminders by email on January 27, 2026 and February 10, 2026.",
    contractOutcome: "payment",
  };
}

export function sampleInsuranceClaimFacts(): InsuranceClaimFacts {
  return {
    amountRequested: "5400.00",
    requestedAction: "Confirm the payment date and the claim reference in writing.",
    responseDays: "14",
    responseMethod: "email",
    noPriorContact: false,
    priorAttempts: [
      {
        id: "attempt-1",
        date: "2026-02-05",
        method: "Phone",
        summary: "Called the claims line and asked for a status update",
      },
    ],
    evidence: [
      { id: "ev-1", label: "Photos of the water damage", date: "2026-01-09", notes: "" },
      { id: "ev-2", label: "Plumber's invoice for the burst pipe", date: "2026-01-10", notes: "" },
    ],
    additionalDetails: "",
    policyNumber: "HO-4471902",
    claimNumber: "CLM-88213",
    lossDate: "2026-01-09",
    lossLocation: "my home at 74 Maple Court, Springfield, IL",
    lossDescription:
      "A pipe burst under the kitchen sink, and water damaged the flooring and the cabinets below it.",
    claimFiledDate: "2026-01-12",
    insurerResponse:
      "An adjuster inspected on January 22, 2026. I have not received a coverage decision or any payment.",
    amountClaimed: "5400.00",
    claimOutcome: "payment",
  };
}

export function sampleFacts(slug: LaunchCategorySlug) {
  if (slug === "security-deposit") return sampleSecurityDepositFacts();
  if (slug === "unpaid-invoice") return sampleInvoiceFacts();
  if (slug === "refund-demand") return sampleRefundFacts();
  if (slug === "contractor-dispute") return sampleContractorFacts();
  if (slug === "unpaid-wages") return sampleWagesFacts();
  if (slug === "property-damage") return samplePropertyDamageFacts();
  if (slug === "cease-and-desist") return sampleCeaseAndDesistFacts();
  if (slug === "personal-loan") return samplePersonalLoanFacts();
  if (slug === "landlord-tenant") return sampleLandlordTenantFacts();
  if (slug === "auto-accident") return sampleAutoAccidentFacts();
  if (slug === "breach-of-contract") return sampleBreachOfContractFacts();
  return sampleInsuranceClaimFacts();
}

export function sampleData(slug: LaunchCategorySlug): LetterDraftData {
  return {
    cityCounty: "",
    sender: { ...sampleSender },
    recipient: { ...sampleRecipient },
    additionalRecipients: [],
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
    "unpaid-wages",
    "property-damage",
    "cease-and-desist",
    "personal-loan",
    "landlord-tenant",
    "auto-accident",
    "breach-of-contract",
    "insurance-claim",
  ];
}
