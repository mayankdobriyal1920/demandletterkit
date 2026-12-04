/**
 * Template content: unpaid-invoice
 */
import type { TemplateContent } from "./types";

export const unpaidInvoice: TemplateContent = {
  slug: "unpaid-invoice",
  sampleLetter: `[Your business name]
[Your address]
[Email · Phone]

[Date]

[Client name and title]
[Client company]
[Client address]

Re: Invoice [Invoice number] — [Brief project or goods description]

Dear [Client name],

Invoice [Invoice number], issued on [Issue date] with payment due on [Due
date], remains unpaid. The work was [delivered / completed] on [Delivery
date], as [the enclosed acceptance email / signed work order] confirms.

Invoice amount: $[Amount]
Payments received: $[Amount, if any]
Outstanding balance: $[Balance]

I sent reminders on [date] and [date]; they have not been answered. I ask
for payment of the outstanding balance of $[Balance] by [Response date].
If payment in full is not possible right now, tell me in writing before
that date and we can discuss a schedule.

Enclosed: [list — e.g. the invoice, delivery confirmation, prior
reminders].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your name and title]`,
  requiredInfoChecklist: [
    "Invoice number, issue date and due date",
    "Contract or purchase-order reference",
    "Amount invoiced, payments received and current balance",
    "Proof the work or goods were delivered",
    "Copies of reminders you already sent",
    "The payment date you are requesting",
  ],
  whenNotAppropriate: [
    "If the client has raised a genuine dispute about the quality of the work, address the dispute on its merits first — a demand on a disputed invoice often hardens positions.",
    "If your contract specifies its own escalation or dispute procedure, follow it before sending a general demand.",
    "If you have agreed to a payment plan in writing, a full-balance demand may contradict that agreement.",
  ],
  author: "LegalLetterHub editorial team",
  reviewer: "LegalLetterHub editorial review",
  lastReviewed: "2026-12-04",
  version: "2026-12.1",
};