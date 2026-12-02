# DemandLetterKit — Product Requirements & Production-Readiness Specification

**Document version:** 2.0 — commercial platform edition  
**Status:** Target production specification; implementation and verification pending  
**Target market:** United States  
**Platforms:** Responsive desktop, tablet, and mobile web app / PWA  
**Business model:** Free acquisition tools + premium case packs + transactional mailing + recurring business subscriptions + optional editorial advertising  
**Product type:** Legal self-help document preparation and educational resource platform  
**Important:** This product provides document-preparation assistance and general legal information. It is not a law firm, does not provide legal advice, and must never promise a legal outcome.

---

## 1. Product vision

Build an original, trustworthy US demand-letter self-help platform with broad functionality comparable in scope to established demand-letter template and generator websites, while using original branding, interface design, content, templates, workflows, and code.

The platform helps consumers, tenants, freelancers, contractors, workers, vehicle owners, and small businesses:

1. Understand common dispute-resolution options.
2. Choose an appropriate demand-letter category.
3. collect and organize relevant facts and evidence.
4. Prepare a clear, professional demand letter.
5. Review the letter for missing information and document completeness.
6. Export, print, and send the letter themselves.
7. Find relevant official state and federal resources.
8. Track deadlines, responses, and follow-up actions.

### Product promise

“Prepare a clearer, better-organized demand letter — with practical guidance, editable documents, and state-aware information.”

Do not promise:
- That a letter is legally valid in every circumstance.
- That a recipient must pay or comply.
- That a letter guarantees settlement or court success.
- That a generated score predicts legal success.
- That generic AI output is a substitute for an attorney.
- That a deadline or legal rule is current unless its source and verification date are maintained.

---

## 2. Goals and non-goals

### 2.1 Goals

- A complete end-to-end demand-letter creation workflow.
- 12 initial dispute categories, each with tailored questions and letter logic.
- State-aware content for all 50 states and Washington, DC, released only after legal-source verification.
- Useful, original educational content with editorial standards.
- Mobile-first, accessible, fast, responsive UX.
- Free basic letter creation to reduce user friction.
- Paid high-quality exports and case-management convenience.
- Privacy-first handling of potentially sensitive dispute information.
- Reliable payments, entitlements, refunds, and support workflows.
- Search-engine-friendly architecture without thin or mass-generated pages.
- Production monitoring, testing, security controls, backups, and documented operations.

### 2.2 Non-goals for initial release

- Legal representation or attorney-client relationship.
- Automatically sending legal notices without explicit final user authorization.
- Court filing, e-filing and process serving; certified-mail purchasing is a gated commercial expansion.
- Guaranteeing that a recipient received or legally accepted a letter.
- Automated legal conclusions or prediction of case outcomes.
- Scraping private court, credit, insurance, or consumer databases.
- Building a two-sided lawyer marketplace.
- Giving individualized legal advice through an AI chatbot.
- Supporting every possible legal dispute on day one.

---

## 3. Target users and jobs to be done

| User segment | Typical problem | Desired outcome |
|---|---|---|
| Renters | Security deposit withheld or deductions disputed | Organize evidence and prepare a deposit-return demand |
| Freelancers | Client has not paid an invoice | Request payment with a clear invoice history |
| Consumers | Refund or replacement refused | Explain purchase, defect, attempts to resolve, and requested remedy |
| Homeowners | Contractor left work incomplete or defective | Document contract, payments, defects, and requested correction |
| Employees | Unpaid wages or final pay concerns | Organize pay records and find official labor resources |
| Vehicle owners | Repair, accident, or property-damage dispute | Present facts, estimates, invoices, and requested compensation |
| Individuals | Personal loan or debt not repaid | Document the agreement, payments, and balance |
| Small businesses | Contract terms allegedly breached | Summarize agreement, breach, loss, and requested cure |
| Policyholders | Insurance claim delayed, denied, or underpaid | Organize policy, claim, insurer correspondence, and appeal questions |
| Property owners / landlords | Tenant rent or lease violation | Prepare a factual notice or demand, subject to state-specific legal review |

The product must identify when a user's issue may require an official form, statutory notice, attorney, agency complaint, or court procedure rather than an ordinary demand letter.

---

## 4. Information architecture

### 4.1 Main navigation

- Home
- Create a Letter
- Templates
- By State
- Guides
- Tools
- Pricing
- About
- Contact

Persistent primary CTA: **Create a Demand Letter**

Mobile navigation:
- Compact header with logo and menu.
- Main CTA visible without overwhelming the screen.
- Bottom action bar only within the generator when useful.
- No horizontal scrolling for primary content.

### 4.2 Required public pages

- `/`
- `/demand-letter-generator/`
- `/templates/`
- `/templates/[category]/`
- `/demand-letters/by-state/`
- `/demand-letters/by-state/[state-slug]/`
- `/guides/`
- `/guides/[guide-slug]/`
- `/tools/`
- `/tools/[tool-slug]/`
- `/pricing/`
- `/about/`
- `/editorial-policy/`
- `/legal-review-policy/`
- `/privacy-policy/`
- `/terms/`
- `/legal-disclaimer/`
- `/cookie-policy/`
- `/contact/`
- `/accessibility/`
- `/refund-policy/`
- `/account/` (only if accounts are enabled)
- `/checkout/success/`
- `/checkout/cancelled/`

Do not publish empty category, state, or guide routes. Use `noindex` for incomplete, duplicate, thin, private, or utility-only pages as appropriate.

---

## 5. Demand-letter categories

Launch with the following 12 categories. Each category must have its own tailored form schema, instructions, template variants, evidence checklist, warnings, relevant content, and export mapping.

### 5.1 Security deposit demand
- State and city (city optional where relevant).
- Lease start/end dates.
- Move-out date and key-return date.
- Deposit amount and payment date.
- Forwarding address provided date and method.
- Amount returned and date, if any.
- Itemized deductions received and date.
- Photos, inspection reports, receipts, and communications.
- Desired outcome: full return, partial return, explanation, or corrected accounting.
- State-specific rules must be sourced and legally reviewed.
- Do not calculate a statutory penalty unless the rule, prerequisites, and source are verified.

### 5.2 Unpaid invoice demand
- Business / client relationship.
- Invoice number, issue date, due date.
- Contract or purchase-order reference.
- Original amount, payments, credits, balance.
- Work or goods delivered.
- Prior reminders and responses.
- Supporting invoice, delivery, acceptance, and communication records.
- Requested payment method and response date.
- Late fees only if contractually and legally permitted; never invent a fee.

### 5.3 Refund demand
- Merchant and purchase details.
- Purchase date, order number, amount.
- Product/service description.
- Defect, non-delivery, cancellation, or other issue.
- Return/refund policy supplied to the customer.
- Attempts to contact merchant.
- Desired refund, replacement, repair, or other remedy.
- Relevant consumer-agency resources, without claiming a guaranteed entitlement.

### 5.4 Contractor dispute
- Contractor identity and license details, if provided.
- Property address (kept private; optional in letter).
- Contract date, scope, price, milestones.
- Amount paid and payment dates.
- Work completed, incomplete, or allegedly defective.
- Change orders, inspection reports, photos, estimates.
- Opportunity previously given to correct work.
- Desired correction, completion, refund, or documented settlement.
- Warn users that construction and licensing rules vary substantially by state and project.

### 5.5 Unpaid wages
- Employer identity and work location.
- Employment dates and role.
- Pay period(s), hours, rate, overtime details if known.
- Amount paid and amount disputed.
- Pay stubs, time records, schedules, messages.
- Desired correction and payroll records.
- Direct users to relevant state labor department and US Department of Labor resources.
- Avoid calculating legal wage claims without complete facts and verified rules.

### 5.6 Property damage
- Incident date, location, and description.
- Responsible party details, if known.
- Property ownership / relationship.
- Damage description and itemized estimates.
- Photos, receipts, repair invoices, witness information.
- Insurance claim details, if applicable.
- Requested reimbursement or repair.
- Clearly distinguish estimated loss from proven loss.

