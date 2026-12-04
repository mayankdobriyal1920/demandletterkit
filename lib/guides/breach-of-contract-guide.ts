import type { Guide } from "./types";

const AUTHOR = "LegalLetterHub editorial team";
const REVIEWER = "LegalLetterHub editorial review";
const LAST_REVIEWED = "2026-12-04";
const NEXT_REVIEW = "2027-06-04";

export const breachOfContractGuide: Guide = {
  slug: "breach-of-contract-letter-guide",
  title: "Raising a breach of contract in writing",
  question:
    "The other side hasn’t done what they agreed. How do I put the breach in writing?",
  shortAnswer:
    "A breach-of-contract letter describes the agreement, the specific obligation you say was not met, what happened with dates, and the cure you are asking for (performance, payment or another resolution) by a stated date. It does not decide whether a breach occurred.",
  whoFor:
    "Small businesses and individuals in a contract dispute who want the issue in writing.",
  steps: [
    "Describe the agreement: what it was for, when it was made and what each side agreed to do.",
    "Identify the specific obligation you say was not carried out.",
    "Describe what happened, with dates, and any earlier reminders you sent.",
    "State the amount owed or the specific action required.",
    "Ask for the cure you want — completion, correction, payment or another resolution — by a response date.",
    "Enclose copies (never originals) of the signed agreement and any delivery proof or reminders.",
  ],
  example: {
    intro: "Fictional example — a website design agreement.",
    body:
      "“On 5 November 2025 we entered into a written agreement for website design services. You were required to deliver the website by 20 January 2026. The website was delivered on that date; the first instalment was paid on 5 November 2025, but the second instalment of $1,500.00 remains unpaid despite reminders on 27 January and 10 February 2026. I ask that you pay $1,500.00 by 10 March.”",
  },
  limits: [
    "This letter states your position; it does not decide whether a breach occurred or what damages are recoverable.",
    "If the contract has its own dispute-resolution procedure (mediation or arbitration), follow that first.",
    "Some contracts limit damages or require notice in a specific form — review your contract before sending.",
  ],
  sources: [
    {
      label: "USA.gov — consumer issues",
      url: "https://www.usa.gov/consumer",
    },
    {
      label: "USA.gov — find your state consumer protection office",
      url: "https://www.usa.gov/state-consumer",
    },
  ],
  related: [
    { href: "/guides/organizing-evidence", label: "How to organize evidence" },
    { href: "/templates/breach-of-contract", label: "Breach of contract template" },
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  nextReview: NEXT_REVIEW,
  status: "published",
};
