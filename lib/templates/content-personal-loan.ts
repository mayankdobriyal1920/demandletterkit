/**
 * Template content: personal-loan
 */
import type { TemplateContent } from "./types";

export const personalLoan: TemplateContent = {
  slug: "personal-loan",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Borrower name]
[Borrower address]

Re: Loan repayment request — $[Amount] loaned on [Date loaned]

Dear [Borrower name],

On [Date loaned], I loaned you $[Amount] under the following terms: [describe terms — e.g. "repayable in full by [date]" or "repayable in [number] monthly installments of $[amount] starting [date]"].

As of today, $[Amount owed] remains unpaid. [If applicable: "You last paid $[amount] on [date]."]

I ask for repayment of $[Amount owed] by [Response date].

If you are experiencing financial difficulty and cannot pay in full, please contact me by [Date] to discuss a written repayment plan.

Enclosed: [list — e.g. loan agreement, text messages about the loan, proof of transfer].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Date loaned and amount",
    "Repayment terms (due date, installment schedule, interest if any)",
    "Amount paid and amount still owed",
    "Prior repayment attempts or communications",
    "Evidence of the loan (text messages, emails, bank transfers, written agreement)",
  ],
  whenNotAppropriate: [
    "Personal loans between friends or family can strain relationships — consider whether a demand letter is the right first step.",
    "If the borrower is experiencing genuine financial hardship, a repayment plan may work better than a demand.",
    "If there is no written agreement, proving the loan existed may be difficult — gather any evidence you have before sending.",
  ],
  author: "LegalLetterHub editorial team",
  reviewer: "LegalLetterHub editorial review",
  lastReviewed: "2026-12-04",
  version: "2026-12.1",
};