### 5.7 Cease and desist
- Conduct the user wants stopped.
- Dates, locations, and factual examples.
- Prior requests to stop.
- Supporting records.
- Desired behavior change.
- Safety and escalation warning.
- Do not generate threats, harassment, intimidation, or unsupported legal accusations.
- Strong warning that cease-and-desist letters can have legal consequences and should be reviewed by counsel in high-risk matters.

### 5.8 Personal debt / loan demand
- Parties and relationship.
- Agreement date and whether written or oral.
- Original amount, payments, balance.
- Repayment schedule and missed dates.
- Evidence: agreement, transfers, messages, receipts.
- Requested repayment arrangement.
- Interest only where supported by agreement and applicable law.
- Do not facilitate abusive debt collection or false statements.

### 5.9 Landlord-to-tenant demand / lease issue
- Landlord / tenant roles and property jurisdiction.
- Lease terms and relevant clauses.
- Issue type: rent, property damage, access, or other lease issue.
- Relevant dates, amounts, notices, and prior communication.
- User's desired resolution.
- Prominent state/local law warning.
- Do not present a generic demand letter as a substitute for a required statutory notice, eviction notice, or court form.
- No self-help eviction instructions.

### 5.10 Auto accident demand
- Accident date and location.
- Parties and vehicle details.
- Police report / incident number, if available.
- Insurance companies and claim numbers.
- Property damage, repair estimates, rental costs, and documented out-of-pocket expenses.
- Injury details should be optional and handled with heightened privacy warnings.
- Do not estimate personal-injury damages or recommend medical/legal conclusions.
- Warn users to consider an attorney for injuries, disputed liability, serious damage, or insurer deadlines.

### 5.11 Breach of contract
- Contract parties, date, and type.
- Relevant clause(s), copied by user.
- User's performance and counterparty's alleged failure.
- Notice/cure requirements in contract.
- Timeline, payments, losses, and evidence.
- Requested cure, performance, refund, or compensation.
- Avoid deciding whether a breach legally occurred.

### 5.12 Insurance claim dispute
- Insurer, policy type, policy number (do not require full number).
- Claim number, loss date, and claim date.
- Decision date and reason stated by insurer.
- Amount claimed, amount paid, and disputed amount.
- Relevant policy sections supplied by user.
- Adjuster correspondence, estimates, photos, receipts.
- Desired review, explanation, reconsideration, or payment.
- Direct to state insurance department and official appeal resources.
- Warn about policy and appeal deadlines; do not calculate without verified data.

---

## 6. Generator workflow

Implement a five-stage guided workflow with save/resume and live preview.

### Stage 1 — Choose dispute
- Category cards with short plain-English descriptions.
- “Not sure?” category helper with non-legal triage questions.
- Warning if the issue may require an official form or urgent legal help.

### Stage 2 — Jurisdiction and parties
- State selection (50 states + DC).
- City/county where relevant.
- Sender name and contact details.
- Recipient name and address.
- Optional business/entity name.
- Clear indication of which details appear in the exported letter.
- Never expose user details in analytics.

### Stage 3 — Facts and demand
- Category-specific dynamic questions.
- Dates, amounts, timeline, and incident details.
- Requested action and amount.
- Deadline input with safe presets only where appropriate.
- Prior attempts to resolve.
- Evidence inventory.
- Validation for impossible dates, negative amounts, and missing required facts.
- Preserve user-entered wording; never silently change facts.

### Stage 4 — Review and improve
- Live letter preview.
- Inline editable fields and full text editor.
- Missing-information checklist.
- Contradiction and date-order warnings.
- Tone selection: neutral, professional, firm.
- Legal-information note with links to verified official sources.
- Document completeness score and transparent factor breakdown.
- No outcome prediction or “legal strength” claim.

### Stage 5 — Export
- Free: copy text, print, TXT and basic PDF export.
- Paid: enhanced case documents, editable DOCX and evidence/timeline exports.
- Email-to-self only if email delivery is implemented with explicit consent.
- Download confirmation and purchase receipt.
- Clear refund and support links.

### Generator UX requirements
- Desktop: two-column layout (form left, preview right); sticky preview only where usable.
- Tablet: adaptive split or tabbed Form / Preview.
- Mobile: one-column stepper, full-width controls, preview as a separate step or bottom sheet; no cramped side-by-side editor.
- Autosave locally after meaningful changes.
- Restore draft after refresh.
- Explicit delete draft action.
- Warn before leaving if unsaved data cannot be preserved.
- Keyboard accessible; focus moves to stage heading after step transition.
- Progress indicator with named steps, not just unexplained percentages.

---

## 7. Letter templates library

### 7.1 Template page requirements
Each template page includes:
- Clear title and use case.
- Who may find it useful.
- When it may not be appropriate.
- Required information checklist.
- Editable sample with obvious placeholders.
- Example facts clearly labelled fictional.
- State/jurisdiction caveat.
- Related official resources.
- CTA to open category in generator.
- Last reviewed date and content author/reviewer details.
- Related guides and related templates.

### 7.2 Template operations
- Preview.
- Copy text.
- Start with this template.
- Edit placeholders.
- Save locally.
- Print.
- TXT download.
- Free basic PDF; paid DOCX and enhanced case exports.
- Mobile-friendly reading and editing.
- Template version identifier.

### 7.3 Content integrity
- All templates written from scratch.
- No copied paragraphs from competitor sites.
- No false citations or invented statutes.
- Placeholders clearly identified.
- Do not imply attorney drafting or legal review unless it actually occurred.
- Version templates when legal rules or product logic changes.

---

## 8. State-law and jurisdiction content system

Support 50 US states and Washington, DC. State pages and legal rules must be released in controlled batches after research and review.

### 8.1 State directory
- Searchable and filterable state list.
- State abbreviation, full name, and official state portal.
- Category-specific rule summaries only where researched.
- Link to official statutes, agencies, court systems, and forms.
- Last verified date.
- Reviewer / editorial status.
- “Not yet verified” state for unpublished data.

### 8.2 Legal data model
Each rule record should contain:
- `jurisdiction_id`
- `category_id`
- `rule_key`
- `plain_language_summary`
- `official_rule_text_excerpt` only where permitted and necessary
- `source_title`
- `source_url`
- `source_type` (statute, agency, court, official guidance)
- `citation`
- `effective_date`
- `verified_at`
- `next_review_at`
- `review_status`
- `reviewer_id`
- `exceptions`
- `notes`
- `version`

### 8.3 Source hierarchy
1. Official state legislature / statutory website.
2. Official state agency.
3. Official state judiciary / court website.
4. Official federal agency for federal rules.
5. Qualified legal secondary source only as explanatory context, clearly labelled.

Never rely on search snippets alone. Store the source URL and the exact rule scope. Track amendments and effective dates.

### 8.4 Publication gate
A legal rule cannot be shown as definitive unless:
- The official source has been opened and checked.
- Jurisdiction and applicability are confirmed.
- Effective date is considered.
- Exceptions are documented.
- A qualified legal reviewer has reviewed high-risk rules where feasible.
- A verification timestamp and next-review date are present.

If these requirements are not met, show general educational information and link to official resources, or do not publish the claim.

### 8.5 State-specific SEO
Do not mass-generate 51 thin pages per category. Publish a state/category page only when it contains genuinely useful, independently researched information. Use `noindex` for incomplete pages.

---

## 9. Letter completeness score

Use the name **Document Readiness Score**, not “chance of winning” or “legal strength score”.

### 9.1 Example scoring model
| Factor | Weight |
|---|---:|
| Parties identified | 10 |
| Clear requested resolution | 15 |
| Relevant dates and timeline | 20 |
| Amount and calculation clarity | 15 |
| Supporting evidence inventory | 20 |
| Prior communication documented | 10 |
| Response method and deadline specified | 10 |
| **Total** | **100** |

