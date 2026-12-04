/**
 * Template content: contractor-dispute
 */
import type { TemplateContent } from "./types";
import { AUTHOR, REVIEWER, LAST_REVIEWED, VERSION } from "./types";

export const contractorDispute: TemplateContent = {
  slug: "contractor-dispute",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Contractor name]
[Contractor company name]
[Contractor address]

Re: Contract dispute — [Project description], property at [Property address]

Dear [Contractor name],

On [Contract date], we entered into a contract for [describe scope of work] at [Property address]. The contract price was [amount], of which [amount paid] has been paid.

As of today, the following work remains incomplete or defective:
[Item 1: description of incomplete or defective work]
[Item 2: description of incomplete or defective work]
[Item 3: description of incomplete or defective work]

Despite [number of attempts] attempts to resolve this—[dates of calls, messages, or meetings]—the issues remain unresolved.

I ask that you [choose one: complete the remaining work by [date] / correct the deficient work by [date] / refund $[amount] for work not completed] by [Response date].

Enclosed: [list — e.g. contract, change orders, photos of defective work, inspection reports, correspondence].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Contractor name and business name",
    "Contract date, scope of work, and price",
    "Amount paid and payment dates",
    "Work completed, incomplete, or defective (with photos)",
    "Change orders, inspection reports, estimates",
    "Opportunity previously given to correct work",
    "Desired correction, completion, refund, or settlement",
  ],
  whenNotAppropriate: [
    "Construction and licensing rules vary substantially by state and project type — this letter is general guidance only.",
    "If the dispute involves significant structural or safety issues, consult a licensed contractor or attorney first.",
    "If the contractor is licensed and bonded, you may also need to file a claim with the state licensing board.",
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  version: VERSION,
};

const unpaidWages: TemplateContent = {
  slug: "unpaid-wages",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Employer name]
[Company name]
[Employer address]

Re: Unpaid wages — [Your name], [Job title]

Dear [Employer name],

I worked for [Company name] from [Employment start date] to [Employment end date or "present"] as a [Your job title]. According to my records, I am owed [amount] in unpaid wages for [pay period(s) and/or hours].

Amount breakdown:
- Regular hours: [hours] × $[rate] = $[amount]
- Overtime hours: [hours] × $[rate] = $[amount]
- [Other: e.g., commissions, bonuses]: $[amount]

Total owed: $[Total amount]

I ask for payment of $[Total amount] by [Response date].

Enclosed: [list — e.g. pay stubs, time records, schedules, offer letter, messages about pay].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Employer identity and work location",
    "Employment dates and role",
    "Pay period(s), hours, rate, overtime details",
    "Amount paid and amount disputed",
    "Pay stubs, time records, schedules, messages",
    "Desired correction and payroll records",
  ],
  whenNotAppropriate: [
    "Wage and hour laws vary substantially by state — this letter does not state any state-specific deadline or penalty.",
    "If your employer is covered by a collective bargaining agreement, follow the grievance procedure in that agreement first.",
    "If the amount is significant or the employer disputes the hours worked, consider contacting your state labor department or the U.S. Department of Labor.",
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  version: VERSION,
};

const propertyDamage: TemplateContent = {
  slug: "property-damage",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Responsible party name]
[Responsible party address]

Re: Property damage claim — [Date of incident] at [Location]

Dear [Responsible party name],

On [Date of incident], [describe what happened — e.g. your vehicle was damaged / your fence was damaged / water from your property damaged mine] at [Location].

The damage includes:
[Item 1: description and estimated cost]
[Item 2: description and estimated cost]

Total estimated damage: $[Amount]

I ask that you [choose one: pay $[Amount] for the damage by [date] / contact me to arrange repair] by [Response date].

Enclosed: [list — e.g. photos of damage, repair estimates, police report, receipts].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Date, time, and location of incident",
    "Description of what happened and who was responsible",
    "Description and estimated cost of damage",
    "Photos, inspection reports, repair estimates",
    "Police report number (if applicable)",
    "Amount you are requesting and how you calculated it",
  ],
  whenNotAppropriate: [
    "If the damage is covered by insurance, file a claim with your insurer first — they may handle recovery from the responsible party.",
    "If the damage is significant or fault is disputed, consider consulting an attorney before sending.",
    "This letter does not satisfy any specific state notice requirements for property damage claims.",
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  version: VERSION,
};

const ceaseAndDesist: TemplateContent = {
  slug: "cease-and-desist",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Recipient name]
[Recipient address]

Re: Cease and desist — [Describe the activity]

Dear [Recipient name],

I am writing to demand that you immediately cease and desist from [describe the specific activity — e.g. using my copyrighted photograph on your website / contacting me at my workplace / making false statements about me].

Specifically, you have [describe the infringing or harmful activity with dates]. This [is / appears to be] [copyright infringement / trademark infringement / harassment / defamation / other].

I demand that you:
1. Immediately cease all [describe the activity].
2. Provide written confirmation by [Response date] that you have stopped and will not resume the activity.
3. [Optional: Remove infringing material from [website/platform] by [date].]

If you do not comply by [Response date], I will consider all available legal options, including contacting [appropriate authority / my attorney].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Specific activity you want stopped (with dates and examples)",
    "Why the activity is unlawful or harmful (copyright, trademark, harassment, etc.)",
    "Evidence of the activity (screenshots, URLs, messages)",
    "Prior attempts to resolve informally, if any",
    "What you want the recipient to do and by when",
  ],
  whenNotAppropriate: [
    "A cease-and-desist letter is not a court order and does not itself stop the activity — it is a formal request.",
    "If the activity involves threats, violence, or immediate danger, contact law enforcement first.",
    "If you are asserting copyright or trademark infringement, consider consulting an attorney — these areas are complex.",
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  version: VERSION,
};

