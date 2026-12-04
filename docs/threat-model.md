# LegalLetterHub Threat Model

**Date:** 4 December 2026  
**Status:** Initial  
**Scope:** LegalLetterHub production build (Next.js 16 App Router, React 19, TypeScript)

## Threat Landscape

The following threats have been identified for LegalLetterHub. Each threat
includes the attack vector, potential impact, and the mitigation in place.

## 1. IDOR (Insecure Direct Object Reference)

**Threat:** An attacker accesses or modifies another user's draft, license, or
letter by guessing or manipulating resource identifiers (e.g., draft IDs,
license keys).

**Mitigation:**
- All drafts are stored anonymously in `localStorage` — no server-side draft
  storage, no user accounts, no cross-user access.
- License keys use Ed25519-signed JWTs — forgery is cryptographically
  infeasible.
- No sequential or predictable identifiers are exposed in URLs.

## 2. XSS (Cross-Site Scripting)

**Threat:** An attacker injects malicious JavaScript that executes in the
context of another user's browser, potentially stealing draft content or
license keys.

**Mitigation:**
- No `dangerouslySetInnerHTML` on user-supplied data. All four
  `dangerouslySetInnerHTML` usages are for JSON-LD structured data generated
  from hardcoded/component data, not user input.
- All user input is rendered through React's automatic escaping.
- Letter text is composed from structured facts — user wording is placed in
  fixed sentence frames, never interpreted as HTML.
- PDF export uses WinAnsi encoding with character mapping — no HTML injection.

## 3. CSRF (Cross-Site Request Forgery)

**Threat:** An attacker tricks a user's browser into making a state-changing
request to LegalLetterHub (e.g., purchasing a license, activating a key).

**Mitigation:**
- Middleware rejects state-changing API requests (POST/PUT/PATCH/DELETE) whose
  `Origin` header doesn't match the request host.
- Same-origin navigation (no `Origin` header) is allowed.
- Both `http` and `https` origins are supported for local development.

## 4. SSRF (Server-Side Request Forgery)

**Threat:** An attacker causes the server to make requests to internal or
external services, potentially exposing sensitive data.

**Mitigation:**
- No server-side fetching of user-supplied URLs.
- All API routes accept only structured JSON bodies — no URL parameters that
  could be used to initiate external requests.
- No server-side rendering of user-provided URLs.

## 5. Injection (SQL, Command, etc.)

**Threat:** An attacker injects malicious SQL or shell commands through user
input.

**Mitigation:**
- No SQL database is used — all state is in `localStorage` or Neon PostgreSQL
  (via parameterized queries through the Neon serverless driver).
- All user input is validated with Zod schemas at the API boundary.
- No shell command execution or dynamic query construction from user input.

## 6. Malware Upload

**Threat:** An attacker uploads malicious files that could compromise the
server or other users.

**Mitigation:**
- No file upload functionality exists in the current build.
- Drafts are stored as text in `localStorage` — no file upload.
- Letters are exported as PDF/TXT/DOCX — no file ingestion.

## 7. ATO (Account Takeover)

**Threat:** An attacker gains unauthorized access to a user's account.

**Mitigation:**
- No user accounts exist in the current build — anonymous, device-local
  drafts only.
- License keys are Ed25519-signed JWTs — forgery is cryptographically
  infeasible.
- License keys are delivered via email (Resend) — email compromise would be
  required for ATO.

## 8. Privilege Escalation

**Threat:** An attacker gains elevated privileges within the application.

**Mitigation:**
- No user accounts or roles exist in the current build — all users are
  anonymous with the same permissions.
- No admin interface or server-side user management.

## 9. Payment Fraud

**Threat:** An attacker obtains goods/services without payment, or fraudulently
obtains refunds.

**Mitigation:**
- All payments are processed through Paddle (sandbox/production) — payment
  authorization is handled by Paddle, not LegalLetterHub.
- License keys are only issued after Paddle webhook verification confirms
  successful payment.
- License keys are Ed25519-signed — forgery is cryptographically infeasible.
- Refund revokes entitlement via `revokeLicenseToken` / `isLicenseRevoked`.

## 10. Webhook Replay

**Threat:** An attacker replays a previously captured Paddle webhook to
fraudulently obtain a license.

**Mitigation:**
- Paddle webhook signatures are verified using HMAC-SHA256 over
  `timestamp:body` format.
- Webhook processing includes idempotency considerations for duplicate events.
- License keys are only issued once per verified payment event.

## 11. Prompt Injection

**Threat:** An attacker injects malicious prompts into an AI writing module.

**Mitigation:**
- No AI writing module exists in the current build — the letter composer is
  entirely deterministic with fixed sentence frames.
- No LLM calls or prompt-based generation.
- All letter content is composed from user-supplied facts in fixed frames —
  no inference, no calculation, no invention.

## Out of Scope

The following threats are not applicable to the current build:
- Multi-tenancy (no user accounts)
- File upload (no upload functionality)
- AI/LLM (no AI module)
- Email magic-link auth (no auth system)
- Server-side sessions (all state is localStorage)

## Review

This threat model should be reviewed whenever new features are added,
particularly:
- User accounts/authentication
- File uploads
- AI writing module
- Server-side draft storage
