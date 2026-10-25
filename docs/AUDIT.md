# Accessibility and security review

Review date: 24 October 2026. Scope: all application pages and components, the 18-domain JSON loader, applicant validation/drafts, print/PDF, submission/database/email, admin authentication/filtering/export, deployment configuration and tests.

Verified result on the reviewed build: **20 unit tests and 53 Playwright browser/API tests passed**. ESLint completed with zero errors/warnings; TypeScript and the production build passed. Automated accessibility scans reported no violations in the tested states. `npm audit --omit=dev` reported zero known production dependency vulnerabilities; this is a registry check, not proof of absence of vulnerabilities.

## Accessibility scope and findings

The target is [WCAG 2.1 Level AA](https://www.w3.org/TR/WCAG21/). Automated tests use axe-core with WCAG 2 A/AA and WCAG 2.1 A/AA tags in Chromium. They scan every checklist route, the directory, privacy page, login and not-found state at 320 CSS pixels. Additional tests scan the form/directory at 768 and 1440 pixels, authenticated admin list/detail, a successful confirmation and an invalid form. Results are attached as JSON to the catalog audit tests under `test-results/`.

| Area | Review and regression coverage |
| --- | --- |
| Text alternatives and structure (1.1.1, 1.3.1) | Logo text alternative, one visible page H1, ordered headings, native field labels/legends, table captions and column headers. |
| Contrast and non-color information (1.4.1, 1.4.3, 1.4.11) | Axe contrast checks; selected ratings have both a checked native radio and a numbered label. Navy text on orange buttons is retained. |
| Reflow and text spacing (1.4.10, 1.4.12) | All public templates have no page-level horizontal overflow at 320px. The invalid form is checked with increased line, word, letter and paragraph spacing. Wide admin tables use a labeled keyboard-scrollable region. |
| Keyboard and focus (2.1.1, 2.1.2, 2.4.1, 2.4.3, 2.4.7) | Skip link moves focus to main; native radio arrows work; collapsed sections hide their controls; validation opens the relevant section and focuses its first missing answer. Focus outlines and mobile rating selection were visually inspected. |
| Character shortcuts (2.1.4) | Rating keys 1–4 act only when a skill row or its radios have focus; typing in applicant fields is unaffected. |
| Labels and errors (3.3.1, 3.3.2, 3.3.3, 4.1.2) | Inputs have accessible names, required state, associated errors and appropriate autocomplete. Unsupported ARIA attributes on individual radios were replaced by native `required`; error state remains on the containing skill group, and radios reference error text. |
| Status updates (4.1.3) | Draft status, bulk-action status, progress and submission errors use status/alert semantics. Existing tests exercise validation, reset, undo, failed requests and success navigation. |
| Forced colors and motion preferences | Native checked state and keyboard shortcuts remain usable in forced colors. Validation scrolling respects reduced-motion preference. |

The visual review included the mobile applicant area and a focused/selected skill row at 320×900. The browser suite checks 44px rating targets (an additional usability check, not a WCAG 2.1 AA target-size requirement). Print/PDF tests verify complete content, selected ratings, repeated section headers and page-break behavior.

This is an automated and source/visual review, not a full conformance certification. Before declaring full WCAG conformance, complete a human NVDA/Firefox and VoiceOver/Safari pass covering the whole submission/admin task, announcements, reading order, 200% text zoom, 400% browser zoom and print interaction. Automated scans cannot establish every success criterion. Generated PDFs currently have no PDF/UA tagging claim; their visual/text extraction tests do not establish screen-reader accessibility. The interactive HTML form and admin document are the semantic reading interfaces.

## Security fixes and verified controls

| Finding | Resolution / evidence |
| --- | --- |
| Native forms defaulted to GET, risking credentials/applicant fields in URLs when JavaScript failed | All forms now explicitly use POST. A JavaScript-disabled browser test submits synthetic sentinel values and checks request methods, URLs and captured application logs. Fallback bodies are rejected by the JSON API. |
| Public submission accepted a missing Origin; admin protections were separate | Shared `isTrustedMutation` requires exact configured Origin, `X-KTI-Request: same-origin`, and same-origin Fetch Metadata when supplied. All POST clients send the header. Negative tests cover missing/null/foreign origins, missing headers, same-site requests and form content types. No permissive CORS is enabled. |
| Headers covered only admin | Global anti-framing, HSTS, no-sniff, no-referrer and browser-permission restrictions now cover public/API routes as well. Private API responses are no-store. |
| No script execution policy on public forms | A fresh random nonce and strict-dynamic CSP are applied per HTML request, with dynamic/no-store rendering. Tests verify distinct nonces and block a nonce-less parser-inserted script while the normal form still works. Inline styles remain allowed; inline/eval scripts are not allowed in production. |
| Text validation lacked normalization/control-character checks | Shared applicant/filter sanitization normalizes NFC and trims text, rejects markup and hidden controls, preserves international names, and keeps format/length validation. Tests include markup, CRLF, nulls, bidi overrides, accents, punctuation and non-Latin names. |
| Zod errors could reflect attacker-chosen property names | Submission validation responses are now generic; unknown fields/values are not echoed. Tests verify unknown sentinel keys are absent. |
| Logging regressions had no enforcement | ESLint disallows console calls in app/components/lib. Prisma `log: []` and SMTP `logger/debug: false` remain. E2E captures synthetic server stdout/stderr and checks submitted name/email/phone and no-JavaScript sentinels are absent. |

The audit also checked existing protections: bounded streaming bodies, server-side schema/skill-ID checks, honeypot, database rate limits, HMAC-hashed client identifiers, timing-safe credential comparison, hashed opaque expiring/revocable sessions, secure production cookie attributes, authorization on every admin data route, SQL parameter binding/literal wildcard escaping, and CSV formula neutralization. Browser/API tests exercise forged/expired/revoked sessions, throttling, real SMTP PDF acceptance, database persistence, retries and concurrent deduplication.

Application code never intentionally includes applicant data in paths/query strings or logs. This is not a guarantee about arbitrary attacker-created URLs, external proxy/access logs, SMTP provider logs or future monitoring integrations. Keep body capture, session replay and debug logging disabled in those systems. Local drafts deliberately retain applicant details on the device, as requested; Reset and confirmed success remove the checklist draft. Database snapshots and recruiting PDFs necessarily contain submitted information.

## Repeatable verification

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm audit --omit=dev
```

On PowerShell use `npm.cmd`/`npx.cmd` if script policy blocks the `.ps1` wrappers. For installed Chrome, set `$env:PLAYWRIGHT_CHANNEL = 'chrome'`. E2E uses three workers and a 60-second per-test budget for the long accessibility scans. The harness starts its own production server, migrated temporary SQLite database and loopback SMTP catcher. All applicant records and credentials used in tests are synthetic; no external recruiting mail is sent. Test artifacts may contain these synthetic values and are ignored by Git.

Unit tests cover form formats and bounds, sanitization, certification/all ratings, exact rating count, loader discovery/sorting, malformed/non-object JSON, invalid categories/status/sections/skills, duplicate IDs/slugs, traversal-like slug lookup, drafts, PDF content, admin CSV/filter/session configuration and the CSRF guard. The full browser flow fills every ICU rating, submits through the real API, verifies confirmation/draft cleanup, and checks the persisted snapshot and emailed PDF in API tests.

## Deployment boundary

The current runtime is SQLite with a durable Node.js filesystem. Vercel deployment of submission/admin requires a Postgres adapter/schema/migration conversion and staging validation; these are documented in the [README deployment steps](../README.md#deploying-to-vercel). This review did not deploy the application, migrate a production database, or verify Postgres behavior. Clinical review metadata and privacy/contact placeholders remain explicit pre-launch requirements from the original project.
