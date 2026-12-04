import type { Guide } from "./types";

const AUTHOR = "LegalLetterHub editorial team";
const REVIEWER = "LegalLetterHub editorial review";
const LAST_REVIEWED = "2026-12-04";
const NEXT_REVIEW = "2027-06-04";

export const insuranceClaimGuide: Guide = {
  slug: "insurance-claim-letter-guide",
  title: "Following up an insurance claim in writing",
  question:
    "My insurance claim hasn’t been decided or paid. How do I ask the insurer for a response in writing?",
  shortAnswer:
    "An insurance-claim letter states the policy and claim numbers, the date and location of the loss, what happened, when you filed the claim and the insurer’s response so far, and asks for payment or a written explanation by a stated date. It does not decide coverage.",
  whoFor:
    "Policyholders whose claim was delayed, denied or underpaid and who want the request in writing.",
  steps: [
    "Record the date, time and location of the loss and what was damaged.",
    "State your policy number, claim number and the date you filed the claim.",
    "Describe the insurer’s response so far — any decision, delay or explanation.",
    "State the amount you are claiming, from your own estimates.",
    "Ask for payment or a written explanation of the delay or denial by a response date.",
    "Enclose copies (never originals) of photos, repair estimates and any claim correspondence.",
  ],
  example: {
    intro: "Fictional example — water damage from a burst pipe.",
    body:
      "“On 9 January 2026 a pipe burst under my kitchen sink at 74 Maple Court, Springfield, IL, damaging the flooring and cabinets. I filed claim CLM-88213 under policy HO-4471902 on 12 January 2026. An adjuster inspected on 22 January 2026, but I have not received a coverage decision or any payment. I ask that you pay $5,400.00 for the damages, or provide a written explanation of the delay, by 10 February.”",
  },
  limits: [
    "Insurance claims are governed by your specific policy terms — read your policy before sending.",
    "This letter states your position; it does not decide coverage or the amount payable.",
    "Some claims must be filed within strict deadlines — check your policy immediately.",
  ],
  sources: [
    {
      label: "USA.gov — insurance information",
      url: "https://www.usa.gov/insurance",
    },
    {
      label: "USA.gov — find your state insurance regulator",
      url: "https://www.usa.gov/state-consumer",
    },
  ],
  related: [
    { href: "/guides/organizing-evidence", label: "How to organize evidence" },
    { href: "/templates/insurance-claim", label: "Insurance claim template" },
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  nextReview: NEXT_REVIEW,
  status: "published",
};
