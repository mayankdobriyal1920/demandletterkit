# DemandLetterKit

Guided demand-letter generator for US consumers and small businesses.
Document-preparation assistance and general legal information — **not a law firm,
not legal advice, no promised outcomes**.

The authoritative product specification lives at
[`DemandLetterKit_Production_Ready_SaaS_v2.md`](./DemandLetterKit_Production_Ready_SaaS_v2.md).
Read it before changing product behaviour; sections are referenced throughout the
code comments (for example `spec §5`, `spec §40`).

## Status

| Area | State |
|---|---|
| Marketing site (home, pricing, templates, tools, about, contact) | Built |
| Policy pages (privacy, terms, disclaimer, cookies, refund, editorial, legal review, accessibility) | Draft copy, labelled as pending counsel review, `noindex` |
| Generator | Stage 1 (category choice + local draft) only |
| Letter composition, readiness score, export | Not started |
| Payments, entitlements, mailing, accounts | Not started |
| State legal content | Not started — directory lists jurisdictions as `pending` |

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
- Intended next: Postgres (Neon) + Drizzle, Paddle, server-side PDF/DOCX

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck    # tsc --noEmit
npm run lint
npm run build
```

Environment variables are documented in `.env.example`. Nothing in the current
build requires them.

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
    demand-letters/by-state/ jurisdiction directory (noindex)
    privacy-policy/ terms/ legal-disclaimer/ cookie-policy/
    refund-policy/ editorial-policy/ legal-review-policy/ accessibility/
    account/ checkout/success/ checkout/cancelled/   (noindex)
  (generator)/               focused chrome, no site nav
    demand-letter-generator/
  api/v1/health/             liveness probe

components/
  brand/logo.tsx             official mark + wordmark
  layout/                    header, footer, mobile drawer, page header
  marketing/                 category grid
  generator/                 stage nav, category picker
  legal/                     shared policy shell
  ui/                        button, badge

lib/
  site.ts                    brand constants, navigation, disclaimer
  categories.ts              the twelve categories + availability
  tools.ts                   supporting tools + status
  jurisdictions.ts           50 states + DC
  drafts.ts                  versioned localStorage draft
  use-draft.ts               external-store hook for drafts
  metadata.ts                noindex helper
  utils.ts                   cn(), usd, slugify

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

`components/brand/logo.tsx` renders the mark with the DemandLetterKit wordmark
(`Demand` in navy, `LetterKit` in royal blue). Icons are generated from a tight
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

1. Letter composition engine + Zod schemas per category (`lib/letter`, `lib/schema`).
2. Document Readiness Score with unit tests (`lib/scoring`).
3. PDF/TXT export; DOCX behind entitlements.
4. Postgres + Drizzle schema, Paddle sandbox checkout, webhook verification.
5. Legal-source registry and the first verified state batch.