### 9.2 Required behavior
- Explain each factor.
- Show missing fields and how to improve them.
- Do not penalize users for facts that do not apply.
- Category-specific weights may differ, but must be documented.
- Do not imply that a high score means a claim is legally valid.
- No AI-generated legal merit score.
- Score calculation must be deterministic and unit-tested.

### 9.3 Settlement-readiness checklist
- Correct recipient identified.
- Relevant agreement / invoice / policy identified.
- Timeline is understandable.
- Amount requested is explained.
- Supporting evidence is organized.
- Requested next step is clear.
- User has checked relevant official deadlines.

---

## 10. Supporting tools

Launch tools that directly support the 12 categories.

1. Security deposit return deadline helper — only with verified jurisdiction rules.
2. Invoice balance calculator.
3. Simple interest calculator — only where user supplies a valid rate or a verified rule applies.
4. Payment history tracker.
5. Damage-cost organizer.
6. Contractor payment and milestone tracker.
7. Wage-hour record organizer — not a legal wage determination tool.
8. Insurance claim comparison worksheet.
9. Evidence checklist builder.
10. Timeline builder.
11. Demand-letter postage / delivery checklist.
12. Small-claims preparation checklist with official court links.

Each tool must state assumptions, inputs, outputs, and limitations. Do not provide unsupported legal calculations.

---

## 11. Educational content strategy

The site must be content-rich because the product is also an educational resource. Content must be original, accurate, maintained, and useful without requiring a purchase.

### 11.1 Initial editorial library
Create a launch library of approximately 30–40 genuinely useful articles, not 100 thin pages.

Suggested clusters:

**Demand letter basics**
- What is a demand letter?
- When should you send one?
- What should a demand letter include?
- How to organize evidence before writing.
- How to choose a reasonable response deadline.
- How to send and document delivery.
- What to do if there is no response.
- Common demand-letter mistakes.
- Demand letter vs. formal legal notice.
- When to speak with an attorney.

**Security deposits**
- How to prepare a security-deposit return request.
- How to document move-out condition.
- Understanding itemized deductions.
- Normal wear and tear: questions to investigate.
- How to organize move-in and move-out photos.
- State-specific security-deposit rules, only after research.

**Unpaid invoices**
- How to write a professional unpaid-invoice demand.
- What records to collect before requesting payment.
- How to calculate an invoice balance.
- How to document partial payments.
- Payment reminders vs. demand letters.

**Refunds and consumer disputes**
- How to document a refund request.
- What to do when a product was not delivered.
- How to organize warranty and purchase records.
- Where to find official consumer complaint resources.

**Contractor disputes**
- How to document incomplete work.
- What to collect before contacting a contractor.
- How to organize estimates, invoices, and photos.
- When licensing-board resources may be relevant.

**Employment and wages**
- How to organize pay stubs and time records.
- Where to find official wage-claim information.
- What to record before contacting an employer.
- Federal vs. state labor resources.

**Insurance and vehicle claims**
- How to organize an insurance claim file.
- How to compare estimates and insurer payments.
- What records to keep after a vehicle accident.
- When a claim may require professional advice.

### 11.2 Article quality standard
Every article should include:
- Specific reader problem and clear answer.
- Original explanation, not spun text.
- Step-by-step practical process.
- Example with fictional facts.
- Relevant limitations and exceptions.
- Primary official sources.
- Author / reviewer attribution appropriate to the subject.
- Published and last-reviewed dates.
- Related tools and internal links.
- Clear disclosure that content is general information, not legal advice.

### 11.3 Editorial workflow
1. Research primary sources.
2. Draft.
3. Fact-check citations and dates.
4. Legal review for jurisdiction-specific or high-risk statements.
5. Accessibility and readability review.
6. Publish with version and review date.
7. Schedule review before the rule's next-review date.
8. Update or unpublish stale content.

Do not use AI to mass-publish legal pages without human verification.

---

## 12. Pricing and monetization

All prices are USD test hypotheses, not validated market prices. Display total charges, taxes, renewal terms and service limitations before consent. Never charge for a promised legal outcome.

| Product | Proposed price | Entitlement |
|---|---:|---|
| Free | $0 | Anonymous generator, editable preview, basic PDF/TXT/copy/print, checklist |
| Premium Case Kit | $9.99 | One case, DOCX, enhanced evidence index, timeline, follow-up templates, five exports within 90 days |
| Case Plus | $19.99 | Premium kit, 90-day hosted case workspace, reminders, document history, up to 20 exports |
| Mail & Track | From $19.99 | One physical mailing, quoted by service, pages and destination; tracking where supported |
| Business Pro | $19.99/month or $199/year | One seat, 25 active cases, 50 document exports/month, invoice dashboard, reusable profiles |
| Business Team | $49/month or $490/year | Five seats, 100 active cases, 200 exports/month, permissions, shared workspace and audit history |
| Additional usage | Quoted before purchase | Explicitly purchased extra exports, seats or mailing; no automatic overages by default |

### 12.1 Commercial rules
- No lifetime unlimited plan: recurring storage, support and legal maintenance have ongoing costs.
- Free PDF must be genuinely useful, without watermark or mandatory signup. Paid exports must offer additional workflow value, not artificial restrictions.
- Mailing is separately priced; never imply postage is included in subscriptions. Show provider fees, page limits, tracking limitations and refund eligibility before purchase.
- Case packs do not renew. On expiry allow download of existing documents during a disclosed grace period; do not hold user data hostage.
- Subscription cancellation self-service; disclose renewal date, proration, downgrade behavior, quotas and data retention. Obtain affirmative consent and send receipts.
- Offer coupons, referral credits and annual discounts only with transparent terms, fraud controls and auditable redemption. No fake scarcity or preselected add-ons.
- Maintain versioned SKU, price, quota, tax, entitlement and refund rules; existing purchases retain promised terms.
- Payment provider approval is mandatory for each product type, particularly physical mailing. Use separate approved providers if merchant-of-record coverage excludes physical fulfillment.
- Advertising only on eligible public editorial pages; no ads or advertising trackers in sensitive workflows. AdSense approval and revenue are not guaranteed.
- No attorney referral fees, legal fee sharing or outcome-contingent charges without jurisdiction-specific counsel approval.

---

## 13. Accounts, drafts, and data storage

### 13.1 Anonymous-first
- Basic generator must work without an account.
- Store draft data locally in IndexedDB.
- Explain that local data may be lost if browser storage is cleared or the user changes devices.
- Offer an explicit export/backup option.
- Do not silently upload dispute facts.

### 13.2 Optional account
If account functionality is implemented:
- Email magic link or secure authentication.
- Email verification.
- Password reset if passwords are supported.
- Account deletion.
- Export personal data.
- Session revocation.
- Rate limits and abuse detection.
- Saved cases synced only with explicit user choice.

### 13.3 Data classification
Potentially sensitive data includes names, addresses, disputes, debt amounts, employment details, insurance information, and injury information.

Requirements:
- Data minimization.
- Explicit purpose and retention explanation.
- Encryption in transit and at rest.
- Strict access controls.
- No sensitive content in analytics, logs, error reports, or URLs.
- No advertising trackers inside the document editor.
- Do not send letter text to third-party AI services by default.
- If AI is later introduced, disclose provider, purpose, retention, and data handling before submission.
- Provide delete/export controls.
- Define retention and deletion schedules.
- Never sell user dispute documents.

---

## 14. AI usage policy (optional, not required for MVP)

The initial generator must be deterministic and template-driven. Optional AI may help rewrite user-supplied facts into clearer prose, but it must not invent facts or legal citations.

If AI is added:
- User must opt in before sending content.
- Clearly label AI-assisted text.
- Preserve original facts and allow comparison.
- Never fabricate statutes, case law, deadlines, or court links.
- Use retrieval from verified legal sources only for informational summaries.
- Cite source, jurisdiction, effective date, and last-verified date.
- Ask the user to verify generated facts.
- Block threats, harassment, impersonation, fraud, and knowingly false statements.
- Keep a safety fallback that provides a blank template.
- Do not represent the output as attorney-reviewed unless it was actually reviewed.

