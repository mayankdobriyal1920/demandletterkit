/**
 * Template content: refund-demand
 */
import type { TemplateContent } from "./types";

export const refundDemand: TemplateContent = {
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
  author: "LegalLetterHub editorial team",
  reviewer: "LegalLetterHub editorial review",
  lastReviewed: "2026-12-04",
  version: "2026-12.1",
};