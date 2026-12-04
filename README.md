# LegalLetterHub

Guided legal-letter generator for US consumers and small businesses.
Document-preparation assistance and general legal information — **not a law firm,
not legal advice, no promised outcomes**.

The authoritative product specification lives at
[`LegalLetterHub_Production_Ready_SaaS_v2.md`](./LegalLetterHub_Production_Ready_SaaS_v2.md).
Read it before changing product behaviour; sections are referenced throughout the
code comments (for example `spec §5`, `spec §40`).

## Status

| Area | State |
|---|---|
| Marketing site (home, pricing, templates, tools, about, contact) | Built |
| Policy pages (privacy, terms, disclaimer, cookies, refund, editorial, legal review, accessibility) | Draft copy, labelled as pending counsel review, `noindex` |
| Generator stages 1–5 (situation, parties, facts, review, export) | Built; local drafts with autosave |
| Letter composition, validation, readiness score | Built, deterministic and unit-tested |
| Free export: copy, print, TXT, basic PDF | Built in the browser; no watermark or signup |
| Paid DOCX / case documents | Not built — no checkout or entitlement |
| Payments, mailing, accounts, evidence vault | Not started |
| State legal content | Not started — no state rule ships, so `legalSourceVersion` is `none` |

Nothing here is launch-ready. The release gates in
[`tasks/production-readiness-tasks.md`](./tasks/production-readiness-tasks.md) all begin
`NOT TESTED`, and the specification is explicit that specification text is not
evidence of readiness.

## Stack

- Next.js 16 (App Router, Turbopack, Cache Components, Partial Prefetching)
- React 19, TypeScript strict
- Tailwind CSS 4 with brand tokens in `app/globals.css`
- Zod for runtime validation
- lucide-react for icons
- Vitest for unit tests (Node environment, `@` alias)
- `idb` for IndexedDB (license cache)
- `@noble/ed25519` for Ed25519 JWT signing/verification
- Intended next: Postgres (Neon) + Drizzle, Paddle, server-side DOCX

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # Vitest unit suite
npm run test:watch
npm run typecheck    # tsc --noEmit
npm run lint
npm run build
```

Environment variables are documented in `.env.example`. Nothing in the current
build requires them.

## Generator behaviour

- **Deterministic, no AI.** `lib/letter/compose.ts` frames only the facts the
  writer entered. There is no model call, no inferred fact and no state rule.
- **Validation before progress.** `lib/letter/schema.ts` holds one Zod schema per
  launch category, with date-order, amount and required-field checks.
- **Local by default.** Drafts live in `localStorage` (v2, migrated from v1) and
  autosave after 500 ms. The only network call in the editor is
  `POST /api/v1/letters/preview`, which composes the preview from facts and does
  not log the body.
- **Readiness, not merit.** The Document Readiness Score measures completeness
  only; its copy says so and the weights are published in
  `lib/letter/readiness.ts`.
- **Free means free.** Copy, print, TXT and a basic PDF are complete and
  unwatermarked. The PDF uses standard Helvetica faces, so it maps typographic
  punctuation and replaces characters outside WinAnsi with `?`; TXT keeps the
  original Unicode. DOCX is deliberately absent until checkout and entitlement
  exist, and the UI says so.
- **No trackers.** The editor loads no analytics or ad scripts; the network log
  shows only same-origin assets and the preview request.

## License key system

- **Four tiers:** Free, Premium Case Kit ($9.99 once, 90 days), Case Plus ($19.99 once, 90 days hosted), Business Pro ($19.99/mo, per seat).
- **Ed25519-signed JWTs** — keys are `LLH-XXXXX-XXXXX-XXXXX-XXXXX`; server signs, client verifies with `@noble/ed25519`.
- **IndexedDB cache** (`legalletterhub_db`) stores the token + payload with `lastSeenAt` for clock-rollback protection.
- **`useLicense` hook** loads cache, verifies signature, updates `lastSeenAt`, returns `LicenseState`.
- **`LicenseKeyEntry` component** — paste key, activate, show active plan + expiry, deactivate.
- **`PlanGuard` / `PlanBadge`** — gate content by minimum plan tier; show current plan in UI.
- **Entry points:** Pricing page, Account page, Generator Export step.
- **No PII in token** — only plan tier, case ID, expiry, seat count.

## Folder structure

```
app/
  layout.tsx                 root layout: fonts, metadata, skip link
  globals.css                design tokens + base styles
  icon.png                   favicon (512)
  apple-icon.png             iOS home-screen icon (180)
  favicon.ico                16/32/48 multi-size icon
  sitemap.ts, robots.ts
  not-found.tsx
  (site)/                    marketing chrome: header + footer
    page.tsx                 /
    templates/               listing + [category]
    pricing/ about/ contact/ tools/
    guides/                  library placeholder (noindex)
    legal-letters/by-state/ jurisdiction directory (noindex)
    privacy-policy/ terms/ legal-disclaimer/ cookie-policy/
    refund-policy/ editorial-policy/ legal-review-policy/ accessibility/
    account/ checkout/success/ checkout/cancelled/   (noindex)
  (generator)/               focused chrome, no site nav
    legal-letter-generator/ five-stage flow (?category= pre-select)
  api/v1/health/             liveness probe
  api/v1/letters/preview/    deterministic preview composition (no logging)

