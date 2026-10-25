# Vercel build preparation

Reviewed 25 October 2026. This task prepares the build; it does not deploy the site or migrate storage. Layout markup, styling, navigation, form behavior, data model types, and all 70 checklist JSON files are unchanged.

## Build and runtime behavior

Use the Next.js preset, Node.js 24, `npm ci` for installation, and **`npm run build`** for the build command. Keep the default Next.js output directory. Select `kti-skills-checklist` as the root directory only if the repository root is its parent. Commands use `npm.cmd` in Windows PowerShell; Vercel's Linux builders use `npm`.

- `scripts/generate-checklists.ts` calls the original filesystem loader, now in `lib/build/checklists.ts`, before compilation. Existing validation remains intact. It emits the ignored `generated/checklists.json`.
- `lib/checklists.ts` imports the generated catalog, which is embedded in server bundles. Home, checklist pages, submission validation, and admin options use this same catalog. There are no runtime imports of the filesystem loader.
- `/checklists/[slug]` retains `generateStaticParams()` built from `getAllChecklists()`, and explicitly sets `dynamicParams = false`, `dynamic = "error"`, and `revalidate = false`. All 70 routes are prerendered; unknown slugs return 404. Catalog edits require rebuilding/redeploying.
- The root layout's forced dynamic setting was removed without changing JSX. Existing admin and thank-you route settings keep those pages dynamic.
- The PDF email route still reads the public logo, which is explicitly traced. No server route needs source checklist files after compilation.

The existing per-request nonce policy was incompatible with static HTML. Public pages now authorize their exact inline scripts with SHA-256 hashes and permit scripts from the same origin; arbitrary inline scripts and event handlers remain blocked. Admin and thank-you pages retain fresh nonces and private/no-store responses. No applicant data is included in prerendered HTML.

