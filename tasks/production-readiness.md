# DemandLetterKit — production readiness

Legend: `[ ]` not tested · `[x]` verified with evidence attached · `[!]` failed.
A gate only moves to `[x]` when a test run, review sign-off, provider approval or
drill report is linked below it. Specification text is not evidence (spec §44).

## Current state

Scaffold only. No release gate may be marked done.

---

## Release evidence matrix (spec §44)

| ID | Gate | Owner | Status | Evidence |
|---|---|---|---|---|
| R01 | US legal eligibility, templates and marketing approved | Legal reviewer | `[ ]` | |
| R02 | All advertised category/jurisdiction paths verified | Content + legal | `[ ]` | |
| R03 | Generator facts, validation and exports correct | QA | `[ ]` | |
| R04 | Free PDF and premium entitlement paths tested | QA | `[ ]` | |
| R05 | Payment approval, live purchase, refund, reconciliation | Finance + eng | `[ ]` | |
| R06 | Subscription consent, renewal, cancellation and quotas | Billing owner | `[ ]` | |
| R07 | Tenant isolation, MFA, access and security review | Security | `[ ]` | |
| R08 | Evidence scanning, retention and deletion | Security + privacy | `[ ]` | |
| R09 | Mailing approval, proof, duplicate prevention, live tracking | Fulfilment | `[ ]` | |
| R10 | Reminder consent, timezone and unsubscribe | QA | `[ ]` | |
| R11 | AI privacy and adversarial evaluations | AI owner + legal | `[ ]` | |
| R12 | Mobile, desktop, accessibility and document QA | QA | `[ ]` | |
| R13 | Load test, monitoring, alerts and rollback | Operations | `[ ]` | |
| R14 | Backup restore and incident response drill | Operations | `[ ]` | |
| R15 | Privacy policies, vendor contracts and data requests | Privacy + legal | `[ ]` | |
| R16 | SEO, analytics redaction and content freshness | Growth + privacy | `[ ]` | |
| R17 | Support, abuse reports, refund and escalation runbooks | Support | `[ ]` | |
| R18 | Business pilot, import, roles and offboarding | Product + QA | `[ ]` | |
| R19 | Pricing and contribution economics validated | Product + finance | `[ ]` | |
| R20 | Final release approval and feature-flag inventory | Release owner | `[ ]` | |

---

## G1 — Core release (three categories)

### Foundation
- [x] Next.js + TypeScript strict + Tailwind scaffold
- [x] Brand tokens from the official mark; logo, favicon and Apple icon wired
- [x] Marketing chrome: header, footer, mobile drawer, skip link
- [x] Home, pricing, templates, tools, about, contact pages
- [x] Policy shells published as visible drafts with `noindex`
- [x] `robots.txt`, `sitemap.xml`, `/api/v1/health`
- [ ] Automated tests (unit, integration, E2E)
- [ ] CI: lint, typecheck, test, dependency and secret scan
- [ ] Error monitoring and a 404/500 alert route

### Generator
- [x] Stage 1 category selection with local draft persistence
- [ ] Stage 2 jurisdiction and parties, with a visible export-preview of fields
- [ ] Stage 3 facts and demand, per-category Zod schema
- [ ] Stage 4 review: live preview, missing-information checklist, tone
- [ ] Stage 5 export
- [ ] Date, amount and contradiction validation
- [ ] Autosave, refresh restore, explicit delete, leave warning

### Content and scoring
- [ ] Letter composition engine for the three launch categories
- [ ] Document Readiness Score (deterministic, unit-tested, documented weights)
- [ ] Three template pages with fictional examples and required-information lists
- [ ] 8–12 launch guides with sources, author and review date

### Export
- [ ] US Letter PDF with page numbers, evidence list and disclaimer footer
- [ ] TXT, copy and print (print stylesheet hides chrome)
- [ ] DOCX behind entitlement controls
- [ ] Long names, long addresses, Unicode and multi-page regression fixtures

### Payments
- [ ] Paddle sandbox products and prices
- [ ] Webhook signature verification on the raw body
- [ ] Idempotent event storage and transactional entitlements
- [ ] Refund and chargeback handling
- [ ] No feature unlock from a browser redirect

### Launch blockers (spec §25.6)
- [ ] Checkout cannot unlock anything without a verified webhook
- [ ] No draft content in logs, analytics or error reports
- [ ] No legal deadline shown without a verified rule
- [ ] Exports never drop or corrupt user content
- [ ] Core mobile flows unbroken; accessibility does not block task completion
- [ ] Privacy, terms, refund and disclaimer approved by counsel
- [ ] No secrets in the repository or client bundle

---

## G2 — Case platform

- [ ] Accounts: magic link, verification, session revocation, deletion, export
- [ ] Cases CRUD with owner scope on every query
- [ ] Evidence vault: MIME allowlist, magic-byte inspection, quarantine scan,
      20 MB/file and 250 MB/case quotas, signed short-lived downloads
- [ ] Timeline and version history; originals immutable
- [ ] Reminders with timezone, quiet hours, pause and unsubscribe
- [ ] Retention jobs with documented schedules

## G3 — Mailing fulfilment

- [ ] Approved print-and-mail provider, coverage and pricing confirmed
- [ ] Quote → proof → explicit consent → paid → submitted state machine
- [ ] Idempotency keys; no blind resubmit after timeout
- [ ] Signed provider webhooks plus periodic reconciliation
- [ ] Cancellation before cutoff; refund matrix tested
- [ ] Controlled live mail test and tracking reconciliation

## G4 — Business

- [ ] Organizations, memberships, roles, invitation expiry, offboarding, MFA
- [ ] Tenant isolation tests across every endpoint and stored object
- [ ] CSV import with preview, row errors, duplicate detection, formula-injection
      protection and rollback
- [ ] Usage reservation and commit/release atomic under concurrency
- [ ] Subscription lifecycle: trial, past_due, paused, canceled, expired

## G5 — Full coverage

- [ ] All twelve categories live with tailored flows
- [ ] Legal rule records for 51 jurisdictions with source, effective date,
      verified date and next review
- [ ] Jurisdiction/category eligibility matrix with fail-closed behaviour
- [ ] AI module (optional) with opt-in, redaction preview and adversarial tests

---

## Verification commands

```bash
npm run typecheck
npm run lint
npm run build
```

Every command currently passes. Pass status is not a release gate.