const personalLoan: TemplateContent = {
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
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  version: VERSION,
};

const landlordTenant: TemplateContent = {
  slug: "landlord-tenant",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Landlord name]
[Landlord or property management company]
[Landlord address]

Re: [Describe issue — e.g. Repair request / Lease violation / Notice to vacate] — [Property address]

Dear [Landlord name],

I am a tenant at [Property address], [describe your tenancy — e.g. "renting unit 2B since January 2025"].

[Describe the issue — e.g. "The heating system has not worked since [Date], despite my request on [Date]."]

[Describe the impact — e.g. "This has made the unit uninhabitable during winter temperatures."]

I ask that you [describe what you want — e.g. "repair the heating system by [date]" / "provide written confirmation of the repairs scheduled"] by [Response date].

Enclosed: [list — e.g. photos, previous correspondence, lease clause].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Property address and your unit number",
    "Description of the issue with dates",
    "Previous requests made to the landlord (dates and responses)",
    "What you want done and by when",
    "Photos, repair estimates, or inspection reports",
    "Relevant lease clause (if applicable)",
  ],
  whenNotAppropriate: [
    "Landlord-tenant law varies substantially by state — this letter does not state any state-specific deadline or remedy.",
    "If the issue involves habitability (no heat, no water, structural danger), contact your local housing authority immediately.",
    "If you are facing eviction, contact a tenants' rights organization or attorney immediately.",
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  version: VERSION,
};

const autoAccident: TemplateContent = {
  slug: "auto-accident",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Other driver name]
[Other driver address]

Re: Motor vehicle accident — [Date of accident] at [Location]

Dear [Driver name],

On [Date of accident] at approximately [Time], a collision occurred at [Location] involving your vehicle [License plate number] and my vehicle [Your vehicle description].

The accident resulted in [describe damage — e.g. damage to my vehicle's rear bumper, personal injury, etc.].

Based on [brief factual description — e.g. "the police report" / "witness statements" / "the damage pattern"], I believe you were responsible for this accident because [brief factual reason].

I ask that you [choose one: pay $[Amount] for the damages by [date] / contact your insurance company and have them contact me by [date]].

Enclosed: [list — e.g. repair estimates, photos of damage, police report number].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Date, time, and location of accident",
    "Other driver's name, license plate, and insurance information",
    "Description of what happened and why you believe they were at fault",
    "Description of damage or injuries",
    "Repair estimates or medical bills",
    "Police report number (if police responded)",
  ],
  whenNotAppropriate: [
    "If there are injuries or significant property damage, contact your insurance company first — they may handle the claim directly.",
    "If fault is disputed or the other driver is uninsured, consider consulting an attorney.",
    "This letter does not satisfy any state-specific accident reporting requirements.",
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  version: VERSION,
};

const breachOfContract: TemplateContent = {
  slug: "breach-of-contract",
  sampleLetter: `[Your full name or business name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Other party name]
[Other party address]

Re: Breach of contract — [Contract name or description, dated [Contract date]]

Dear [Other party name],

On [Contract date], we entered into a written agreement for [describe contract — e.g. "website design services" / "equipment lease" / "supply of goods"]. Under that agreement, you were required to [describe obligation — e.g. "deliver the website by [date]" / "pay $[amount] monthly"].

You have failed to [describe specific breach — e.g. "deliver the website" / "make the payment due on [date]"]. Despite [number] reminders on [dates], this obligation remains unfulfilled.

I ask that you [describe what you want — e.g. "deliver the completed website by [date]" / "pay the outstanding $[amount] by [date]"] by [Response date].

Enclosed: [list — e.g. signed contract, evidence of non-performance, prior reminders].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Contract date and description of agreement",
    "Specific obligation that was breached",
    "Date(s) of breach and any prior reminders",
    "Amount owed or specific action required",
    "Evidence of contract and breach (signed agreement, emails, delivery proof)",
    "Response date you are requesting",
  ],
  whenNotAppropriate: [
    "If the contract has its own dispute resolution procedure (mediation, arbitration), follow that first.",
    "If the other party disputes whether a breach occurred, you may need legal advice before sending.",
    "Some contracts limit damages or require notice in a specific form — review your contract before sending.",
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  version: VERSION,
};

const insuranceClaim: TemplateContent = {
  slug: "insurance-claim",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]
[Policy number: [Policy number]]

[Date]

[Insurance company name]
[Insurance company address]
Attn: Claims Department

Re: Claim [Claim number] — [Policy number] — [Date of loss]

Dear Claims Department,

On [Date of loss], I experienced a covered loss at [Location]: [brief description — e.g. water damage from a burst pipe, hail damage to roof, theft of property].

I filed claim [Claim number] on [Date filed]. As of today, I have not received a determination or payment.

I ask that you [choose one: approve my claim and issue payment of $[amount] by [date] / provide a written explanation of why my claim has not been processed by [date]].

Enclosed: [list — e.g. claim form, photos of damage, repair estimates, police report, receipts].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Policy number and claim number",
    "Date of loss and description of what happened",
    "Location of loss or damage",
    "Amount claimed and supporting estimates",
    "Photos, police report, receipts, or other evidence",
    "Date you filed the claim and any claim number assigned",
  ],
  whenNotAppropriate: [
    "Insurance claims are governed by your specific policy terms — read your policy before sending.",
    "If the claim involves significant damage or a coverage dispute, consider consulting a public adjuster or attorney.",
    "Some insurance claims must be filed within strict deadlines — check your policy immediately.",
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  version: VERSION,
};
