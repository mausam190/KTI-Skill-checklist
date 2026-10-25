# Verification results

Date: 2026-10-25.

| Check | Result |
| --- | --- |
| Rendered reference pages | 70/70 loaded and scrolled completely |
| Source rated rows | 7,903; DOM widgets, counted rows and snapshot lines agree |
| Current content | 70 files, 766 sections, 7,821 skills |
| Source comparison | All retained titles, primary headings, skill wording and order match; 82 explicit exclusions accounted for |
| Unit tests | 23 passed |
| TypeScript | Passed |
| Lint | Passed, zero warnings |
| Production build | Passed |
| Initial complete Playwright run | 106 passed, 12 failed, 118 total |
| Targeted reruns after test-harness fixes | All seven timeout/fixture cases passed |
| Final distinct browser results across runs | 113 passed, 5 unresolved failures out of 118 |
| Localhost development browser | Passed: home plus one checklist per category at 320px, 768px and 1440px |

## Test harness fixes

Tests now discover the entire catalog instead of asserting 18 fixed files, use current section names, allow source-length checklists rather than the old section/skill limits, and check every retained label against source snapshots. The new integrity test enforces categories, identifiers, nonempty sections and skills, the requested term filter, and the existing submission size limits.

The large reference checklists need more time than the old 40-skill fixtures. Per-route axe audits and form-flow tests now allow 180 seconds; the submission confirmation wait allows 30 seconds. All assertions remain enabled. The synthetic SQLite SMTP-retry fixture now waits for concurrent test writes using busy_timeout=5000, consistent with the other database test helpers.

The reruns cover the 408-skill Peri-Operative page, both complete form submission flows, ICU valid/invalid accessibility at 320/768/1440px, and SMTP rejection/retry. End-to-end submissions use an isolated temporary SQLite database and a loopback SMTP catcher; no recruiting email is sent.

## Unresolved runtime failures

1. Emergency Department: document width 323px at a 320px viewport.
2. Operating Room: document width 327px at a 320px viewport.
3. Operating Room Surgical Technologist: document width 327px at a 320px viewport.
4. Pediatric Emergency Department: document width 330px at a 320px viewport.
5. Downloaded ICU PDF: the existing jsPDF Helvetica path cannot preserve U+2010 hyphens in 11 source labels. Other tested source punctuation from 21 additional domains survived PDF extraction.

The four overflowing pages passed the automated axe rules before failing the explicit horizontal-overflow assertion. These failures prevent a claim of full WCAG compliance or a fully passing browser suite. The full-text PDF assertion remains enabled and fails on the first affected ICU label. Browser printing and repeated-page-header checks passed. Database persistence, SMTP delivery and retries, CSRF/security checks, admin filters/detail/CSV, autosave, reset, keyboard shortcuts and confirmation behavior passed.

Fixing the remaining issues requires changes to application styling and PDF font support, which the content-only instructions explicitly exclude. Application code has therefore been preserved. See mobile-overflow.json and pdf-unicode-review.json for exact evidence.

## Localhost development checks

The Next.js dev server ran at http://localhost:3000. At 320px, 768px and 1440px, the home page showed all 70 links in the expected groups and live search returned the expected results. RN Occupational and Employee Health, Speech Language Pathologist, and Sterile Processing Technologist each returned HTTP 200 and matched every JSON skill label in order. Their section counts, progress totals, keyboard ratings, 44px touch targets, rating-column alignment and horizontal-overflow checks passed at all three widths, with no browser page errors. The 320px RN screen was also visually inspected. The temporary dev server was stopped after verification. See [dev-browser-results.json](dev-browser-results.json).
