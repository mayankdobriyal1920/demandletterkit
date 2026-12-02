<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## DemandLetterKit project rules

Read `DemandLetterKit_Production_Ready_SaaS_v2.md` before changing product
behaviour. Section references appear in code comments (`spec §5`, `spec §40`).

- **Honesty gate.** Nothing may be advertised that is not built. Unfinished
  categories stay `in-development` in `lib/categories.ts` and get no route;
  unfinished pages get `noindex` via `lib/metadata.ts`.
- **Never invent legal content.** No statute, deadline, citation or penalty
  calculation without an official source plus `effective_date`, `verified_at`
  and a review owner.
- **No sensitive data in telemetry.** Never log or emit names, addresses,
  amounts, letter text, policy numbers or dates of birth.
- **Design tokens only.** Colours come from `@theme` in `app/globals.css`
  (`text-navy`, `bg-gold`, `border-mist`). Do not introduce raw hex values.
- **Cache Components is on.** URL data (`params`, `searchParams`) must be read
  inside a `<Suspense>` boundary; `dynamicParams` and render-time `new Date()`
  are rejected at build. Follow `app/(site)/templates/[category]/page.tsx`.
- **Client components** need a real interaction. Prefer server components.
- Run `npm run typecheck`, `npm run lint`, `npm run build` before claiming work
  is done, and update `tasks/production-readiness-tasks.md` only with evidence.