`scripts/static-csp.mjs` is the required npm `postbuild` step. It leaves HTML untouched and writes policies into `.next/server/app/*.meta` response headers and `.next/prerender-manifest.json` initial headers. It fails if a checklist is not prerendered, allows runtime fallback, or lacks its policy. These are the metadata structures consumed by the installed Next.js server and [Vercel's Next.js builder](https://github.com/vercel/vercel/blob/main/packages/next/src/utils.ts). Revalidate this integration when upgrading Next.js. A bare `next build` bypasses the required postbuild step and must not be used as the deployment build command.

## Linux path checks

`node scripts/check-path-case.mjs` checks source import references and public asset references by comparing every path component with directory entries, even on Windows. It checks resolved local and dependency paths, including TypeScript aliases. `forceConsistentCasingInFileNames` is also explicitly enabled.

The audit checked 283 import references and 7 public-asset references across 77 source files and found no capitalization mismatches. The logo is exactly `public/images/kti-health-logo.png`, and all browser/server/test references use that capitalization. No assets were renamed. Verification was run on Windows; no Linux or Vercel build has been executed in this task.

## Ignore rules and source scan

`.gitignore` covers dependencies, Next output, generated code/catalogs, local databases, logs, environment files, browser reports, coverage, temporary folders, editor settings and Vercel state. `.env.example` remains the intentional non-secret template exception. `/reference-snapshots/` is ignored because it is not used by the application. Its 80 previously tracked files were removed from the Git index only; local copies remain and prior Git history was not rewritten.

The optional historical snapshot test runs against the local archive when available. On clean deployment/CI checkouts, that one comparison explicitly skips. The schema/content integrity test, filesystem-loader validation tests, and bundled-catalog equality test still run without the archive.

The working-tree source scan found **no suspected real hard-coded credentials or real applicant data**. Findings were:

- `.env.example`: blank secret fields and placeholder example-domain SMTP/recruiting addresses.
- `tests/start-test-server.ts`, `tests/admin.test.ts`, and `tests/e2e/admin.spec.ts`: intentionally synthetic test credentials/secrets.
- Form, PDF, submission, privacy and admin tests: synthetic names, example-domain email addresses, test phone numbers, license values and last-four-digit fixtures.

No real `.env` file was present. The scan reviewed source files and configuration, excluding dependency/build binaries and Git object history; this is not a guarantee that every possible secret format would be detected. Credential values are not reproduced in this report.

## Validation

- `npm.cmd test`: 24 tests passed, including the optional archive comparison on this machine.
- `npm.cmd run typecheck`: passed.
- `npm.cmd run lint`: passed with zero warnings.
- `npm.cmd run build`: passed, including postbuild CSP/SSG verification.
- Build traces: all 17 emitted trace manifests are free of `data/checklists` and the filesystem loader.
- Runtime filesystem guard: all 70 checklist routes returned 200 with attempts to read source checklists configured to throw; zero attempts occurred. Unknown slugs returned 404. Form hydration, client-side navigation and rating shortcuts passed without browser errors.
- Additional runtime filesystem-guard tests: the existing submission/SMTP/deduplication test and authenticated admin filters/detail/CSV/logout test both passed (2/2), with zero attempts to access `data/checklists`.
- Clean-checkout archive simulation: core integrity test passed, and only the historical archive comparison skipped with its explicit reason.
- The CSP injection/browser regression passed: static hashes remain stable across requests, injected inline scripts are blocked, and admin nonces differ between requests with no-store responses.
- SHA-256 comparison confirmed 85 protected files (checklist data, components, styles and model types) unchanged.
- `npm.cmd run test:e2e` (Chrome): **113 passed, 5 failed in 13.3 minutes**. These are the same five failures documented before this task: 320px horizontal overflow on Emergency Department, Operating Room, Operating Room Surgical Technologist and Pediatric Emergency Department, plus ICU PDF text loss for U+2010 hyphens. No new browser-test failures occurred. Their styling/PDF fixes are outside this task and were not applied; the failing assertions remain active.

Production build excerpt:

```text
Route (app)
┌ ○ /
├   /checklists/[slug]
│ ├ ● /checklists/acute-rehab
│ ├ ● /checklists/administrative-registered-nurse
│ ├ ● /checklists/adon-don
│ └ ● [+67 more paths]
├ ○ /privacy

●  (SSG)      prerendered as static HTML (uses generateStaticParams)
Added hash-based CSP to 74 static pages; verified 70 SSG checklists and fallback: false.
```

The excerpt omits unchanged dynamic API, admin and thank-you routes; all 70 checklist paths were emitted as SSG.

## Remaining deployment prerequisites

**SQLite is still a blocker for durable submission/admin storage on Vercel.** The current adapter and migrations require a persistent writable disk. This task intentionally leaves database types and behavior unchanged. Follow the existing Postgres migration/staging instructions in [README.md](../README.md) before accepting submissions on Vercel; a successful build alone does not resolve storage.

Configure server-only environment variables and SMTP through Vercel settings, with the exact HTTPS `APP_ORIGIN`, independent random secrets, and separate preview data/mailboxes. Do not enable local HTTP/SMTP test exceptions in production. No account changes, database migration, emails to real recipients, or deployment were performed.

## Files changed

- `.gitignore`: deployment/local-file exclusions and reference archive handling.
- `app/layout.tsx`: remove forced dynamic rendering; JSX unchanged.
- `app/checklists/[slug]/page.tsx`: static route controls; JSX unchanged.
- `lib/checklists.ts`: bundled catalog access with the existing function signatures.
- `lib/build/checklists.ts` (new): original filesystem loader/validator relocated without behavioral changes.
- `scripts/generate-checklists.ts` (new): validated build-time catalog generation.
- `scripts/static-csp.mjs` (new): static CSP metadata and SSG verification.
- `scripts/check-path-case.mjs` (new): repeatable exact-case audit.
- `proxy.ts`: retain nonce handling for dynamic private pages and development; preserve public prerender policies.
- `next.config.ts`: remove checklist filesystem tracing; retain the email PDF logo.
- `package.json`: catalog-generation lifecycle hooks and CSP postbuild hook; dependencies unchanged.
- `tsconfig.json`: explicit consistent-case checking.
- `tests/checklists.test.ts`: exercise the relocated filesystem loader.
- `tests/bundled-checklists.test.ts` (new): compare the bundled catalog with validated source.
- `tests/catalog-integrity.test.ts`: make only the ignored historical archive comparison optional.
- `tests/e2e/accessibility-security.spec.ts`: verify static hashes, injection blocking and fresh private-page nonces.
- `README.md` and this report: document build/deployment behavior and limits.
- `reference-snapshots/*`: 80 index removals, with local files retained; no archive content edits.

Generated files under `generated/` and `.next/`, plus `next-env.d.ts` and `tsconfig.tsbuildinfo`, are ignored build/type-check products, not source changes. No dependency lockfile or checklist content changes are required.
