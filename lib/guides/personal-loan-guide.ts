import type { Guide } from "./types";

const AUTHOR = "LegalLetterHub editorial team";
const REVIEWER = "LegalLetterHub editorial review";
const LAST_REVIEWED = "2026-12-04";
const NEXT_REVIEW = "2027-06-04";

export const personalLoanGuide: Guide = {
  slug: "personal-loan-letter-guide",
  title: "Asking for repayment of a personal loan in writing",
  question:
    "I lent money to someone and it hasn’t been repaid. How do I ask for it back in writing?",
  shortAnswer:
    "A personal-loan letter records the loan date, amount and terms, what has been repaid and the balance still owed, and asks for repayment by a stated date or a written repayment plan. It does not calculate interest or enforce the loan.",
  whoFor:
    "Individuals owed money under a personal loan agreement who want the request in writing.",
  steps: [
    "State the date the loan was made, the amount and the terms you agreed (due date, instalments or interest).",
    "List what has been repaid and the balance you say remains owed, from your own records.",
    "Note any earlier repayment requests and the response, if any.",
    "Ask for repayment of the balance by a response date, or propose a written repayment plan if full payment is not possible.",
    "Enclose copies (never originals) of any loan agreement, messages or transfer records.",
    "Consider whether a demand letter is the right first step when the borrower is a friend or family member.",
  ],
  example: {
    intro: "Fictional example — a personal loan between acquaintances.",
    body:
      "“On 15 September 2025 I loaned you $2,000.00, to be repaid in full by 1 March 2026. You have repaid $400.00, most recently on 10 November 2025, which leaves $1,600.00 outstanding by my records. I ask that you repay the outstanding $1,600.00 by 20 December, or contact me by 10 December to discuss a written repayment plan.”",
  },
  limits: [
    "This letter does not calculate interest or enforce the loan; the balance comes from your own records.",
    "If there is no written agreement, proving the loan existed may be difficult — gather any evidence you have first.",
    "Personal loans between friends or family can strain relationships — consider whether a demand letter is the right first step.",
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
    { href: "/templates/personal-loan", label: "Personal loan template" },
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  nextReview: NEXT_REVIEW,
  status: "published",
};
