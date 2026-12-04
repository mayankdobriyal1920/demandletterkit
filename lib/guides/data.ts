/**
 * Launch guide library (spec §8) — 10 guides, each following the article
 * template in types.ts. Every guide is general information: no statutes,
 * no legal deadlines, no state-specific claims. The example is fictional.
 * Official sources only; review dates drive the scheduled re-review.
 */
import { isGuidePublishable, type Guide } from "./types";

const AUTHOR = "LegalLetterHub editorial team";
const REVIEWER = "LegalLetterHub editorial review";
const LAST_REVIEWED = "2026-12-04";
const NEXT_REVIEW = "2027-06-04";

const SOURCE_USAGOV = { label: "USA.gov — consumer issues", url: "https://www.usa.gov/consumer" };
const SOURCE_STATE_AG = {
  label: "USA.gov — find your state consumer protection office",
  url: "https://www.usa.gov/state-consumer",
};
const SOURCE_CFPB = { label: "Consumer Financial Protection Bureau — Ask CFPB", url: "https://www.consumerfinance.gov/ask-cfpb/" };
const SOURCE_FTC = { label: "Federal Trade Commission — consumer advice", url: "https://www.ftc.gov/consumer" };
const SOURCE_USPS = { label: "USPS — insurance and extra services", url: "https://www.usps.com/business/insurance-and-extra-services.htm" };

import { unpaidWagesGuide } from "./unpaid-wages-guide";
import { propertyDamageGuide } from "./property-damage-guide";
import { ceaseAndDesistGuide } from "./cease-and-desist-guide";
import { personalLoanGuide } from "./personal-loan-guide";
import { breachOfContractGuide } from "./breach-of-contract-guide";
import { autoAccidentGuide } from "./auto-accident-guide";
import { insuranceClaimGuide } from "./insurance-claim-guide";
import { landlordTenantGuide } from "./landlord-tenant-guide";

