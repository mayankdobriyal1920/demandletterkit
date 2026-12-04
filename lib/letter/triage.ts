import type { LaunchCategorySlug } from "@/lib/letter/types";

/**
 * Non-legal triage questions (spec §6 stage 1).
 *
 * These route by the user's situation. They are not legal tests and do not
 * decide whether a letter is appropriate.
 */
export type TriageQuestion = {
  id: string;
  label: string;
  message: string;
  tone: "info" | "warning";
  route?: LaunchCategorySlug;
  href?: string;
  hrefLabel?: string;
};

export const triageQuestions: TriageQuestion[] = [
  {
    id: "court",
    label: "A court date, eviction or official form",
    tone: "warning",
    message:
      "A demand letter is not a substitute for a court response or an official form. If a court date or eviction notice is active, use the court's self-help resources or contact a lawyer promptly.",
    href: "/guides",
    hrefLabel: "Read the guidance",
  },
  {
    id: "injury",
    label: "An injury or an insurance deadline",
    tone: "warning",
    message:
      "Injury and insurance matters can carry strict deadlines. Consider speaking with a qualified attorney or your state insurance regulator before sending a letter.",
    href: "/guides",
    hrefLabel: "Read the guidance",
  },
  {
    id: "wages",
    label: "Unpaid wages or a final paycheck",
    tone: "warning",
    message:
      "The unpaid-wages letter is still being built. Official wage-claim information is available from your state labor office and the U.S. Department of Labor.",
    href: "https://www.dol.gov/agencies/whd",
    hrefLabel: "U.S. Department of Labor",
  },
  {
    id: "contractor",
    label: "A problem with contracted repair or construction work",
    tone: "info",
    route: "contractor-dispute",
    message:
      "The contractor-dispute flow helps organize your agreement, payments, work concerns, and requested resolution. It does not determine whether work is legally defective.",
  },
  {
    id: "deposit",
    label: "A withheld security deposit",
    tone: "info",
    route: "security-deposit",
    message:
      "The security-deposit letter fits asking for a deposit back or for an itemized accounting.",
  },
  {
    id: "invoice",
    label: "An unpaid invoice from work you delivered",
    tone: "info",
    route: "unpaid-invoice",
    message:
      "The unpaid-invoice letter fits a business or client that has not paid for delivered work or goods.",
  },
  {
    id: "refund",
    label: "A refund for something you paid for",
    tone: "info",
    route: "refund-demand",
    message:
      "The refund letter fits asking a business to refund, replace or repair something you paid for.",
  },
];

export const locationWarning =
  "Free and low-cost help may be available through your state's legal aid office or bar association. LegalLetterHub is not a law firm and cannot advise you on your situation.";
