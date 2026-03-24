# Footer Reorganization Plan

**Created:** 2026-03-24
**Status:** Plan ready, not yet implemented

## Problem
- `footer-01.njk` has 5 hardcoded columns with links randomly spread across groups
- `footer.json` exists with a different 3-group structure but is NOT used by footer-01
- "Sample Pages" column has 8 links (unbalanced)
- Several real pages missing from footer (bookmarks, messages, notifications, settings)
- No filler/corporate links to make it feel like a real product site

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
- About → /about/ (real)
- Careers → /careers/ (real)
- Contact → /contact/ (real)
- Legal → /legal/ (real)
- Blog → /coming-soon/ (filler)
- Press → /coming-soon/ (filler)
- Partners → /coming-soon/ (filler)
- Status → /coming-soon/ (filler)

## Implementation Steps
1. Create `/coming-soon/` page (minimal branded page)
2. Rewrite `footer-01.njk` with new 5-column layout
3. Update or remove `footer.json` (currently dead data)
4. Verify column height balance (6-6-6-6-8 links)

## Files to Modify
- `src/_includes/sections/footer/footer-01.njk` — main template
- `src/_data/footer.json` — either update to match or remove
- `src/pages/coming-soon.njk` — NEW page to create

## Pages NOT included in footer (intentional)
- /index-B/ — alt homepage variant, not for navigation
- /cds/* — design system pages, internal tooling
- /org-erpai/ — duplicate org demo
- /user-admin/ — admin user profile
