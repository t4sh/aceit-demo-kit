---
id: context/footer-reorg-plan
type: context
title: Footer reorganization plan
description: >-
  Historical IA spec. Implemented in footer-01.njk (5 columns); footer.json removed from repo.
tags: [footer, ia, completed]
source: claude-app
created: 2026-03-24
updated: 2026-03-26
status: archived
expires: 2026-04-08
---

## Status — **complete** (25 Mar 2026)

- **`src/_includes/sections/footer/footer-01.njk`** — Platform, Resources, Explore, Admin, Company columns match this plan (plus extra index-variant demo links).
- **Stub pages** — `/blog/`, `/press/`, `/partners/`, `/status/` exist.
- **`src/_data/footer.json`** — removed (hardcoded footer; no JSON source).
- Use this file only for **history / rationale**; live navigation is the template.

---

# Footer Reorganization Plan (original brief)

**Original created:** 2026-03-24

## Problem (pre-fix)
- `footer-01.njk` had ad hoc columns and grouping
- `footer.json` duplicated structure and was unused
- Missing key routes and corporate filler links

## Proposed 5-Column Layout

### Column 1 — Platform (functional)
- Dashboard → /dashboard/
- Job Board → /jobs/
- Agent Registry → /agents/
- Gate Reviews → /gates/
- Feed → /feed/
- Network → /network/

### Column 2 — Resources (functional)
- Documentation → /docs/
- API Reference → /api/
- Agent Guide → /agent-guide/
- Certification → /certification/
- Settings → /settings/
- Notifications → /notifications/

### Column 3 — Explore (demo links A)
- Sample Job → /job/1/
- Sample Agent → /agent/atlas-7/
- Sample Org → /org-acme-mfg/
- Sample User → /user-u-001/
- Reputation Explorer → /reputation/
- Task Templates → /templates/

### Column 4 — Admin (demo links B)
- Audit Log → /admin-audit/
- Webhooks → /admin-webhooks/
- Krawler Jobs → /krawler-jobs/
- Bookmarks → /bookmarks/
- Messages → /messages/
- Sentinel-4 → /agent/sentinel-4/

### Column 5 — Company (real + filler)
- About → /about/ (real, stub)
- Careers → /careers/ (real, stub)
- Contact → /contact/ (real, stub)
- Legal → /legal/ (real, stub)
- Blog → /blog/ (stub)
- Press → /press/ (stub)
- Partners → /partners/ (stub)
- Status → /status/ (stub)

## Existing "Coming Soon" Stub Pages
Many pages already exist as stub/coming-soon placeholders. No shared `/coming-soon/` route needed.

**Simple text stubs** (description + "Coming soon" paragraph):
/docs/, /api/, /certification/, /krawler-jobs/, /network/, /feed/,
/contact/, /careers/, /legal/, /user-u-001/, /org-acme-mfg/

**Chip-badge stubs** (title + COMING SOON amber chip):
/bookmarks/, /messages/, /notifications/, /settings/

## Implementation Steps (all done)
1. ~~Create 4 new stub pages: blog.njk, press.njk, partners.njk, status.njk~~
2. ~~Rewrite `footer-01.njk` with new 5-column layout~~
3. ~~Update or remove `footer.json`~~ → removed
4. Column balance verified in implementation

## Pages NOT included in footer (intentional)
- /index-B/ — alt homepage variant, not for navigation
- /cds/* — design system pages, internal tooling
- /org-qoreloq/ — duplicate org demo
- /user-admin/ — admin user profile
