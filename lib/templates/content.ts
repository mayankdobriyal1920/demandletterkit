/**
 * Per-template content (spec §8, §40): an editable sample letter with obvious
 * placeholders, the required-information checklist, the "when this may not be
 * appropriate" notes, and the review record (author, reviewer, dates, version).
 *
 * Honesty rules:
 * - Sample letters are generic skeletons with [OBVIOUS PLACEHOLDERS] — no
 *   statutes, citations, or state-specific legal claims.
 * - The publication gate is fail-closed: a template renders its content only
 *   when every required field is present (isTemplatePublishable).
 */

export interface TemplateContent {
  slug: string;
  /** Editable sample letter with obvious [PLACEHOLDERS]. */
  sampleLetter: string;
  /** Everything the user should collect before writing. */
  requiredInfoChecklist: string[];
  /** Situations where this document may not be the right tool. */
  whenNotAppropriate: string[];
  author: string;
  reviewer: string;
  /** ISO date of the last content review. */
  lastReviewed: string;
  /** Template version identifier, stored with exports via TEMPLATE_VERSION. */
  version: string;
}

const AUTHOR = "LegalLetterHub editorial team";
const REVIEWER = "LegalLetterHub editorial review";
const LAST_REVIEWED = "2026-12-04";
const VERSION = "2026-12.1";

const securityDeposit: TemplateContent = {
  slug: "security-deposit",
  sampleLetter: `[Your full name]
[Your current address]
[City, State ZIP]
[Email · Phone]

[Date]

[Landlord or property manager full name]
[Company, if any]
[Landlord address]

Re: Security deposit refund — [Property address]

Dear [Landlord's name],

I moved out of [Property address] on [Move-out date]. On the same day I
provided my forwarding address in writing to [how you sent it — e.g. text
message / email].

I paid a security deposit of [$ amount] on [date you paid it]. I left the
unit in [condition — e.g. the same condition as the move-in inspection, as
the enclosed photographs show]. To date I have not received the deposit or
an itemized accounting of any deductions.

I ask that you [choose one: return the full deposit of $ amount / send me
an itemized written accounting of all deductions, with receipts] by
[Response date].

Enclosed: [list — e.g. lease, deposit receipt, move-out photographs dated
move-out date, forwarding-address message].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Lease start and end dates, plus the move-out date",
    "Deposit amount and the date you paid it",
    "The forwarding address you gave, and when",
    "Any itemized deductions your landlord sent",
    "Photos, inspection reports and messages",
    "What you want: full return, partial return, or a corrected accounting",
  ],
  whenNotAppropriate: [
    "If your lease or a local rule requires a specific statutory notice or form, use that document instead of a general letter.",
    "If the deposit was withheld for unpaid rent you agree is owed, a letter demanding the full amount may not fit — consider negotiating the specific amounts.",
    "If the property has changed ownership, confirm the correct recipient before sending.",
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  version: VERSION,
};

const unpaidInvoice: TemplateContent = {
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
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  version: VERSION,
};

const refundDemand: TemplateContent = {
  slug: "refund-demand",
  sampleLetter: `[Your full name]
[Your address]
[Email · Phone]

[Date]

[Merchant name]
[Merchant address or the address on your receipt]

Re: Refund request — [Product or service], order [Order number]

Dear [Merchant name],

I purchased [product or service] on [Purchase date] for $[Amount]
(order [Order number]). [One or two factual sentences: what went wrong and
when — e.g. "The item arrived on Delivery date with a cracked hinge, as the
enclosed photographs show."]

I contacted you on [First contact date]. [One or two factual sentences:
what you were told or offered — e.g. "Your support team offered a 15%
discount code instead of the refund your policy promises."]

[If applicable: Your own policy states "...quote the relevant policy
line...". I am asking you to honor it.]

I ask for [choose one: a full refund of $ amount / a replacement / a
repair] by [Response date].

Enclosed: [list — e.g. order confirmation, photographs, chat transcript].

I can be reached [by email at ... / by phone at ...]. If the matter is not
resolved by that date, I will consider other options, including a complaint
with [consumer protection office / my card issuer].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Merchant, order number, purchase date and amount",
    "What you bought and what went wrong",
    "The return or refund policy you were given",
    "Your prior contacts with the merchant",
    "The remedy you want: refund, replacement or repair",
    "Photos, receipts and delivery records",
  ],
  whenNotAppropriate: [
    "If you are inside the merchant's own return window and have not contacted them yet, a simple support request is faster than a demand letter.",
    "If the product is dangerous or mislabeled, a consumer complaint with the appropriate agency may be the more effective route.",
    "If the seller is an individual marketplace seller, confirm the platform's own dispute process first.",
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  version: VERSION,
};

const templateContents: TemplateContent[] = [securityDeposit, unpaidInvoice, refundDemand];

/** Every field the publication gate requires. */
const REQUIRED_KEYS: Array<keyof TemplateContent> = [
  "slug",
  "sampleLetter",
  "requiredInfoChecklist",
  "whenNotAppropriate",
  "author",
  "reviewer",
  "lastReviewed",
  "version",
];

/** Publication gate (fail-closed, spec §40). */
export function isTemplatePublishable(content: TemplateContent): boolean {
  for (const key of REQUIRED_KEYS) {
    const value = content[key];
    if (value === undefined || value === null || value === "") return false;
  }
  if (!Array.isArray(content.requiredInfoChecklist) || content.requiredInfoChecklist.length === 0) {
    return false;
  }
  if (!Array.isArray(content.whenNotAppropriate) || content.whenNotAppropriate.length === 0) {
    return false;
  }
  return true;
}

/** Fail-closed accessor: returns null when the template is not publishable. */
export function getTemplateContent(slug: string): TemplateContent | null {
  const content = templateContents.find((candidate) => candidate.slug === slug);
  if (!content) return null;
  return isTemplatePublishable(content) ? content : null;
}

export { LAST_REVIEWED as TEMPLATE_CONTENT_LAST_REVIEWED, VERSION as TEMPLATE_CONTENT_VERSION };