export const guides: Guide[] = [
  {
    slug: "what-is-a-demand-letter",
    title: "What a demand letter is (and what it is not)",
    question:
      "Someone owes me money or caused me a loss. People say I should send a “demand letter” — what exactly is it, and what can it actually do?",
    shortAnswer:
      "A demand letter is a plain written request that explains what happened, what you want, and by when — a serious, documented first step before any formal claim. It is not a court form and not legal advice.",
    whoFor:
      "Anyone considering asking for money, a repair, a deposit or a refund in writing — before spending money on formal action.",
    steps: [
      "Write down the timeline: what happened, on which dates, and what you have already tried.",
      "Decide the one clear outcome you want — a payment, a repair, a returned deposit or a written response.",
      "Set a reasonable, specific response date (see our guide on choosing a deadline) and say how you can be reached.",
      "Keep the tone factual. State what you want; skip threats and insults.",
      "Keep a copy of everything you send, and note the date and method of sending.",
    ],
    example: {
      intro:
        "Fictional example — a renter asks a former landlord for a deposit refund.",
      body:
        "“Re: Security deposit refund — 12 Elm Street. Dear Mr. Alvarez, I moved out on 15 November and gave you my forwarding address the same day. As of today I have not received the deposit or an itemized accounting. I ask for the full deposit of $1,200 or an itemized list of any claimed deductions by 15 December. I can be reached by email at sam@example.com.”",
    },
    limits: [
      "A demand letter is general information and document preparation — it is not legal advice and does not create an attorney relationship.",
      "Some situations require a specific statutory notice or form; a generic demand letter does not replace it.",
      "It does not force anyone to pay. If the recipient ignores it, you may need other options — this guide does not cover them.",
    ],
    sources: [SOURCE_USAGOV, SOURCE_STATE_AG],
    related: [
      { href: "/guides/what-to-include", label: "What to include in a demand letter" },
      { href: "/guides/choosing-a-response-deadline", label: "How to choose a response deadline" },
      { href: "/legal-letter-generator", label: "Open the generator" },
    ],
    author: AUTHOR,
    reviewer: REVIEWER,
    lastReviewed: LAST_REVIEWED,
    nextReview: NEXT_REVIEW,
    status: "published",
  },
  {
    slug: "what-to-include",
    title: "What to include in a demand letter",
    question:
      "I know who owes me and roughly what happened. What are the actual things a demand letter must contain so it is taken seriously?",
    shortAnswer:
      "Seven parts: the date, who you are, who you are writing to, a clear subject line, a short factual story with dates and amounts, one specific request with a response date, and how to reach you.",
    whoFor:
      "First-time letter writers who want a complete, well-organized letter without legalese.",
    steps: [
      "Identify everyone fully: your name and contact details, and the recipient's name and address you are sure of.",
      "Put one clear subject line at the top: “Re: Security deposit refund — 12 Elm Street” beats “Payment issue”.",
      "Tell the story in date order, with amounts exact and each claim tied to something you can prove.",
      "Separate facts from opinions. “The wall was painted blue” is a fact; “you ruined my apartment” is an argument.",
      "Make one specific request with a number and a date — not “compensation” but “a refund of $412 by 20 January”.",
      "List what you are enclosing (photos, receipts, invoices) so nothing is a surprise.",
      "Sign off with your full name and at least one reliable contact method.",
    ],
    example: {
      intro: "Fictional example — a freelancer chasing an unpaid invoice.",
      body:
        "“Re: Invoice 2041 — website redesign for Northside Café. Dear Ms. Chen, I delivered the finished website on 3 October and invoiced $1,800 the same day, due in 14 days. A reminder on 24 October went unanswered. I ask for payment of the full $1,200 balance by 10 December. Copies of the invoice and both reminders are enclosed.”",
    },
    limits: [
      "This guide covers structure and completeness — it does not tell you what the law requires in your situation.",
      "Include only claims you can support. Padding a letter with numbers you cannot prove weakens it.",
      "Every situation differs; if the amount is large or the relationship is complex, consider professional advice.",
    ],
    sources: [SOURCE_USAGOV, SOURCE_FTC],
    related: [
      { href: "/guides/organizing-evidence", label: "How to organize evidence" },
      { href: "/guides/tone-and-structure", label: "Tone and structure" },
    ],
    author: AUTHOR,
    reviewer: REVIEWER,
    lastReviewed: LAST_REVIEWED,
    nextReview: NEXT_REVIEW,
    status: "published",
  },
  {
    slug: "choosing-a-response-deadline",
    title: "How to choose a response deadline",
    question:
      "How long should I give someone to respond to my letter — a week? A month? What is reasonable, and why does the exact date matter?",
    shortAnswer:
      "Give a specific calendar date, not “as soon as possible”. For a straightforward payment or refund, 10–14 days is a common, reasonable window — long enough to act, short enough to keep momentum.",
    whoFor:
      "Letter writers deciding the response date the generator asks for.",
    steps: [
      "Pick a date 10–14 days out for simple money requests; 30 days when the recipient must investigate or order records.",
      "Avoid deadlines that land on weekends or holidays — the date should be a business day.",
      "State the date explicitly: “by 15 December”, never “ASAP”.",
      "Say what happens next in neutral terms — “If I do not hear from you by then, I will consider other options” — without naming legal threats you have not decided on.",
      "Note the deadline in your own calendar so your follow-up is prompt (see our after-you-send guide).",
    ],
    example: {
      intro:
        "Fictional example — the same request with a weak and a strong deadline.",
      body:
        "Weak: “Please get back to me soon about the deposit.” Strong: “I ask to receive the deposit or an itemized accounting by Monday, 15 December. If I do not hear from you by then, I will consider other options to resolve this.”",
    },
    limits: [
      "This guide covers choosing a reasonable courtesy window. It does not tell you statutory or contractual notice periods, which can be different.",
      "A shorter deadline does not create legal urgency, and an aggressive one often slows responses down.",
    ],
    sources: [SOURCE_USAGOV, SOURCE_CFPB],
    related: [
      { href: "/guides/after-you-send", label: "After you send: the follow-up" },
      { href: "/legal-letter-generator", label: "Open the generator" },
    ],
    author: AUTHOR,
    reviewer: REVIEWER,
    lastReviewed: LAST_REVIEWED,
    nextReview: NEXT_REVIEW,
    status: "published",
  },
  {
    slug: "organizing-evidence",
    title: "How to organize evidence for your claim",
    question:
      "I have photos, messages, receipts and a contract scattered across my phone and email. How do I turn that into evidence a recipient will take seriously?",
    shortAnswer:
      "One dated bundle, oldest to newest: contract first, then proof of performance or payment, then the problem (photos, messages), then your follow-ups. Reference each item in the letter by name.",
    whoFor:
      "Anyone whose claim depends on documents spread across email, chats and camera rolls.",
    steps: [
      "Create one folder (physical or cloud) named after the dispute — e.g. “12 Elm Street — deposit”.",
      "Put documents in date order: agreement, payment proof, delivery proof, photos, messages.",
      "Name files so the order is obvious: “01 lease.pdf”, “02 deposit receipt.pdf”, “03 move-out photos.pdf”.",
      "Screenshot text conversations with visible dates and contact details; save them as PDF or images in the folder.",
      "In the letter, reference items by name: “Photos of the wall, taken 15 November, are enclosed.”",
      "Keep the originals untouched; never edit photos beyond cropping.",
    ],
    example: {
      intro: "Fictional example — a bundle referenced in a deposit letter.",
      body:
        "“Enclosed: (1) the lease dated 1 June; (2) the deposit receipt for $1,200; (3) fourteen move-out photographs dated 15 November; (4) my forwarding-address text message of 15 November. The photographs show the same walls you photographed at move-in.”",
    },
    limits: [
      "This guide covers organization for a written request. It does not cover rules of evidence for courts or formal proceedings.",
      "Never fabricate, back-date or alter documents — a claim you cannot prove honestly is worse than a smaller claim you can.",
    ],
    sources: [SOURCE_USAGOV, SOURCE_FTC],
    related: [
      { href: "/guides/what-to-include", label: "What to include in a demand letter" },
      { href: "/guides/proof-of-delivery", label: "How to prove your letter was sent" },
    ],
    author: AUTHOR,
    reviewer: REVIEWER,
    lastReviewed: LAST_REVIEWED,
    nextReview: NEXT_REVIEW,
    status: "published",
  },
  {
    slug: "proof-of-delivery",
    title: "How to prove your letter was sent and received",
    question:
      "If the other side later claims they never got my letter, how do I prove I actually sent it — and when?",
    shortAnswer:
      "Send it in a way that creates a record: certified mail with return receipt, a tracked courier, or an email with a read request — and keep the receipt and tracking screenshot with your dispute file.",
    whoFor:
      "Letter writers who want a documented paper trail from the day of sending.",
    steps: [
      "Choose a trackable method: certified mail with return receipt, or a courier with signature on delivery.",
      "Address the envelope clearly and keep a photocopy of the signed letter.",
      "Photograph the stamped envelope or keep the postal receipt — the date matters.",
      "Screenshot the tracking page the day it shows “delivered”, and save it in your dispute folder.",
      "For email, send to an address you have used with this person before, and keep the sent copy.",
    ],
    example: {
      intro: "Fictional example — a documented send.",
      body:
        "“Sent via certified mail No. 7022 1510 9876 5432 on 1 December; tracking shows ‘Delivered, In/At Mailbox — 4 December’. The receipt and tracking screenshot are saved in the dispute folder alongside the letter copy.”",
    },
    limits: [
      "This guide covers everyday proof of sending. It does not cover which service methods satisfy a specific legal requirement.",
      "Delivery to a mailbox is still delivery — but a signature is stronger if the recipient denies receipt.",
    ],
    sources: [SOURCE_USPS, SOURCE_USAGOV],
    related: [
      { href: "/guides/after-you-send", label: "After you send: the follow-up" },
      { href: "/guides/organizing-evidence", label: "How to organize evidence" },
    ],
    author: AUTHOR,
    reviewer: REVIEWER,
    lastReviewed: LAST_REVIEWED,
    nextReview: NEXT_REVIEW,
    status: "published",
  },
  {
    slug: "security-deposit-letter-guide",
    title: "Getting your security deposit back in writing",
    question:
      "I moved out, left the place clean and gave my forwarding address — but my deposit has not come back. How do I ask for it in writing?",
    shortAnswer:
      "One letter: move-out date, forwarding-address date, deposit amount, the condition you left the unit in, and a specific request — the full deposit or an itemized accounting — by a stated date.",
    whoFor:
      "Renters whose deposit was withheld, partially kept, or returned without any explanation.",
    steps: [
      "Gather the lease, the deposit receipt, move-in and move-out photos, and the date you provided your forwarding address.",
      "State the deposit amount exactly, and the unit's condition at move-out — ideally referencing the move-in inspection.",
      "Make one of two requests: the full deposit, or a detailed itemized accounting of any deductions with amounts.",
      "Enclose copies (never originals) of the photos and receipts that support your condition claims.",
      "Set a specific response date and send it in a trackable way (see our proof-of-delivery guide).",
    ],
    example: {
      intro: "Fictional example — the core paragraph of a deposit letter.",
      body:
        "“I paid a deposit of $1,200 on 1 June and left the unit in the same condition as the move-in inspection, as the enclosed photographs dated 15 November show. I provided my forwarding address by text message the same day. I ask for the full deposit, or an itemized written accounting of any deductions, by 15 December.”",
    },
    limits: [
      "Deposit rules differ by state — deadlines and itemization requirements vary. This guide is general and does not state any state's rules.",
      "If the deductions are for genuine damage beyond normal wear, a letter may not change the outcome; consider negotiating the specific amounts instead.",
    ],
    sources: [SOURCE_STATE_AG, SOURCE_CFPB],
    related: [
      { href: "/templates/security-deposit", label: "Security deposit template" },
      { href: "/guides/proof-of-delivery", label: "Prove your letter was sent" },
    ],
    author: AUTHOR,
    reviewer: REVIEWER,
    lastReviewed: LAST_REVIEWED,
    nextReview: NEXT_REVIEW,
    status: "published",
  },
  {
    slug: "unpaid-invoice-follow-up",
    title: "Getting an unpaid invoice paid: the follow-up ladder",
    question:
      "An invoice is overdue. I have sent reminders that were ignored. How do I escalate in writing without burning the relationship?",
    shortAnswer:
      "Climb one rung at a time — reminder, overdue notice, formal demand — with a clear gap between each. The formal demand states the balance history, the delivery proof, and a payment date.",
    whoFor:
      "Freelancers, contractors and small businesses past the friendly-reminder stage.",
    steps: [
      "Rung 1 — reminder: short, assumed oversight, resend the invoice.",
      "Rung 2 — overdue notice: firmer tone, state the days overdue and restate the due date.",
      "Rung 3 — formal demand letter: full history (invoice number, delivery proof, payments received), the exact balance, a payment date, and enclosed copies.",
      "Offer a concrete path if cash flow is the issue — a payment plan date you can accept — only if you mean it.",
      "Keep every rung in writing and dated; the ladder itself shows good faith.",
    ],
    example: {
      intro: "Fictional example — the formal rung for invoice 2041.",
      body:
        "“Invoice 2041 ($1,800, issued 3 October, due 17 October) remains unpaid despite reminders on 24 October and 8 November. Work was delivered and signed off on 3 October, as the enclosed acceptance email shows. I ask for payment of the outstanding $1,800 by 20 December.”",
    },
    limits: [
      "This guide covers written escalation. It does not cover collections agencies, late fees or interest, which have their own rules.",
      "If a client disputes the work itself, address the dispute on its merits first — a demand on a disputed invoice often hardens positions.",
    ],
    sources: [SOURCE_CFPB, SOURCE_USAGOV],
    related: [
      { href: "/templates/unpaid-invoice", label: "Unpaid invoice template" },
      { href: "/guides/tone-and-structure", label: "Tone and structure" },
    ],
    author: AUTHOR,
    reviewer: REVIEWER,
    lastReviewed: LAST_REVIEWED,
    nextReview: NEXT_REVIEW,
    status: "published",
  },
  {
    slug: "refund-escalation",
    title: "Refund refused? How to escalate in writing",
    question:
      "A merchant refused my refund or stopped replying. I have the receipt, the order number and photos. What does an effective written escalation look like?",
    shortAnswer:
      "Restate the purchase facts, what went wrong, the remedy the merchant's own policy promised, what you were told instead, and one specific ask — refund, replacement or repair — by a stated date.",
    whoFor:
      "Consumers whose refund, replacement or repair request was refused, stalled or ignored.",
    steps: [
      "Quote the merchant's own policy or listing language where it supports you — their written words carry weight.",
      "State the timeline: order date, delivery date, when the problem appeared, when you first contacted them.",
      "Say what was offered and why it does not resolve the problem (e.g. store credit where a refund was promised).",
      "Make one specific ask with a deadline, and say you are enclosing the evidence bundle.",
      "Mention neutral next steps in plain words — a chargeback through your card issuer or a complaint with a consumer office — as intentions, not threats.",
    ],
    example: {
      intro: "Fictional example — escalation after a refused refund.",
      body:
        "“Your listing states ‘Full refund within 30 days for any defect’. I reported the cracked hinge on 2 November, inside the window, with photographs. On 5 November I was offered a 15% discount code instead. I ask for a full refund of $189 by 20 December; the order confirmation, photographs and chat transcript are enclosed. If the matter is unresolved, I will take it up with my card issuer and the state consumer protection office.”",
    },
    limits: [
      "Policies vary by merchant and product; this guide does not tell you what any merchant must legally do.",
      "A chargeback has its own deadlines and rules set by your card issuer — check with them directly.",
    ],
    sources: [SOURCE_FTC, SOURCE_STATE_AG],
    related: [
      { href: "/templates/refund-demand", label: "Refund demand template" },
      { href: "/guides/organizing-evidence", label: "How to organize evidence" },
    ],
    author: AUTHOR,
    reviewer: REVIEWER,
    lastReviewed: LAST_REVIEWED,
    nextReview: NEXT_REVIEW,
    status: "published",
  },
  {
    slug: "tone-and-structure",
    title: "Tone and structure: writing a letter that gets read",
    question:
      "I am angry, and honestly the other side has been unreasonable. How do I write something firm that still gets read to the end — instead of something that gets ignored?",
    shortAnswer:
      "Short sentences, chronological facts, one request, no sarcasm and no ALL-CAPS. Firm comes from specificity and a clear deadline — not from volume.",
    whoFor:
      "Anyone drafting a letter about something that has genuinely frustrated them.",
    steps: [
      "Lead with the request in the subject line, not with the grievance.",
      "Keep paragraphs to 2–4 sentences; put dates and amounts where the eye lands.",
      "Delete every sentence that only expresses feeling. Keep the ones that establish facts.",
      "Read it aloud once — if a sentence makes you sound like a lawsuit poster, rewrite it as a fact.",
      "Have one person proofread it before sending; check every name, date and amount.",
    ],
    example: {
      intro: "Fictional example — the same fact, rewritten twice.",
      body:
        "Angry: “You have completely ignored me and clearly do not care about your tenants.” Firm: “My email of 24 October and my letter of 1 December have not received a response. I ask for a written reply by 15 January.”",
    },
    limits: [
      "Tone advice is general; the facts of your situation carry the letter.",
      "Do not soften facts to be polite — the goal is complete, calm and specific, not apologetic.",
    ],
    sources: [SOURCE_USAGOV],
    related: [
      { href: "/guides/what-to-include", label: "What to include" },
      { href: "/guides/choosing-a-response-deadline", label: "Choosing a deadline" },
    ],
    author: AUTHOR,
    reviewer: REVIEWER,
    lastReviewed: LAST_REVIEWED,
    nextReview: NEXT_REVIEW,
    status: "published",
  },
  {
    slug: "after-you-send",
    title: "After you send: follow-up without nagging",
    question:
      "My letter is sent and the deadline has passed. What do I do now — and how do I follow up without undermining the letter?",
    shortAnswer:
      "One short written follow-up right after the deadline, referencing the letter and its date, restating the same single request. Then widen your options — do not resend the same letter repeatedly.",
    whoFor:
      "Letter writers whose stated response date has come and gone.",
    steps: [
      "Wait 2–3 business days past your stated date — processing delays are common.",
      "Send one short follow-up: reference the letter by date, restate the request and the new date you are willing to accept.",
      "Choose one next avenue and state it neutrally — a complaint with a consumer office, a chargeback, or simply a final written notice.",
      "Log every contact in your dispute folder: date, method, summary of any reply.",
      "If a reply arrives, respond to the substance — new facts may legitimately change the amount you ask for.",
    ],
    example: {
      intro: "Fictional example — the short follow-up.",
      body:
        "“Dear Ms. Chen, following my letter of 1 December asking for payment of invoice 2041 by 15 December: the balance of $1,200 remains outstanding. I am willing to accept payment by 10 January. If I do not receive payment or a written proposal by then, I will consider other options.”",
    },
    limits: [
      "This guide covers written follow-up. It does not cover formal collection, court filings or statutory demand procedures.",
      "If the recipient disputes core facts, switch from escalating to resolving: address their points in writing first.",
    ],
    sources: [SOURCE_USAGOV, SOURCE_STATE_AG],
    related: [
      { href: "/guides/proof-of-delivery", label: "Prove your letter was sent" },
      { href: "/guides/refund-escalation", label: "Refund escalation" },
    ],
    author: AUTHOR,
    reviewer: REVIEWER,
    lastReviewed: LAST_REVIEWED,
    nextReview: NEXT_REVIEW,
    status: "published",
  },
  unpaidWagesGuide,
  propertyDamageGuide,
  ceaseAndDesistGuide,
  personalLoanGuide,
  breachOfContractGuide,
  autoAccidentGuide,
  insuranceClaimGuide,
  landlordTenantGuide,
];

/**
 * Publication gate (fail-closed): only guides that pass isGuidePublishable
 * and are not stale are returned for rendering or listing.
 */
export function isStaleGuide(guide: Guide, today: Date): boolean {
  return new Date(guide.nextReview) < today;
}

/**
 * Unpublish path: a guide whose review date has passed is treated as
 * unpublished and removed from listings and routes. When no `today` is
 * supplied (for example during static prerendering) the stale filter is
 * skipped so the build stays deterministic; pass `new Date()` at request
   time to enforce the review-date gate.
 */
export function publishedGuides(today?: Date): Guide[] {
  return guides.filter(
    (guide) =>
      isGuidePublishable(guide) && (!today || !isStaleGuide(guide, today)),
  );
}

export function getGuide(slug: string, today?: Date): Guide | null {
  const guide = guides.find((candidate) => candidate.slug === slug);
  if (!guide) return null;
  // Fail closed: an incomplete, unpublished or stale guide renders as 404.
  return (
    isGuidePublishable(guide) && (!today || !isStaleGuide(guide, today))
      ? guide
      : null
  );
}
