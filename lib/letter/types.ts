/**
 * Types for the twelve launch categories (spec §5.1–§5.4).
 *
 * Every user-supplied value is stored as the string they typed. The composer
 * never rewrites a fact; it only places verified inputs into fixed sentences.
 */

export const launchCategorySlugs = [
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
] as const;

export type LaunchCategorySlug = (typeof launchCategorySlugs)[number];

export type Tone = "neutral" | "professional" | "firm";

export const MAX_RECIPIENTS = 5;

export type Party = {
  name: string;
  entity: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  email: string;
  phone: string;
};

export type EvidenceItem = {
  id: string;
  label: string;
  date: string;
  notes: string;
};

export type PriorAttempt = {
  id: string;
  date: string;
  method: string;
  summary: string;
};

export type DemandFacts = {
  amountRequested: string;
  requestedAction: string;
  responseDays: string;
  responseMethod: string;
  noPriorContact: boolean;
  priorAttempts: PriorAttempt[];
  evidence: EvidenceItem[];
  additionalDetails: string;
};

export type SecurityDepositOutcome =
  | ""
  | "full-return"
  | "partial-return"
  | "accounting"
  | "corrected-accounting";

export type SecurityDepositFacts = DemandFacts & {
  propertyAddress: string;
  leaseStart: string;
  leaseEnd: string;
  moveOutDate: string;
  keyReturnDate: string;
  depositAmount: string;
  depositPaidDate: string;
  amountReturned: string;
  amountReturnedDate: string;
  deductionsReceivedDate: string;
  forwardingAddressDate: string;
  forwardingMethod: string;
  /** One of the `SecurityDepositOutcome` values, stored as the chosen string. */
  outcome: string;
};

export type InvoiceFacts = DemandFacts & {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  contractReference: string;
  originalAmount: string;
  paymentsReceived: string;
  credits: string;
  workDescription: string;
  paymentMethod: string;
  businessRelationship: string;
};

export type RefundIssue =
  | ""
  | "not-delivered"
  | "defective"
  | "cancelled"
  | "not-as-described"
  | "other";

export type RefundRemedy =
  | ""
  | "refund"
  | "replacement"
  | "repair"
  | "other";

export type RefundFacts = DemandFacts & {
  productDescription: string;
  purchaseDate: string;
  orderNumber: string;
  amountPaid: string;
  /** One of the `RefundIssue` values, stored as the chosen string. */
  issueType: string;
  issueDescription: string;
  policySummary: string;
  /** One of the `RefundRemedy` values, stored as the chosen string. */
  requestedRemedy: string;
  paymentMethod: string;
};

export type ContractorFacts = DemandFacts & {
  projectDescription: string;
  contractDate: string;
  contractScope: string;
  contractPrice: string;
  milestones: string;
  amountPaid: string;
  paymentHistory: string;
  completedWork: string;
  workIssues: string;
  correctionStatus: string;
  correctionRequestDate: string;
  correctionDetails: string;
  propertyAddress: string;
  includePropertyAddress: string;
  contractorLicenseDetails: string;
  requestedOutcome: string;
};

export type WagesFacts = DemandFacts & {
  employerName: string;
  workLocation: string;
  jobTitle: string;
  employmentStart: string;
  employmentEnd: string;
  /** Pay periods, hours worked, rate and amounts paid, as the writer records them. */
  payRecords: string;
  /** What the writer says remains unpaid, itemized from their own records. */
  unpaidBreakdown: string;
  wageOutcome: string;
};

export type PropertyDamageFacts = DemandFacts & {
  incidentDate: string;
  incidentTime: string;
  incidentLocation: string;
  incidentDescription: string;
  damageDescription: string;
  repairEstimates: string;
  policeReportNumber: string;
  damageOutcome: string;
};

export type CeaseAndDesistFacts = DemandFacts & {
  activityDescription: string;
  activityHistory: string;
  /** Why the writer says the activity concerns them, in their own words. */
  harmBasis: string;
  removalLocation: string;
  desistOutcome: string;
};

export type PersonalLoanFacts = DemandFacts & {
  loanDate: string;
  loanAmount: string;
  loanTerms: string;
  paymentsReceived: string;
  lastPaymentDate: string;
  balanceOwed: string;
  loanOutcome: string;
};

export type LandlordTenantFacts = DemandFacts & {
  propertyAddress: string;
  unitNumber: string;
  tenancyDescription: string;
  issueDescription: string;
  issueImpact: string;
  priorRequests: string;
  leaseClause: string;
  tenantOutcome: string;
};

export type AutoAccidentFacts = DemandFacts & {
  accidentDate: string;
  accidentTime: string;
  accidentLocation: string;
  accidentDescription: string;
  vehicleDamage: string;
  otherVehiclePlate: string;
  policeReportNumber: string;
  /** The writer's factual basis for saying the other driver was responsible. */
  faultBasis: string;
  accidentOutcome: string;
};

export type BreachOfContractFacts = DemandFacts & {
  contractName: string;
  contractDate: string;
  contractDescription: string;
  breachedObligation: string;
  breachDetails: string;
  priorReminders: string;
  contractOutcome: string;
};

export type InsuranceClaimFacts = DemandFacts & {
  policyNumber: string;
  claimNumber: string;
  lossDate: string;
  lossLocation: string;
  lossDescription: string;
  claimFiledDate: string;
  insurerResponse: string;
  amountClaimed: string;
  claimOutcome: string;
};

export type CategoryFacts =
  | SecurityDepositFacts
  | InvoiceFacts
  | RefundFacts
  | ContractorFacts
  | WagesFacts
  | PropertyDamageFacts
  | CeaseAndDesistFacts
  | PersonalLoanFacts
  | LandlordTenantFacts
  | AutoAccidentFacts
  | BreachOfContractFacts
  | InsuranceClaimFacts;

export type LetterDraftData = {
  cityCounty: string;
  sender: Party;
  recipient: Party;
  additionalRecipients: Party[];
  facts: CategoryFacts | null;
  tone: Tone;
  /** Edited body text, kept alongside the structured facts. */
  bodyOverride: string | null;
  /** Provenance recorded when a letter is composed (spec §2.7). */
  templateVersion: string | null;
  legalSourceVersion: string | null;
};

export function emptyParty(): Party {
  return {
    name: "",
    entity: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    email: "",
    phone: "",
  };
}

export function emptyEvidence(): EvidenceItem {
  return { id: newId(), label: "", date: "", notes: "" };
}

export function emptyPriorAttempt(): PriorAttempt {
  return { id: newId(), date: "", method: "", summary: "" };
}

export function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `row-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