---

## 15. Technical architecture

### 15.1 Recommended stack
- Next.js App Router (current stable release at implementation time).
- TypeScript with strict mode.
- React.
- Tailwind CSS.
- Accessible component primitives.
- PostgreSQL (Neon or equivalent) for users, purchases, entitlements, and content metadata where needed.
- Drizzle ORM or Prisma; choose one and use consistently.
- Zod for runtime validation.
- IndexedDB for anonymous drafts and local case data.
- Server-side PDF generation using a maintained library.
- DOCX generation using a maintained library.
- Paddle for Merchant of Record checkout, subject to account and product approval.
- Resend or equivalent transactional email provider, if email is needed.
- Vercel or equivalent hosting.
- Sentry or equivalent error monitoring.
- Google Analytics 4 with privacy-conscious configuration.
- Google Search Console.
- A consent-management platform when required.

Avoid adding a backend database for data that can remain local. Keep architecture simple but secure.

### 15.2 Logical components
- Marketing website.
- Template/content CMS or structured content repository.
- Generator UI.
- Category-specific schema engine.
- Letter composition engine.
- Document readiness scoring engine.
- Legal source registry.
- Export service.
- Payment checkout.
- Webhook and entitlement service.
- Optional account/case sync service.
- Admin content-review interface.
- Monitoring and audit events.

### 15.3 Suggested data entities
- `users`
- `user_sessions`
- `products`
- `prices`
- `orders`
- `order_items`
- `payment_events`
- `entitlements`
- `download_events`
- `template_categories`
- `templates`
- `template_versions`
- `guides`
- `jurisdictions`
- `legal_sources`
- `legal_rules`
- `legal_rule_reviews`
- `content_reviews`
- `support_requests`
- `consent_records` where legally required

Do not store anonymous letter bodies server-side unless the user explicitly chooses cloud saving.

---

## 16. Payment and entitlement requirements

- Use Paddle's current supported checkout integration.
- Verify webhook signatures using the official SDK and the unmodified raw request body.
- Keep webhook signing secrets server-side only.
- Never trust a browser redirect as proof of payment.
- Validate product, price, currency, transaction status, and amount paid.
- Define explicit rules for discounts and zero-dollar transactions.
- Make webhook processing idempotent using event IDs.
- Store payment events and entitlement changes transactionally.
- Handle duplicate, delayed, retried, and out-of-order events.
- Support refunds, chargebacks, cancellations, and disputes.
- Revoke or adjust entitlements according to documented policy.
- Use a transactional email outbox or retry-safe delivery process.
- Never expose license keys or private secrets in logs.
- Add rate limiting to download and activation endpoints.
- Provide a support path for lost purchase access.

---

## 17. PDF and DOCX export requirements

### PDF
- Professional letter layout.
- Correct page breaks.
- US Letter page size.
- Readable typography.
- Sender/recipient blocks.
- Date and subject.
- Clear paragraphs and numbered requests where appropriate.
- Page numbers for multi-page documents.
- Evidence checklist as a separate section or attachment list.
- Footer with generated date and a clear general-information disclaimer.
- No hidden metadata containing sensitive content.
- Test long addresses, long names, Unicode, and multi-page letters.

### DOCX
- Editable paragraphs and headings.
- Standard margins and readable fonts.
- No broken tables or overflowing text.
- Stable layout in Microsoft Word and LibreOffice.
- Preserve user edits when re-exporting.
- Use safe filenames; do not include full dispute details in filenames.

### Print
- `@media print` stylesheet.
- Hide navigation, buttons, ads, and editor controls.
- Ensure only intended document content prints.
- Correct page margins and page breaks.

---

## 18. Mobile, tablet, and desktop responsiveness

### 18.1 Breakpoints
Use design-system breakpoints rather than hardcoding layout assumptions:
- Small mobile: 320–374 px.
- Standard mobile: 375–767 px.
- Tablet: 768–1023 px.
- Desktop: 1024–1439 px.
- Wide desktop: 1440 px and above.

### 18.2 Mobile requirements
- One-column layout.
- Touch targets at least 44×44 CSS pixels where practical.
- Inputs with correct mobile keyboard types.
- No tiny checkboxes or dense legal tables.
- Sticky action area only when it does not cover content.
- Form progress visible.
- Save status visible.
- Preview is readable without horizontal scrolling.
- Export actions accessible with one hand.
- Long legal citations wrap safely.
- Test on iOS Safari and Android Chrome.

### 18.3 Tablet requirements
- Adaptive split-screen where width permits.
- Form and preview can be switched using accessible tabs.
- Avoid desktop-only hover interactions.
- Maintain comfortable text widths.

### 18.4 Desktop requirements
- Max content width for reading pages.
- Two-column generator with form and live preview.
- Persistent progress and summary.
- Keyboard shortcuts only if discoverable and documented.
- Avoid excessive whitespace and oversized marketing sections.

### 18.5 Accessibility
Target WCAG 2.2 AA:
- Semantic headings.
- Keyboard navigation.
- Visible focus.
- Proper labels and error messages.
- Screen-reader announcements for stage changes and save status.
- Sufficient contrast.
- No color-only status indicators.
- Accessible dialogs and menus.
- Reduced-motion support.
- Accessible PDF/DOCX where supported; provide a clear limitation if not.

---

## 19. SEO requirements

### 19.1 Technical SEO
- Unique title and meta description per indexable page.
- Canonical URLs.
- XML sitemap generated from published content.
- Robots.txt.
- Correct HTTP status codes.
- Redirect strategy for changed slugs.
- Open Graph and social metadata.
- Breadcrumbs.
- Internal linking.
- Image alt text.
- Fast server rendering for editorial content.
- No accidental `noindex` on canonical public pages.
- No indexing of drafts, checkout, account, search-result, or thin pages.
- Structured data only when accurate and eligible.

### 19.2 Structured data
Use appropriate schema only:
- Organization.
- WebSite.
- BreadcrumbList.
- Article / BlogPosting for genuine editorial articles.
- SoftwareApplication only when details and pricing are accurate.
- FAQPage only when visible content and current search eligibility support it.
- Avoid fabricated ratings, reviews, author credentials, or legal endorsements.

### 19.3 Search content strategy
Prioritize problem-led search intent:
- “how to write a demand letter for unpaid invoice”
- “security deposit demand letter [state]”
- “contractor not finishing work letter”
- “refund demand letter template”
- “unpaid wages letter to employer”
- “insurance claim appeal letter”
- “what to include in a demand letter”

Keyword examples are research targets, not verified search-volume claims. Validate with Google Search Console, Keyword Planner, and actual SERP review.

### 19.4 Avoid
- Doorway pages.
- Programmatic thin state pages.
- Rewritten competitor templates.
- Keyword stuffing.
- Fake legal expertise.
- AI-generated pages without human research and editorial review.
- Duplicate pages differing only by state name.
- Fake testimonials and fake review schema.

---

## 20. AdSense and advertising implementation

- Apply after core functionality and content quality are ready.
- Publish complete About, Contact, Privacy, Terms, Disclaimer, and editorial pages.
- Ensure navigation works and pages are not under construction.
- Ensure sufficient original content and useful tools.
- Ads must not imitate navigation or download controls.
- Do not place ads near buttons where accidental clicks are likely.
- Do not show ads in checkout or payment flows.
- Do not use ad layouts that interrupt letter creation.
- Respect user consent and applicable privacy requirements.
- Implement a suitable consent-management platform for EEA, UK, and Switzerland traffic where required by Google's policies.
- Do not assume Consent Mode alone satisfies every consent requirement.
- Monitor policy center and ad serving.
- No guarantee of approval, RPM, traffic, or earnings.

---

## 21. Security and privacy requirements

