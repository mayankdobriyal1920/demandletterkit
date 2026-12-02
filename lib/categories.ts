import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  Building2,
  Car,
  FileSignature,
  Hammer,
  Hand,
  HandCoins,
  House,
  ReceiptText,
  RotateCcw,
  ShieldAlert,
  Umbrella,
} from "lucide-react";

/**
 * The twelve demand-letter categories (spec §5).
 *
 * `availability` is honest by design: only categories with a complete tailored
 * flow may be advertised as supported (§28 product acceptance criteria).
 */
export type CategoryAvailability = "available" | "in-development";

export type Category = {
  slug: string;
  name: string;
  shortName: string;
  summary: string;
  whoMayFindItUseful: string;
  availability: CategoryAvailability;
  icon: LucideIcon;
};

export const categories: Category[] = [
  {
    slug: "security-deposit",
    name: "Security deposit demand",
    shortName: "Security deposit",
    summary:
      "Ask for a withheld deposit back, or for the itemized accounting your landlord may owe you.",
    whoMayFindItUseful: "Renters whose deposit was withheld or under-refunded.",
    availability: "available",
    icon: House,
  },
  {
    slug: "unpaid-invoice",
    name: "Unpaid invoice demand",
    shortName: "Unpaid invoice",
    summary:
      "Request payment for delivered work or goods, with the invoice history laid out clearly.",
    whoMayFindItUseful: "Freelancers, contractors and small businesses with overdue invoices.",
    availability: "available",
    icon: ReceiptText,
  },
  {
    slug: "refund-demand",
    name: "Refund demand",
    shortName: "Refund",
    summary:
      "Explain a purchase problem and request a refund, replacement or repair in writing.",
    whoMayFindItUseful: "Consumers whose refund or replacement request was refused or ignored.",
    availability: "available",
    icon: RotateCcw,
  },
  {
    slug: "contractor-dispute",
    name: "Contractor dispute",
    shortName: "Contractor",
    summary:
      "Document incomplete or defective work, payments made, and the correction you want.",
    whoMayFindItUseful: "Homeowners and property owners in a dispute over contracted work.",
    availability: "in-development",
    icon: Hammer,
  },
  {
    slug: "unpaid-wages",
    name: "Unpaid wages",
    shortName: "Unpaid wages",
    summary:
      "Organize pay periods, hours and records, then request the pay you say is missing.",
    whoMayFindItUseful: "Workers with missing wages, final pay or overtime concerns.",
    availability: "in-development",
    icon: Briefcase,
  },
  {
    slug: "property-damage",
    name: "Property damage",
    shortName: "Property damage",
    summary:
      "Present the incident, the damage, your estimates and the reimbursement you are requesting.",
    whoMayFindItUseful: "Anyone seeking compensation for damage to their property.",
    availability: "in-development",
    icon: ShieldAlert,
  },
  {
    slug: "cease-and-desist",
    name: "Cease and desist",
    shortName: "Cease and desist",
    summary:
      "Ask someone to stop specific conduct, with dates and factual examples attached.",
    whoMayFindItUseful: "People dealing with repeated unwanted conduct or contact.",
    availability: "in-development",
    icon: Hand,
  },
  {
    slug: "personal-loan",
    name: "Personal debt or loan demand",
    shortName: "Personal loan",
    summary:
      "Document a loan, the repayments received, the balance and your requested arrangement.",
    whoMayFindItUseful: "Individuals owed money under a personal loan agreement.",
    availability: "in-development",
    icon: HandCoins,
  },
  {
    slug: "landlord-tenant",
    name: "Landlord-to-tenant demand",
    shortName: "Lease issue",
    summary:
      "Put a lease issue in writing — with a prominent warning about state notice requirements.",
    whoMayFindItUseful: "Landlords and property owners addressing a lease problem.",
    availability: "in-development",
    icon: Building2,
  },
  {
    slug: "auto-accident",
    name: "Auto accident demand",
    shortName: "Auto accident",
    summary:
      "Lay out the collision, the vehicle damage and your documented out-of-pocket costs.",
    whoMayFindItUseful: "Drivers pursuing property-damage costs after a collision.",
    availability: "in-development",
    icon: Car,
  },
  {
    slug: "breach-of-contract",
    name: "Breach of contract",
    shortName: "Breach of contract",
    summary:
      "Summarize the agreement, what you did, what went wrong, and the cure you are requesting.",
    whoMayFindItUseful: "Small businesses and individuals in a contract dispute.",
    availability: "in-development",
    icon: FileSignature,
  },
  {
    slug: "insurance-claim",
    name: "Insurance claim dispute",
    shortName: "Insurance claim",
    summary:
      "Organize the policy, claim, insurer's decision and the review you are asking for.",
    whoMayFindItUseful: "Policyholders whose claim was delayed, denied or underpaid.",
    availability: "in-development",
    icon: Umbrella,
  },
];

export const availableCategories = categories.filter(
  (category) => category.availability === "available",
);

export function getCategory(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}