components/
  brand/logo.tsx             official mark + wordmark
  layout/                    header, footer, mobile drawer, page header
  marketing/                 category grid
  generator/                 flow, stage nav, category picker, parties, facts,
                             review, export, shared field primitives
  license/                   LicenseKeyEntry, PlanGuard, PlanBadge
  legal/                     shared policy shell
  ui/                        button, badge

lib/
  site.ts                    brand constants, navigation, disclaimer
  categories.ts              the twelve categories + availability
  tools.ts                   supporting tools + status
  jurisdictions.ts           50 states + DC
  drafts.ts                  versioned localStorage draft (v2 + v1 migration,
                             JSON backup helpers)
  use-draft.ts               external-store hook and autosave
  db.ts                      IndexedDB setup (license cache)
  hooks/useLicense.ts        license state hook (verify, activate, deactivate)
  license.ts                 types, plan helpers
  license/verify.ts          client-side Ed25519 JWT verification
  server/license.ts          server-side key gen, HMAC, Ed25519 signing
  letter/                    types, fields, schema, format, compose, readiness,
                             triage
  export/                    filename, PDF writer, browser download helpers
  metadata.ts                noindex helper
  utils.ts                   cn(), usd, slugify

lib/**/*.test.ts             Vitest unit tests
tests/sample-letter.ts       shared fixtures for the four active categories
vitest.config.mts            Node environment + `@` alias

public/brand/                logo + generated icon exports
docs/                        architecture notes
tasks/                       production readiness checklist
```

Route groups keep chrome honest: marketing pages share the header and footer,
while the generator deliberately drops site navigation.

## Brand assets

The mark (scales of justice over a document with a fountain pen) is the single
source of truth for identity.

| Use | File |
|---|---|
| In-page lockup | `public/brand/logo-512.png` (also `logo-256`, `logo-128`) |
| Browser tab / PWA | `app/icon.png` (512) |
| Legacy favicon | `app/favicon.ico` (16/32/48) |
| iOS home screen | `app/apple-icon.png` (180) |
| Original artwork | `site-logo.png` (repository root, not served) |

`components/brand/logo.tsx` renders the mark with the LegalLetterHub wordmark
(`Legal` in navy, `LetterHub` in royal blue). Icons are generated from a tight
crop of the artwork on a white rounded tile so the mark stays legible at 16 px.

Brand colours, sampled from the mark, live in `@theme` in `app/globals.css`:
navy `#012860`, royal `#065095`, blue `#2778CB`, gold `#F5A21B`, paper
`#FBFCFE`. Use the tokens (`text-navy`, `bg-gold`, `border-mist`), never raw hex.

The UI is glassmorphic: three surface utilities (`glass`, `glass-panel`,
`glass-soft`) combine a translucent white gradient, `backdrop-filter` and an
inner highlight, over a fixed ambient colour field. See
[`docs/architecture.md`](./docs/architecture.md#visual-system).

## Conventions

- **Server components by default.** Add `"use client"` only for interaction.
- **Honesty over marketing.** A feature that is not built is marked unavailable,
  never linked. Unfinished routes get `noindex` via `lib/metadata.ts`.
- **No sensitive data in telemetry.** No names, addresses, amounts, letter text
  or policy numbers in analytics, logs or URLs.
- **No invented legal content.** State-specific claims require an official
  source, effective date, verification date and review owner before publication.
- Paragraph copy uses US English and sentence case. UI text avoids legal
  conclusions ("may", "consider", "if required") rather than asserting outcomes.

## Next steps

1. Independent QA pass over the five stages and exports (release gate R03).
2. Automation: Playwright journeys for all four active categories; the
   contractor dispute template and generator journey have targeted coverage.
3. Address validation with a documented offline fallback (Phase 2.3).
4. Paid DOCX and case documents behind a real entitlement (Phase 5, 4.2).
5. Legal-source registry and the first verified state batch — only after
   effective/verified dates and a named reviewer exist (Phase 3.4).
6. Postgres + Drizzle schema, Paddle sandbox checkout, webhook verification.