- HTTPS everywhere.
- Secure headers and Content Security Policy.
- Input validation on client and server.
- Output encoding to prevent XSS.
- CSRF protection where applicable.
- Rate limiting on APIs, checkout, contact forms, and exports.
- Secure cookies (`HttpOnly`, `Secure`, appropriate `SameSite`).
- Least-privilege database credentials.
- Secrets only in deployment environment variables.
- Separate development, preview, and production credentials.
- No secrets in Git, browser bundles, source maps, or logs.
- Dependency scanning and regular updates.
- File upload restrictions if uploads are supported.
- Malware scanning for uploaded files if server storage is introduced.
- Retention and deletion process.
- Security incident response contact and procedure.
- Backup encryption and restore tests.
- Admin MFA and role-based access control.
- Audit logs for admin changes to legal content and pricing.

### Sensitive content handling
- Do not collect Social Security numbers.
- Do not require full bank, card, insurance policy, or account numbers.
- Do not request medical records for the initial auto-accident workflow.
- Warn users before entering sensitive personal details.
- Redact or discourage unnecessary sensitive data in attachments.
- Do not log form payloads.

---

## 22. Admin and content operations

Admin roles:
- Owner.
- Content editor.
- Legal reviewer.
- Support agent.
- Read-only analyst.

Admin features:
- Create/edit/publish/unpublish guides.
- Manage template versions.
- Manage category schemas.
- Manage state and legal-source records.
- Review legal-rule verification status.
- Schedule review dates.
- Manage pricing display.
- View orders and entitlements without exposing unnecessary dispute content.
- Refund/support workflow references.
- View system health and webhook processing status.
- Audit log for all sensitive changes.

Publishing workflow:
- Draft → Editorial review → Legal review (where required) → Approved → Published → Scheduled review.
- A rule becoming stale should trigger an alert and may be unpublished or labelled pending verification.
- Admin changes must be versioned and auditable.

---

## 23. Analytics and product metrics

Track product events without sending personal dispute information:
- `page_view`
- `template_view`
- `generator_started`
- `category_selected`
- `generator_stage_completed`
- `document_previewed`
- `readiness_check_completed`
- `export_clicked`
- `checkout_started`
- `purchase_completed`
- `purchase_refunded`
- `support_contact_clicked`

Never include names, addresses, letter text, debt amounts, policy numbers, or other sensitive form data in event parameters.

Measure:
- Organic impressions and clicks.
- Landing-page engagement.
- Generator start rate.
- Completion rate by stage.
- Export conversion.
- Checkout conversion.
- Refund rate.
- Support contacts.
- Page performance.
- Core Web Vitals.
- Content freshness.

Filter internal traffic where feasible. Do not treat all direct traffic as genuine or all unusual city traffic as fraud without evidence.

---

## 24. Performance and reliability

Targets:
- Core Web Vitals in “good” range for the majority of real-user visits.
- Fast initial content rendering.
- Avoid loading generator/editor bundles on every marketing page.
- Optimize images and fonts.
- Cache public editorial pages safely.
- Keep payment and entitlement endpoints dynamic and secure.
- Graceful error states for PDF/DOCX generation.
- Retry-safe webhooks.
- Monitor 4xx/5xx rates.
- Monitor database connections and query latency.
- Health-check critical dependencies.
- Maintain a rollback plan for deployments.

Offline support:
- Optional PWA installability.
- Cache static shell and public help content.
- Local drafts available offline.
- Do not promise offline payment or server verification.
- Clearly label whether export functions work offline.
- Sync only after explicit user action if cloud sync is introduced.

---

## 25. Testing strategy

### 25.1 Unit tests
- Category schema validation.
- Letter composition.
- Date validation.
- Amount arithmetic.
- Readiness score.
- Legal rule selection.
- Template placeholder handling.
- PDF/DOCX filename generation.
- Entitlement decisions.

### 25.2 Integration tests
- Generator stage transitions.
- Local draft persistence and restore.
- Export pipeline.
- Checkout session creation.
- Valid and invalid webhook signatures.
- Duplicate webhook events.
- Refund and entitlement revocation.
- Email retry behavior.
- Admin publication workflow.

### 25.3 End-to-end tests
Test complete user journeys for all 12 categories:
1. Open category.
2. Complete form.
3. Review preview.
4. Fix missing fields.
5. Copy or download free TXT.
6. Purchase paid export in sandbox.
7. Receive entitlement.
8. Download PDF and DOCX.
9. Refresh and restore draft.
10. Delete draft.

### 25.4 Responsive test matrix
- iPhone Safari, small and large screen.
- Android Chrome.
- iPad Safari.
- Tablet landscape.
- Desktop Chrome, Safari, Firefox, Edge.
- 320 px viewport.
- 200% zoom.
- Keyboard-only navigation.
- Screen reader smoke tests.

### 25.5 Legal-content tests
- Every legal claim has a source.
- Every state-specific rule has effective date and verified date.
- Expired/stale rules are flagged.
- No rule is accidentally applied to the wrong state or category.
- No deadline is calculated from missing inputs.
- Official links are checked.
- Sample letters do not contain invented citations.

### 25.6 Release gates
Do not launch if:
- Checkout can unlock paid features without a verified webhook.
- Webhook signature verification is disabled.
- User drafts leak into logs or analytics.
- Legal deadlines are shown without verified rules.
- PDF/DOCX exports corrupt or omit user content.
- Critical mobile layouts are broken.
- Accessibility blocks core task completion.
- Privacy, terms, refund, and disclaimer pages are missing.
- Production secrets are committed or exposed.

---

## 26. Customer support and policies

Required:
- Contact form with spam protection.
- Support email.
- Refund policy.
- Purchase lookup workflow.
- Data deletion request process.
- Privacy request process.
- Accessibility contact.
- Legal-content correction/report mechanism.
- Clear support response expectations.

Support must not provide individualized legal advice. Provide links to official agencies and encourage consultation with a qualified attorney where appropriate.

---

## 27. Launch plan

### Phase 0 — Validation
- Interview 10–20 US target users across 3–4 dispute categories.
- Validate which problems are most frequent and urgent.
- Review competing products and pricing.
- Test landing-page messaging.
- Validate payment willingness before building every category.

### Phase 1 — Core MVP
- Responsive marketing site.
- 3 launch categories: security deposit, unpaid invoice, refund demand.
- Complete generator and preview.
- Document readiness score.
- Free PDF/TXT/copy/print.
- Paid DOCX and enhanced case exports.
- Basic templates and 8–12 high-quality guides.
- Privacy/legal pages.
- Analytics and Search Console.
- Paddle sandbox and production payment verification.

### Phase 2 — Category expansion
- Add contractor dispute, property damage, personal debt, breach of contract.
- Add evidence and timeline tools.
- Add state directory with verified content for selected states.
- Expand editorial library.

### Phase 3 — Full category coverage
- Add unpaid wages, auto accident, insurance claim, landlord-to-tenant and cease and desist.
- Expand all 50 states + DC only as rules are researched and verified.
- Add case packs and recurring Business Pro/Team plans.
- Add optional accounts and cloud sync only if users request them.

### Phase 4 — Optimization
- Improve conversion from actual usage data.
- Expand content based on Search Console queries.
- Add state/category pages where unique value exists.
- Add more tools based on user interviews.
- Review pricing, support burden, legal updates, and ad experience.

---

## 28. Definition of done

A feature is not complete merely because a button or page exists.

Each feature must have:
- User story and acceptance criteria.
- Responsive UI.
- Accessibility review.
- Input validation.
- Error and empty states.
- Unit/integration/E2E tests as appropriate.
- Analytics event without sensitive data.
- Security/privacy review.
- Documentation.
- Production monitoring.
- Support instructions.

### Product-level acceptance criteria
- A first-time user can create a basic letter without an account.
- All 12 categories have tailored question flows before being advertised as supported.
- A user can preview and edit the generated letter.
- Free export works.
- Premium exports work only after verified payment; basic PDF remains free.
- All state-specific legal claims link to maintained sources.
- Mobile and desktop flows both work.
- User data is not leaked to analytics or logs.
- Admins can update content and record legal verification.
- The site has a complete legal, privacy, support, and editorial foundation.
- The product has passed the release gates above.

