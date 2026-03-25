---
id: sessions/260326-pr-review-merge
type: session
title: "PR #1 Review, Fix, and Merge"
description: >-
  Reviewed PR #1 (v4-Polish→release). Found 14 issues, fixed 10 (critical class bug, inline handlers, contrast, dead code). Merged to release.
tags: [pr-review, merge, event-delegation, wcag, cleanup]
source: claude-code
created: 2026-03-26
updated: 2026-03-26
status: active
---

## What Happened

1. Committed staged changes: event delegation migration for filter chips + search index cleanup
2. Reviewed PR #1 (v4-Polish → release) — 150 files, +13k/-10k, 7 commits
3. Found 14 issues across 4 severity levels (3 critical, 5 important, 4 minor, 2 nits)
4. Fixed 10 issues per user request (items 1-8, 10, 11)
5. Re-reviewed — all fixes verified, no new issues
6. Merged v4-Polish into release with comprehensive merge message

## Fixes Applied (commit ce05444)

| # | Issue | Fix |
|---|-------|-----|
| 1 | Missing space in hero flip class | Added space before `hero-flip-visible` |
| 2 | Inline onclick in search.js + user-detail | `data-action` + delegated click handlers |
| 3 | 6 inline onerror handlers | `data-hide-on-error` + `data-show-next` + delegated error listener |
| 4 | Dead `escJsStr()` in filter files | Removed |
| 5 | `var` in `handleChipAction` | Changed to `const` |
| 6 | `--primary-foreground` standalone usage | Verified correct — all paired with `--primary` bg |
| 7 | `--destructive` btn contrast | Changed to `--destructive-foreground` (white in light mode) |
| 8 | Competing click handlers | Early return for `[data-filter-action]` targets |
| 10 | `var` in observer.js | Changed to `const` |
| 11 | `.neo-btn` in base.css | Already clean — no instances found |

## Not Fixed (minor/nit — left for future)

- #9: search-index.njk single-line JSON (readability, not a bug)
- #12: `--z-skip` naming in nav-profile dropdown
- #13: Trailing comma linter formalization
- #14: `--z-skip` token name verification

## Open Threads

- Push release branch to remote
- Rebuild all outputs after merge
- Remaining P1: regenerate package-lock.json, ESLint warnings, border/reduced-motion audit