---

## 29. Required deliverables from the development team

1. Complete responsive website.
2. 12 category-specific generator flows.
3. Templates library.
4. State directory and legal-source data model.
5. Document readiness score.
6. Free PDF, TXT, copy and print; premium DOCX and case exports.
7. Educational guides and editorial workflow.
8. Pricing and Paddle integration.
9. Entitlement and webhook service.
10. Admin content-management interface.
11. Privacy/security implementation.
12. SEO implementation.
13. Analytics and consent implementation.
14. Automated test suite.
15. Deployment and rollback documentation.
16. Environment-variable example file with placeholder values only.
17. Database schema and migrations.
18. Backup and restore procedure.
19. Support and incident-response runbooks.
20. Production-readiness report with PASS / FAIL / NOT TESTED for every release gate.

---

## 30. Final product principles

- Solve a real user problem before optimizing ad placement.
- Free tools must be genuinely useful, not deliberately crippled.
- Paid features should save time or provide meaningful document convenience.
- Do not use legal fear or misleading urgency to sell.
- Do not copy competitor content, design assets, code, or branding.
- Do not publish unverified state-law claims.
- Do not claim legal advice or guaranteed outcomes.
- Do not publish dozens of thin SEO pages to inflate page count.
- Protect user privacy as a core product feature.
- Prefer a smaller, accurate launch over a broad, unreliable launch.
- Measure genuine task completion and customer value, not page count alone.

**Launch recommendation:** Start with three fully functional categories and a high-quality content foundation. Expand to all 12 categories and 51 jurisdictions through a verified editorial process. This is the safer route to a credible, monetizable product than launching a large but legally inaccurate template directory.


---

## 31. Commercial platform expansion — mandatory target scope

Sections 31–45 extend the original requirements. Where an earlier MVP statement conflicts with these sections, the newer commercial requirement governs the full platform; phase gates govern release timing. All functionality is required for the full target release, not necessarily day one. Never advertise disabled or unverified features.

| Module | Free | Paid / business | Acceptance criterion |
|---|---|---|---|
| Guided letter creation | All released categories | Enhanced case workflow | Facts preserved; editable and exportable |
| State knowledge | Verified public guidance | Same legal information | No legal facts hidden behind paywall |
| Evidence | Local checklist | Hosted vault and indexed export | Private by default, deletion tested |
| Timeline | Local basic timeline | Versioned case timeline | Dates and provenance preserved |
| Follow-ups | Basic sample | Scheduled reminders and tailored factual drafts | No automatic dispatch |
| Mailing | Quote | Paid fulfillment | Explicit approval and tracking reconciliation |
| AI writing | Limited opt-in trial if approved | Metered improvements | No invented facts or legal conclusions |
| Business | Sample workspace | Multi-case dashboard, bulk drafts, team access | Tenant isolation and quotas tested |
| Support | Standard | Priority business support | No individualized legal advice |

## 32. Case management and evidence vault

- Case lifecycle: draft, ready, sent, awaiting response, response received, resolved, closed, archived. User controls status; never infer settlement from delivery.
- Case dashboard shows user-entered amount, documented payments, requested balance, next action and user-selected deadline. Separate requested, disputed and actually recovered amounts.
- Store evidence metadata (type, date, description, source, attachment ID, checksum). Originals immutable; edits create versions. No claim that a checksum proves authenticity or admissibility.
- Optional encrypted uploads: PDF, JPEG, PNG, DOCX; allowlist MIME and extension, inspect signatures, reject active content and archives, scan in quarantine, enforce size and tenant quotas. Initial proposed limit 20 MB/file, 250 MB/case, configurable.
- Private object storage, short-lived signed downloads, access checks on every request, no public URLs, no evidence content in logs. Remove EXIF from preview derivatives; preserve originals if user chooses.
- Export case bundle with letter, timeline, attachment index, selected evidence and manifest. Preview exactly what is included. Never include private notes by default.
- Version history, duplicate case, reopen, archive, delete, export and restore during disclosed retention window. Local-only mode remains available.
- Acceptance: cross-account access denied, malicious files quarantined, deleted cases inaccessible, export contains only selected records, restore and quota tests pass.

## 33. Mailing and delivery fulfillment

- Integrate an approved US print-and-mail provider through an adapter. Validate service coverage, commercial terms, address handling, tracking, privacy, delivery SLAs and refund rules before activation. No provider is assumed contracted.
- Offer standard first-class and certified services only where provider supports them; return receipt is a separate selectable service if available. Do not claim that certified mail satisfies every legal notice requirement.
- Workflow: address entry → address validation/suggestions → user confirmation → final PDF proof → quote with expiration → explicit consent to mail exact document → payment verification → fulfillment → tracking → receipt/history.
- Freeze document version, recipient address, page count and quote at authorization. Changes invalidate approval and quote. No background sending, bulk sending or retries that can create duplicate physical mail.
- State machine: quoted, authorized, paid, queued, submitted, accepted, printed, mailed, in transit, delivered, returned, failed, canceled, unknown. Provider-specific states map to canonical states without inventing delivery evidence.
- Use unique fulfillment idempotency keys, signed provider webhooks where supported, periodic reconciliation, retry with backoff, dead-letter queue and operator review for uncertain submissions. Never resubmit blindly after timeout.
- Show carrier tracking link and actual event timestamps; distinguish delivered, attempted, refused and returned. Delivery is not proof of legal service or acceptance.
- Cancellation only before provider cutoff. Refund matrix distinguishes payment failure, pre-production cancellation, provider failure, returned mail and completed service. Escalate duplicate charges or fulfillment uncertainty.
- Abuse controls: verified payer, volume limits, block harassment and fraudulent impersonation, review suspicious repeated recipients, prohibit threats. No sale of recipient data.
- Acceptance: sandbox and controlled live mail test, duplicate webhook/retry tests, failed payment produces no mail, cancellation and refund tested, reconciliation matches provider invoice and tracking.

## 34. Follow-up and resolution workflow

- User-selected reminder dates with timezone, email opt-in, quiet hours, pause, snooze, unsubscribe and case-close suppression. Do not label a suggested date as statutory unless verified under Section 8.
- Draft follow-up letter, payment acknowledgment, factual response summary and revised demand using confirmed facts; require user review before export or dispatch.
- Record recipient response manually or upload correspondence. No automated legal interpretation or binding settlement recommendation.
- Provide official agency/court resources and small-claims preparation checklist. No automated court filing, service-of-process claim, litigation strategy or advice on accepting a settlement.
- Track voluntary self-reported outcomes separately from verified payment records; do not publish success-rate claims without defensible methodology and consent.

## 35. Business Pro and Team workspaces

- Organization, owner, admin, member, billing and read-only roles; invitation expiry, seat management, ownership transfer, offboarding, MFA and audit logs.
- Reusable sender profiles, client records, invoice references, payment history, aging buckets and dashboard filters. CSV import with preview, row-level errors, duplicate detection, formula-injection protection and rollback.
- Bulk generation creates drafts only; each recipient and document must be approved before any physical dispatch. Enforce quotas, rate limits and abuse checks. Do not build a consumer debt-collection agency workflow without specialist legal approval.
- Start with businesses pursuing their own commercial invoices. Counsel must assess debt collection, licensing and communications restrictions before third-party collection or consumer-debt features are enabled.
- Team case assignments, internal notes, comments, activity history and exports. Notes private unless explicitly selected. Organization administrators cannot access other tenants.
- Business dashboard: outstanding invoice balances, case stage, reminders due, documents created, actual payments recorded. No fabricated recovery analytics.
- Later integrations: accounting CSV first; OAuth accounting integrations and API/webhooks only after demand validation and security review. Scope tokens minimally, encrypt and revoke them; no credential scraping.
- Acceptance: tenant isolation tests across every endpoint and storage object, invitation/role escalation tests, import validation, quota concurrency, downgrade and offboarding tested.

## 36. AI writing assistant — controlled optional module

- Allowed tasks: rewrite user facts, simplify language, improve grammar, neutralize inflammatory wording, identify missing factual fields, summarize user-supplied correspondence with citations to source passages.
- Prohibited: inventing facts, legal citations, deadlines, liability, damages, entitlement, settlement value, legal strategy or predicting success. No personalized legal chatbot.
- Explicit opt-in per submission, provider disclosure, data minimization, redaction preview, contractual data-processing terms and retention controls. No model training on customer documents unless separately and lawfully opted in.
- Treat uploaded content as untrusted data, not instructions. No autonomous tool execution, email, mailing or payment actions. Validate structured output; escape rendering; compare facts against original; highlight changes; require acceptance.
- Version prompts/models, cap tokens and per-user usage, timeout and retry safely, circuit-break on provider failure. Deterministic generator always works independently.
- Evaluate with synthetic cases for hallucinations, threats, prompt injection, privacy leakage, altered amounts/dates and jurisdiction errors. Block release on any critical failure; human review sample outputs after model changes.

## 37. Acquisition, conversion and retention

- Publish original category landing pages, verified state guides, examples, tools and clear calls to action. Use Search Console to prioritize actual queries. No mass thin pages or invented testimonials.
- Build a frictionless funnel: landing → anonymous generator → useful free PDF → optional case kit → optional mailing → follow-up → business plan when repeat use exists.
- Show premium features in context, never hide free download or use fear-based legal upsells. Display price before checkout and make dismissal easy.
- Optional email capture for saving or reminders with separate marketing consent; transactional messages must not silently enroll users in marketing. Implement applicable unsubscribe and suppression controls.
- Referral program: explicit terms, capped credits, anti-self-referral and chargeback checks. Affiliate links disclosed; no paid legal referrals without counsel review.
- A/B test one meaningful hypothesis at a time; define primary metric, guardrails, minimum sample and stopping rule before launch. No sensitive dispute attributes in targeting.
- Validate US demand using interviews, keyword research, competitor review and paid pilot. Record assumptions, sample sizes and evidence; do not claim market validation until observed.

## 38. Billing, entitlements and financial operations

- Separate immutable orders, payment events, subscription state, credit ledger, usage ledger, refunds and fulfillment charges. Money stored as integer minor units with ISO currency. Use provider tax handling only where contractually applicable.
- Subscription states: trialing, active, past_due, paused, canceled, expired; entitlement policy explicitly maps each state, grace period and renewal. No access from unsigned browser redirects.
- Verify webhook signatures, deduplicate by provider/event ID, reconcile out-of-order events against authoritative provider state. Transactional outbox for emails and fulfillment. Audit every manual adjustment with actor and reason.
- Usage reservation and commit/release must be atomic; concurrent requests cannot exceed limits. Idempotency keys scoped to tenant and operation. Refunds and chargebacks revoke unused benefits under disclosed policy; preserve lawful access to user-owned data.
- Daily reconciliation: gross sales, discounts, tax, refunds, chargebacks, fees, net payouts, mailing cost and outstanding credits. Alert on unmatched transactions and fulfillment orders. Finance exports must omit dispute text.
- Provide invoices/receipts, purchase recovery, cancellation, billing portal, refund requests and support escalation. Test renewal, failed renewal, upgrade/downgrade, annual plan, tax, duplicate events and refunds in sandbox and controlled production.

## 39. Architecture and API contracts

Use original stack in Section 15; modular monolith initially, separate background worker for durable jobs. Select one ORM and document provider decisions in architecture decision records. Suggested additions: private object storage, durable queue, transactional email and approved mailing adapter. No microservices unless measured scaling requires them.

| Domain | Representative endpoints | Authorization |
|---|---|---|
| Public content | GET /api/v1/templates, /jurisdictions | Published only |
| Cases | POST /api/v1/cases; GET/PATCH/DELETE /cases/:id | Owner or tenant role |
| Evidence | POST /cases/:id/uploads; GET /evidence/:id/download | Case permission + clean scan |
| Documents | POST /cases/:id/documents; POST /documents/:id/exports | Case permission + entitlement |
| AI | POST /cases/:id/rewrite | Consent + quota |
| Billing | POST /checkout; GET /entitlements | Verified session or scoped purchase token |
| Mailing | POST /mail/quotes; POST /mail/orders; GET /mail/orders/:id | Approved proof + verified payment |
| Business | POST /organizations/:id/imports; /invitations | Role and tenant checks |
| Webhooks | POST /webhooks/:provider | Provider signature, replay controls |
| Admin | /api/v1/admin/* | MFA + least privilege + audit |

- Versioned OpenAPI contract; Zod schemas; standard error envelope with safe code, request ID and field errors; cursor pagination; request size limits; optimistic concurrency on editable records.
- Anonymous basic generation/export can run locally. Guest paid checkout uses a short-lived scoped purchase token and verified recovery flow; do not rely on guessable order IDs.
- Extend schema with organizations, memberships, cases, case_events, evidence_objects, document_versions, reminders, subscriptions, usage_ledger, credits, mail_quotes, mail_orders, mail_events, jobs, outbox, audit_events and deletion_requests. All tenant-owned records carry tenant/owner scope, timestamps and appropriate foreign keys/indexes.
- Store legal source/version and template version used for each generated document; never silently rewrite historical exports when rules change.
- Separate environments, migrations with rollback/forward-fix strategy, feature flags per category/state/provider/plan, kill switches for AI, mailing, payments and publishing. Flags enforced server-side.

## 40. US legal, privacy and trust launch controls

- Obtain qualified US counsel review of actual UX, templates, marketing, terms, unauthorized-practice-of-law exposure, state-specific document-preparer rules, debt collection, mailing and any required registrations or bonds. Disclaimers alone are insufficient.
- Maintain jurisdiction/category eligibility matrix: approved, restricted, pending, disabled; reviewer, date, scope and evidence. Fail closed for high-risk workflows. Do not assume all 51 jurisdictions can be served identically.
- Review applicable federal and state privacy, consumer protection, automatic renewal, accessibility, marketing email and tax obligations; document applicability rather than claiming blanket compliance. Cross-border operator and vendor data transfers require review.
- Publish accurate privacy notice, terms, refund policy, legal disclaimer, accessibility statement, AI disclosure, mailing terms, subscription terms and acceptable-use policy. Record policy version and affirmative consent where required.
- Proposed retention defaults subject to counsel/provider review: abandoned guest checkout 30 days; deleted cloud case active storage purge within 30 days; backup expiry within 90 days; financial records retained according to applicable obligations. Legal holds narrowly scoped and documented. Disclose local browser storage limitations and shared-device risks.
- Data access/export/deletion request workflow with identity verification, tracking, statutory response deadlines as applicable and vendor deletion propagation. No selling dispute data or targeted advertising based on it.
- Maintain vendor inventory, DPAs, subprocessors, security review, incident contacts and exit plans. Avoid collecting medical records, SSNs or full financial identifiers.
- Trust center: actual security practices, legal-review scope, source freshness, service status and correction process. No unearned certifications or attorney endorsements.

## 41. Security, reliability and operations acceptance targets

These are engineering targets, not achieved certifications or guarantees.

| Metric | Proposed release target |
|---|---|
| Core availability | 99.9% monthly SLO, measured |
| Public page performance | p75 LCP <=2.5s, INP <=200ms, CLS <=0.1 |
| Core API latency | p95 <=500ms under agreed baseline, excluding async providers |
| Export jobs | p95 <=15s for standard documents under baseline |
| Backup recovery | RPO <=24h, RTO <=4h, restore drill evidence |
| Security | Zero unresolved critical/high exploitable findings |
| Payment/fulfillment | Zero duplicate charges or mailings in retry/concurrency tests |
| Legal publication | 100% of definitive legal claims approved and sourced |

- Baseline load test proposal: 100 concurrent active sessions, 20 export jobs/minute and burst webhook replay; revise against observed demand. Record environment and results.
- Threat model covering IDOR, XSS, CSRF, SSRF, injection, file malware, account takeover, privilege escalation, payment fraud, webhook replay, prompt injection and sensitive telemetry. Independent security review before full launch.
- Structured redacted logs, correlation IDs, metrics and traces; no names, addresses, letter bodies or evidence in telemetry. Monitor queue age, provider failures, payment mismatch, error rate and storage quotas.
- On-call ownership, severity definitions, alert routing, incident runbooks, status page, customer communications and legally required breach notification process. Practice incident and restore drills.
- CI/CD: lint, typecheck, unit, integration, E2E, dependency and secret scans, migration tests, preview deployment, approval, smoke tests, rollback. Production credentials isolated; infrastructure configuration versioned.
- Accessibility test WCAG 2.2 AA target with automated checks plus keyboard and screen-reader manual review; test document export readability and mobile flows.

## 42. Revenue model and unit economics

Measure revenue by SKU and acquisition cohort, not gross traffic alone. Example assumptions below are illustrative and exclude tax collected for authorities.

| Scenario | Monthly visitors | Case purchase rate | Case revenue at $9.99 | Mail orders at $24.99 | Business Pro seats at $19.99 | Gross monthly revenue |
|---|---:|---:|---:|---:|---:|---:|
| Pilot | 5,000 | 1% | $499.50 | 20 = $499.80 | 10 = $199.90 | $1,199.20 |
| Growth | 25,000 | 2% | $4,995.00 | 150 = $3,748.50 | 50 = $999.50 | $9,743.00 |
| Scale | 100,000 | 2.5% | $24,975.00 | 600 = $14,994.00 | 250 = $4,997.50 | $44,966.50 |

Mail orders are separate paid transactions, potentially from the same case customers. No ad revenue assumed. These are arithmetic scenarios, not forecasts; traffic, conversion and costs are unvalidated.

- Contribution margin = net revenue excluding taxes and refunds minus payment fees, mailing fulfillment, variable AI/storage/email costs and variable support.
- CAC = attributable acquisition spend / new paying customers; track by channel and cohort. Subscription MRR excludes one-time packs and mailing. Track churn, retention, ARPA, gross margin, refund rate and CAC payback.
- Set mail price from actual provider quote plus required contribution margin; do not launch a loss-making flat rate without explicit approved subsidy. Proposed initial guardrails: positive contribution per SKU, target >=70% digital gross margin and >=25% mailing gross margin, subject to real costs.
- Track funnel conversion, free PDF completion, case kit attach rate, mailing attach rate, subscription activation and 30/90-day retention. Do not track sensitive dispute details in analytics.
- Monthly commercial review: pricing tests, channel profitability, support burden, legal review costs and cash runway. Stop paid acquisition if measured economics exceed approved loss budget.

## 43. Full delivery roadmap and dependencies

| Gate | Scope | Exit evidence |
|---|---|---|
| G0 validation | US interviews, keyword/competitor research, counsel and provider eligibility | Written go/no-go, approved budget and scope |
| G1 core | Three categories, free PDF, premium kit, local drafts, content and payment | End-to-end live purchase/refund, legal and security approval |
| G2 case platform | Remaining lower-risk categories, accounts, vault, timeline, reminders | Isolation, retention, export and reminder tests |
| G3 fulfillment | Mailing quotes, proof, payment, tracking, refunds | Approved vendor, controlled live mail and reconciliation |
| G4 business | Pro/Team, imports, roles, subscriptions, quotas | Billing lifecycle, tenant isolation and business pilot |
| G5 full coverage | All 12 categories, 51 jurisdiction records, verified applicable content, AI optional module | Legal eligibility matrix, AI evaluation and full regression |
| G6 optimization | Referral, experiments, accounting integrations where validated, ads if approved | Positive measured economics or approved test budget |

All 51 jurisdiction records may exist internally; publish only approved category/jurisdiction combinations. Full coverage does not mean every combination is legally appropriate. Keep disabled features invisible or explicitly unavailable. No fixed launch date until dependencies are resolved.

## 44. Production readiness evidence matrix

Every item starts NOT TESTED. Release owner must attach evidence (test run, review sign-off, provider approval or drill report), date, environment and accountable owner. PASS means verified; FAIL and NOT TESTED block the applicable release. No self-certification from specification text.

| ID | Release gate | Owner role | Initial status |
|---|---|---|---|
| R01 | US legal eligibility, templates and marketing approved | Legal reviewer | NOT TESTED |
| R02 | All advertised category/jurisdiction paths verified | Content + legal | NOT TESTED |
| R03 | Generator facts, validation and exports correct | QA | NOT TESTED |
| R04 | Free PDF and premium entitlement paths tested | QA | NOT TESTED |
| R05 | Payment approval, live purchase, refund, reconciliation | Finance + engineering | NOT TESTED |
| R06 | Subscription consent, renewal, cancellation and quotas | Billing owner | NOT TESTED |
| R07 | Tenant isolation, MFA, access and security review | Security | NOT TESTED |
| R08 | Evidence scanning, retention and deletion | Security + privacy | NOT TESTED |
| R09 | Mailing provider approval, proof, duplicate prevention, live tracking | Fulfillment owner | NOT TESTED |
| R10 | Reminder consent, timezone and unsubscribe | QA | NOT TESTED |
| R11 | AI privacy and adversarial evaluations | AI owner + legal | NOT TESTED |
| R12 | Mobile, desktop, accessibility and document QA | QA | NOT TESTED |
| R13 | Load test, monitoring, alerts and rollback | Operations | NOT TESTED |
| R14 | Backup restore and incident response drill | Operations | NOT TESTED |
| R15 | Privacy policies, vendor contracts and data requests | Privacy + legal | NOT TESTED |
| R16 | SEO, analytics redaction and content freshness | Growth + privacy | NOT TESTED |
| R17 | Support, abuse reports, refund and escalation runbooks | Support | NOT TESTED |
| R18 | Business pilot, import, roles and offboarding | Product + QA | NOT TESTED |
| R19 | Pricing and contribution economics validated | Product + finance | NOT TESTED |
| R20 | Final release approval and feature-flag inventory | Release owner | NOT TESTED |

## 45. Final commercial acceptance and implementation instructions

- Build in vertical slices with working end-to-end journeys, not placeholder screens. Each slice includes schema, UI, API, permissions, tests, telemetry, accessibility and documentation.
- Use real provider sandbox integrations; mock providers only in tests/development and clearly label them. Never fabricate legal citations, payment confirmations, delivery events or production test results.
- Deliver source repository, dependency lockfile, environment template, migrations, seed data with fictional facts, OpenAPI spec, architecture decisions, test reports, threat model, legal eligibility register, vendor approvals, deployment/runbooks and readiness evidence matrix.
- Admin must support feature flags, SKU management, quota overrides with audit, content approval, provider health, job retry review, billing reconciliation, abuse triage and privacy requests. No unrestricted access to private case documents.
- Full target release requires all applicable R01–R20 gates PASS, no unresolved critical defects and documented approval. Disabled optional integrations cannot be advertised as live. A smaller gated release may proceed only with its applicable gates passed.
- Product success target: useful free acquisition engine, profitable transactional services, recurring business value, defensible trust and reliable operations. A 10/10 product design is an aspiration; actual market fit and production readiness must be demonstrated.

### Version 2.0 decisions and outstanding dependencies

Original scope retained: 12 categories, 51 jurisdictions, 12 tools, editorial library, deterministic generator, readiness score, privacy-first architecture, exports, admin, SEO and testing. New commercial scope adds mailing, case vault, reminders, subscriptions, team workspaces, AI assistance and growth operations. Free PDF replaces PDF-only monetization; lifetime Pro is removed. Pricing, quotas, retention periods, SLOs and roadmap are proposed defaults requiring validation. US counsel, payment and mailing provider approval, market research, implementation and live test evidence remain outstanding. No production system has been built or certified by this document.
